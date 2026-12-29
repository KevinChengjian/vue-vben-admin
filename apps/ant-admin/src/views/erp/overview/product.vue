<script lang="ts" setup>
import type { StockBatchItem, StockSummaryItem } from './api';

import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Page, useVbenDrawer, useVbenModal } from '@vben/common-ui';
import { useTabs } from '@vben/hooks';

import { Space } from 'ant-design-vue';

import { useDelete, useTable } from '#/hooks';

import { productAllApi } from '../basic/product/api';
import {
  AuthCode,
  batchDeleteApi,
  stockOverviewApi,
  stockSummaryApi,
} from './api';
import BatchModal from './batchModal.vue';
import { TableColumn } from './columns';
import RecordDrawer from './recordDrawer.vue';

interface ProductMeta {
  code: string;
  id: number;
  is_warning: number;
  name: string;
  unit: string;
}

const route = useRoute();
const router = useRouter();
const { setTabTitle } = useTabs();

function getQueryText(value: unknown) {
  const rawValue = Array.isArray(value) ? value[0] : value;
  if (rawValue === null || rawValue === undefined) {
    return undefined;
  }
  return String(rawValue);
}

function getQueryId(value: unknown) {
  const id = Number(getQueryText(value));
  return Number.isInteger(id) && id > 0 ? id : undefined;
}

function getWarehouseLabel(id?: number, name?: string) {
  if (!id) {
    return '全部仓库';
  }
  return name || `仓库 #${id}`;
}

const productId = ref<number | undefined>(getQueryId(route.query.product_id));
const warehouseId = ref<number | undefined>(
  getQueryId(route.query.warehouse_id),
);
const warehouseLabel = ref(
  getWarehouseLabel(
    warehouseId.value,
    getQueryText(route.query.warehouse_name),
  ),
);
const productInfo = ref<null | ProductMeta>(null);
const summary = ref<null | StockSummaryItem>(null);

let summaryRequestSeq = 0;

const [Grid, gridApi] = useTable({
  colums: TableColumn,
  api: (params: any) => {
    if (!productId.value) {
      return Promise.resolve({ list: [], total: 0 });
    }
    return stockOverviewApi({
      ...params,
      product_id: productId.value,
      warehouse_id: warehouseId.value,
    });
  },
  searhcSchema: [
    {
      component: 'Input',
      fieldName: 'keyword',
      label: '关键词',
      componentProps: {
        allowClear: true,
        placeholder: '批次编号 / 备注',
      },
    },
    {
      component: 'Select',
      fieldName: 'only_positive',
      label: '库存筛选',
      componentProps: {
        allowClear: true,
        class: 'w-full',
        placeholder: '全部批次',
        options: [{ label: '仅看有剩余库存', value: 1 }],
      },
    },
  ],
});

const numberFormatter = new Intl.NumberFormat('zh-CN', {
  maximumFractionDigits: 2,
});

function formatQty(value: null | number | string | undefined) {
  return numberFormatter.format(Number(value) || 0);
}

const summaryMetrics = computed(() => ({
  inboundQty: Number(summary.value?.inbound_qty || 0),
  lossQty: Number(summary.value?.loss_qty || 0),
  outboundQty: Number(summary.value?.outbound_qty || 0),
  remainQty: Number(summary.value?.remain_qty || 0),
}));

const summaryStatus = computed(() => {
  const item = summary.value;
  if (!item) {
    return null;
  }
  if (Number(item.remain_qty) <= 0) {
    return { key: 'out', label: '已用完' };
  }
  if (Number(item.is_low) === 1) {
    return { key: 'low', label: '库存偏低' };
  }
  return null;
});

async function loadProductContext() {
  const currentProductId = productId.value;
  if (!currentProductId) {
    return;
  }

  const requestSeq = ++summaryRequestSeq;
  try {
    const response = await stockSummaryApi({
      product_id: currentProductId,
      warehouse_id: warehouseId.value,
    });
    if (requestSeq !== summaryRequestSeq) {
      return;
    }

    const item = response.list?.[0];
    if (item) {
      summary.value = item;
      productInfo.value = {
        code: item.code,
        id: item.product_id,
        is_warning: item.is_warning,
        name: item.name,
        unit: item.unit,
      };
      return;
    }

    summary.value = null;
    if (productInfo.value?.id === currentProductId) {
      return;
    }

    const products = await productAllApi();
    if (requestSeq !== summaryRequestSeq) {
      return;
    }
    const product = products.find((item) => item.id === currentProductId);
    productInfo.value = product
      ? {
          code: product.code,
          id: product.id,
          is_warning: product.is_warning,
          name: product.name,
          unit: product.unit,
        }
      : null;
  } catch {
    // 刷新失败时保留当前的产品信息，避免页面标题和头部信息被清空。
  }
}

function refreshAll() {
  gridApi.reload();
  void loadProductContext();
}

function goBack() {
  router.push('/erp/overview');
}

function handleEdit(row: StockBatchItem) {
  batchModalApi.setData({ record: row }).open();
}

function handleRecord(row: StockBatchItem) {
  recordDrawerApi.setData(row).open();
}

const [BatchModalComp, batchModalApi] = useVbenModal({
  connectedComponent: BatchModal,
});

const [RecordDrawerComp, recordDrawerApi] = useVbenDrawer({
  connectedComponent: RecordDrawer,
});

const { destory } = useDelete({
  api: batchDeleteApi,
  key: '库存批次',
  desc: '删除后不可恢复，若该批次已发生出库或调库将无法删除，是否确认删除？',
  callback: refreshAll,
});

watch(
  productInfo,
  (value) => {
    if (value?.name) {
      setTabTitle(`${value.name} - 产品库存总览`);
    }
  },
  { immediate: true },
);

watch(
  () => [
    route.query.product_id,
    route.query.warehouse_id,
    route.query.warehouse_name,
  ],
  () => {
    productId.value = getQueryId(route.query.product_id);
    warehouseId.value = getQueryId(route.query.warehouse_id);
    warehouseLabel.value = getWarehouseLabel(
      warehouseId.value,
      getQueryText(route.query.warehouse_name),
    );
    productInfo.value = null;
    summary.value = null;

    if (!productId.value) {
      void router.replace('/erp/overview');
      return;
    }
    void loadProductContext();
    gridApi.reload();
  },
);

onMounted(() => {
  if (!productId.value) {
    void router.replace('/erp/overview');
    return;
  }
  void loadProductContext();
});
</script>

<template>
  <Page class="h-full">
    <div class="product-stock-page">
      <div class="page-topline">
        <button class="back-link" type="button" @click="goBack">
          <svg
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.8"
            viewBox="0 0 24 24"
          >
            <path d="m15 18-6-6 6-6" />
            <path d="M9 12h10" />
          </svg>
          <span>返回库存总览</span>
        </button>
        <span class="warehouse-chip">
          <svg
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.7"
            viewBox="0 0 24 24"
          >
            <path d="m3 9 9-6 9 6" />
            <path d="M5 21V9h14v12" />
            <path d="M9 21v-6h6v6" />
          </svg>
          <span>仓库：{{ warehouseLabel }}</span>
        </span>
      </div>

      <section class="product-hero">
        <div class="hero-identity">
          <span class="product-icon">
            <svg
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.7"
              viewBox="0 0 24 24"
            >
              <path
                d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"
              />
              <path d="M12 22V12" />
              <path d="m3.5 7 8.5 5 8.5-5" />
            </svg>
          </span>
          <div class="hero-copy">
            <div class="hero-title-line">
              <h1>{{ productInfo?.name || '产品库存总览' }}</h1>
              <span
                v-if="summaryStatus"
                class="status-badge"
                :class="`status-badge--${summaryStatus.key}`"
              >
                <span class="status-dot"></span>
                {{ summaryStatus.label }}
              </span>
              <span v-if="productInfo?.is_warning === 1" class="focus-tag">
                重点
              </span>
            </div>
            <div class="hero-meta">
              <span v-if="productInfo">产品编码 {{ productInfo.code }}</span>
              <span v-if="productInfo">单位 {{ productInfo.unit }}</span>
              <span>仓库 {{ warehouseLabel }}</span>
            </div>
          </div>
        </div>

        <div class="hero-metrics">
          <div class="hero-metric">
            <span class="hero-metric-label">累计入库</span>
            <strong class="hero-metric-value">
              {{ formatQty(summaryMetrics.inboundQty) }}
            </strong>
          </div>
          <div class="hero-metric">
            <span class="hero-metric-label">累计出库</span>
            <strong class="hero-metric-value">
              {{ formatQty(summaryMetrics.outboundQty) }}
            </strong>
          </div>
          <div class="hero-metric">
            <span class="hero-metric-label">累计损耗</span>
            <strong class="hero-metric-value">
              {{ formatQty(summaryMetrics.lossQty) }}
            </strong>
          </div>
          <div
            class="hero-metric hero-metric--remain"
            :class="{
              'is-low': summaryStatus?.key === 'low',
              'is-out': summaryStatus?.key === 'out',
            }"
          >
            <span class="hero-metric-label">剩余量</span>
            <strong class="hero-metric-value">
              {{ formatQty(summaryMetrics.remainQty) }}
            </strong>
          </div>
        </div>
      </section>

      <div class="batch-heading">
        <div>
          <h2>批次库存总览</h2>
          <p>查看该产品的批次库存，并通过“记录”查看入库明细、出库明细。</p>
        </div>
      </div>

      <Grid>
        <template #batch_no="{ row }">
          <span class="font-medium">{{ row.batch_no }}</span>
        </template>

        <template #remain="{ row }">
          <span
            class="font-semibold"
            :class="
              Number(row.remain_qty) <= 0 ? 'text-gray-400' : 'text-primary'
            "
          >
            {{ formatQty(row.remain_qty) }}
          </span>
        </template>

        <template #action="{ row }">
          <Space :size="12">
            <div
              v-access:code="AuthCode.Detail"
              class="text-primary cursor-pointer"
              @click="handleRecord(row)"
            >
              记录
            </div>
            <div
              v-access:code="AuthCode.BatchUpdate"
              class="text-primary cursor-pointer"
              @click="handleEdit(row)"
            >
              编辑
            </div>
            <div
              v-access:code="AuthCode.BatchDelete"
              class="text-destructive cursor-pointer"
              @click="destory({ id: row.id })"
            >
              删除
            </div>
          </Space>
        </template>
      </Grid>
    </div>

    <BatchModalComp @reload="refreshAll" />
    <RecordDrawerComp />
  </Page>
</template>

<style lang="less" scoped>
.product-stock-page {
  width: 100%;
}

.page-topline {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.back-link {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  height: 32px;
  padding: 0 9px 0 4px;
  color: hsl(var(--muted-foreground));
  font-size: 13px;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 5px;
  transition:
    color 0.16s ease,
    background-color 0.16s ease;
}

.back-link:hover {
  color: hsl(var(--foreground));
  background: hsl(var(--background-deep) / 45%);
}

.back-link svg {
  width: 16px;
  height: 16px;
}

.back-link:focus-visible,
.retry-button:focus-visible {
  outline: 2px solid hsl(var(--primary) / 80%);
  outline-offset: 2px;
}

.warehouse-chip {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  padding: 4px 10px;
  color: hsl(var(--muted-foreground));
  font-size: 12px;
  background: hsl(var(--background-deep) / 32%);
  border: 1px solid hsl(var(--border));
  border-radius: 999px;
}

.warehouse-chip svg {
  width: 14px;
  height: 14px;
}

.product-hero {
  display: flex;
  flex-wrap: wrap;
  gap: 18px 24px;
  align-items: center;
  justify-content: space-between;
  padding: 18px 20px;
  background:
    radial-gradient(
      105% 120% at 0% 0%,
      hsl(var(--primary) / 7%),
      transparent 55%
    ),
    linear-gradient(
      180deg,
      hsl(var(--card)) 0%,
      hsl(var(--background-deep) / 92%) 100%
    );
  border: 1px solid hsl(var(--border));
  border-radius: 9px;
  box-shadow:
    0 16px 34px hsl(var(--foreground) / 6%),
    0 0 30px hsl(var(--foreground) / 3%);
}

.hero-identity {
  display: flex;
  flex: 1 1 320px;
  gap: 14px;
  align-items: center;
  min-width: 0;
}

.product-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 42px;
  height: 42px;
  color: hsl(var(--primary));
  background: linear-gradient(
    145deg,
    hsl(var(--primary) / 19%),
    hsl(var(--primary) / 8%)
  );
  border: 1px solid hsl(var(--primary) / 16%);
  border-radius: 9px;
}

.product-icon svg {
  width: 21px;
  height: 21px;
}

.hero-copy {
  min-width: 0;
}

.hero-title-line {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.hero-title-line h1 {
  margin: 0;
  overflow-wrap: anywhere;
  color: hsl(var(--foreground));
  font-size: 22px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0.01em;
}

.hero-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 0;
  margin-top: 6px;
  color: hsl(var(--muted-foreground));
  font-size: 12px;
}

.hero-meta span {
  white-space: nowrap;
}

.hero-meta span + span {
  padding-left: 10px;
  margin-left: 10px;
  border-left: 1px solid hsl(var(--border));
}

.status-badge {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  font-size: 10.5px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  border: 1px solid transparent;
  border-radius: 999px;
}

.status-dot {
  width: 5px;
  height: 5px;
  background: currentcolor;
  border-radius: 50%;
  box-shadow: 0 0 8px currentcolor;
}

.status-badge--low {
  color: hsl(var(--warning));
  background: hsl(var(--warning) / 12%);
  border-color: hsl(var(--warning) / 25%);
}

.status-badge--out {
  color: hsl(var(--muted-foreground));
  background: hsl(var(--background-deep) / 65%);
  border-color: hsl(var(--border));
}

.focus-tag {
  flex: none;
  padding: 1px 5px;
  color: hsl(var(--warning));
  font-size: 10px;
  line-height: 16px;
  background: hsl(var(--warning) / 12%);
  border: 1px solid hsl(var(--warning) / 25%);
  border-radius: 3px;
}

.hero-metrics {
  display: grid;
  flex: 1 1 440px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.hero-metric {
  min-width: 0;
  padding: 10px 12px;
  background: hsl(var(--background-deep) / 55%);
  border: 1px solid hsl(var(--border));
  border-radius: 6px;
}

.hero-metric-label {
  display: block;
  margin-bottom: 5px;
  color: hsl(var(--muted-foreground));
  font-size: 11px;
  white-space: nowrap;
}

.hero-metric-value {
  display: block;
  overflow: hidden;
  color: hsl(var(--foreground));
  font-size: 17px;
  font-weight: 600;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.hero-metric--remain {
  background: hsl(var(--primary) / 8%);
  border-color: hsl(var(--primary) / 12%);
}

.hero-metric--remain .hero-metric-value {
  color: hsl(var(--primary));
}

.hero-metric--remain.is-low {
  background: hsl(var(--warning) / 10%);
  border-color: hsl(var(--warning) / 20%);
}

.hero-metric--remain.is-low .hero-metric-value {
  color: hsl(var(--warning));
}

.hero-metric--remain.is-out {
  background: hsl(var(--background-deep) / 55%);
  border-color: hsl(var(--border));
}

.hero-metric--remain.is-out .hero-metric-value {
  color: hsl(var(--muted-foreground));
}

.batch-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin: 18px 2px 10px;
}

.batch-heading h2 {
  margin: 0;
  color: hsl(var(--foreground));
  font-size: 16px;
  font-weight: 600;
}

.batch-heading p {
  margin: 4px 0 0;
  color: hsl(var(--muted-foreground));
  font-size: 12px;
}

@media (max-width: 980px) {
  .hero-metrics {
    flex-basis: 100%;
  }
}

@media (max-width: 760px) {
  .product-hero {
    padding: 16px;
  }

  .hero-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
