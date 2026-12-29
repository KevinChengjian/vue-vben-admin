<script lang="ts" setup>
import type { StockSummaryItem } from './api';

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import { Card, Checkbox, Col, Input, Row, Select, Spin } from 'ant-design-vue';

import { productAllApi } from '../basic/product/api';
import { warehouseAllApi } from '../basic/warehouse/api';
import { stockSummaryApi } from './api';

interface StockCard extends StockSummaryItem {
  stockStatus: '' | 'low' | 'out';
  statusLabel: string;
}

const router = useRouter();

const warehouseId = ref<number | undefined>();
const productId = ref<number | undefined>();
const keyword = ref('');
const onlyPositive = ref(false);
const showMore = ref(false);

const warehouseOptions = ref<{ label: string; value: number }[]>([]);
const productOptions = ref<{ label: string; value: number }[]>([]);
const rawList = ref<StockSummaryItem[]>([]);
const loading = ref(false);

let cardRequestSeq = 0;
let keywordTimer: number | undefined;

const activeMoreCount = computed(
  () => (keyword.value.trim() ? 1 : 0) + (onlyPositive.value ? 1 : 0),
);

function getStockStatus(item: StockSummaryItem): StockCard['stockStatus'] {
  if (Number(item.remain_qty) <= 0) {
    return 'out';
  }
  if (Number(item.is_low) === 1) {
    return 'low';
  }
  return '';
}

function getStockStatusLabel(status: StockCard['stockStatus']) {
  if (status === 'low') {
    return '库存偏低';
  }
  if (status === 'out') {
    return '已用完';
  }
  return '';
}

const cards = computed<StockCard[]>(() =>
  rawList.value
    .filter((item) => !onlyPositive.value || Number(item.remain_qty) > 0)
    .map((item) => {
      const stockStatus = getStockStatus(item);
      return {
        ...item,
        stockStatus,
        statusLabel: getStockStatusLabel(stockStatus),
      };
    }),
);

const totalRemain = computed(() =>
  cards.value.reduce((sum, item) => sum + Number(item.remain_qty || 0), 0),
);

const warningCount = computed(
  () => cards.value.filter((item) => item.stockStatus !== '').length,
);

const numberFormatter = new Intl.NumberFormat('zh-CN', {
  maximumFractionDigits: 2,
});

function formatQty(value: null | number | string | undefined) {
  return numberFormatter.format(Number(value) || 0);
}

async function loadOptions() {
  try {
    const [products, warehouses] = await Promise.all([
      productAllApi(),
      warehouseAllApi(),
    ]);
    productOptions.value = products.map((item) => ({
      label: `${item.name} · ${item.code}`,
      value: item.id,
    }));
    warehouseOptions.value = warehouses.map((item) => ({
      label: item.name,
      value: item.id,
    }));
  } catch {
    productOptions.value = [];
    warehouseOptions.value = [];
  }
}

async function loadCards() {
  const requestSeq = ++cardRequestSeq;
  loading.value = true;
  try {
    const response = await stockSummaryApi({
      keyword: keyword.value.trim(),
      product_id: productId.value,
      warehouse_id: warehouseId.value,
    });
    if (requestSeq !== cardRequestSeq) {
      return;
    }
    rawList.value = response.list || [];
  } catch {
    if (requestSeq !== cardRequestSeq) {
      return;
    }
    rawList.value = [];
  } finally {
    if (requestSeq === cardRequestSeq) {
      loading.value = false;
    }
  }
}

function resetFilters() {
  warehouseId.value = undefined;
  productId.value = undefined;
  keyword.value = '';
  onlyPositive.value = false;
}

function openProduct(item: StockCard) {
  const query: Record<string, string> = {
    product_id: String(item.product_id),
  };
  if (warehouseId.value) {
    query.warehouse_id = String(warehouseId.value);
    const selectedWarehouse = warehouseOptions.value.find(
      (option) => option.value === warehouseId.value,
    );
    if (selectedWarehouse) {
      query.warehouse_name = selectedWarehouse.label;
    }
  }
  router.push({ path: '/erp/overview/product', query });
}

watch([warehouseId, productId, keyword], () => {
  window.clearTimeout(keywordTimer);
  keywordTimer = window.setTimeout(() => {
    void loadCards();
  }, 200);
});

onMounted(() => {
  void loadOptions();
  void loadCards();
});

onBeforeUnmount(() => {
  window.clearTimeout(keywordTimer);
});
</script>

<template>
  <Page class="h-full">
    <div class="stock-overview-page">
      <Card
        :body-style="{ padding: '14px 16px' }"
        aria-label="库存筛选"
        class="filter-panel"
        role="region"
      >
        <div class="filter-row">
          <div class="filter-fields">
            <Select
              v-model:value="warehouseId"
              allow-clear
              aria-label="筛选仓库"
              class="filter-select"
              :options="warehouseOptions"
              placeholder="全部仓库"
            />
            <Select
              v-model:value="productId"
              allow-clear
              aria-label="筛选产品"
              class="filter-select filter-select--product"
              :options="productOptions"
              option-filter-prop="label"
              placeholder="全部产品"
              show-search
            />
            <button
              aria-controls="stock-more-filters"
              :aria-expanded="showMore"
              class="filter-more"
              type="button"
              @click="showMore = !showMore"
            >
              <svg
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.7"
                viewBox="0 0 24 24"
              >
                <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
              </svg>
              <span>{{ showMore ? '收起筛选' : '更多筛选' }}</span>
              <span v-if="activeMoreCount" class="filter-count">
                {{ activeMoreCount }}
              </span>
              <svg
                aria-hidden="true"
                class="more-chevron"
                :class="{ 'is-open': showMore }"
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.8"
                viewBox="0 0 24 24"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </div>

          <div class="filter-meta">
            <div aria-live="polite" class="filter-summary">
              <span class="summary-item">
                <span>产品种类</span>
                <strong class="summary-value">{{ cards.length }}</strong>
              </span>
              <span class="summary-item">
                <span>库存总量</span>
                <strong class="summary-value">{{
                  formatQty(totalRemain)
                }}</strong>
              </span>
              <span class="summary-item">
                <span>库存预警</span>
                <strong
                  class="summary-value"
                  :class="{ 'is-warning': warningCount > 0 }"
                >
                  {{ warningCount }}
                </strong>
              </span>
            </div>
            <button class="filter-reset" type="button" @click="resetFilters">
              <svg
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.7"
                viewBox="0 0 24 24"
              >
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              <span>重置</span>
            </button>
          </div>
        </div>

        <div v-if="showMore" id="stock-more-filters" class="more-filters">
          <Input
            v-model:value="keyword"
            allow-clear
            class="keyword-input"
            placeholder="搜索产品名称 / 编码"
          >
            <template #prefix>
              <svg
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.8"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
            </template>
          </Input>
          <Checkbox v-model:checked="onlyPositive"> 仅看有剩余库存 </Checkbox>
        </div>
      </Card>

      <div class="cards-area">
        <Spin :spinning="loading" tip="加载中...">
          <Row v-if="cards.length > 0" :gutter="[16, 16]">
            <Col
              v-for="item in cards"
              :key="item.product_id"
              :span="8"
              :lg="8"
              :md="12"
              :sm="12"
              :xl="8"
              :xs="24"
              :xxl="6"
              :xxxl="4"
              class="stock-col"
            >
              <button
                :aria-label="`查看${item.name}的批次库存`"
                class="stock-card"
                :class="
                  item.stockStatus ? `stock-card--${item.stockStatus}` : ''
                "
                type="button"
                @click="openProduct(item)"
              >
                <span class="card-header">
                  <span class="card-heading">
                    <span class="card-icon">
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
                    <span class="card-titles">
                      <span class="title-line">
                        <span class="product-name">{{ item.name }}</span>
                        <span
                          v-if="Number(item.is_warning) === 1"
                          class="focus-tag"
                        >
                          重点
                        </span>
                      </span>
                      <span class="product-meta">
                        {{ item.code }} · 单位：{{ item.unit }}
                      </span>
                    </span>
                  </span>
                  <span class="card-side">
                    <span
                      v-if="item.stockStatus"
                      class="stock-badge"
                      :class="`stock-badge--${item.stockStatus}`"
                    >
                      <span class="badge-dot"></span>
                      {{ item.statusLabel }}
                    </span>
                    <span aria-hidden="true" class="open-icon">
                      <svg
                        fill="none"
                        stroke="currentColor"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="1.7"
                        viewBox="0 0 24 24"
                      >
                        <rect height="6" rx="1" width="6" x="16" y="16" />
                        <rect height="6" rx="1" width="6" x="2" y="16" />
                        <rect height="6" rx="1" width="6" x="9" y="2" />
                        <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" />
                        <path d="M12 12V8" />
                      </svg>
                    </span>
                  </span>
                </span>

                <span class="stat-grid">
                  <span class="stat">
                    <span class="stat-label">累计入库</span>
                    <span class="stat-value">
                      {{ formatQty(item.inbound_qty) }}
                    </span>
                  </span>
                  <span class="stat">
                    <span class="stat-label">累计出库</span>
                    <span class="stat-value">
                      {{ formatQty(item.outbound_qty) }}
                    </span>
                  </span>
                  <span class="stat">
                    <span class="stat-label">累计损耗</span>
                    <span class="stat-value">
                      {{ formatQty(item.loss_qty) }}
                    </span>
                  </span>
                  <span class="stat stat--remain">
                    <span class="stat-label">剩余量</span>
                    <span class="stat-value">
                      {{ formatQty(item.remain_qty) }}
                    </span>
                  </span>
                </span>
              </button>
            </Col>
          </Row>

          <div v-else-if="!loading" class="empty-state">
            <div class="empty-icon">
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
            </div>
            <h2>没有匹配的库存</h2>
            <p>换个关键词，或清空筛选条件再试试。</p>
            <button class="empty-reset" type="button" @click="resetFilters">
              清空筛选
            </button>
          </div>

          <div v-else class="loading-placeholder" aria-hidden="true"></div>
        </Spin>
      </div>
    </div>
  </Page>
</template>

<style lang="less" scoped>
.stock-overview-page {
  width: 100%;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  align-items: center;
}

.filter-fields {
  display: flex;
  flex: 0 1 auto;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  min-width: 0;
}

.filter-select {
  width: 186px;
}

.filter-select--product {
  width: 238px;
}

.filter-more,
.filter-reset {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 32px;
  padding: 0 11px;
  color: hsl(var(--foreground) / 72%);
  font-size: 13px;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 5px;
  transition:
    color 0.16s ease,
    background-color 0.16s ease,
    border-color 0.16s ease;
}

.filter-more {
  background: hsl(var(--background-deep) / 32%);
  border-color: hsl(var(--border));
}

.filter-more:hover {
  color: hsl(var(--foreground));
  background: hsl(var(--background-deep) / 58%);
  border-color: hsl(var(--foreground) / 18%);
}

.filter-more[aria-expanded='true'] {
  color: hsl(var(--primary));
  background: hsl(var(--primary) / 8%);
  border-color: hsl(var(--primary) / 38%);
}

.filter-more svg,
.filter-reset svg {
  width: 15px;
  height: 15px;
}

.filter-reset {
  color: hsl(var(--muted-foreground));
}

.filter-reset:hover {
  color: hsl(var(--foreground));
  background: hsl(var(--background-deep) / 45%);
}

.filter-count {
  display: grid;
  place-items: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  color: hsl(var(--primary));
  font-size: 10.5px;
  font-weight: 600;
  background: hsl(var(--primary) / 14%);
  border-radius: 999px;
}

.more-chevron {
  width: 12px !important;
  height: 12px !important;
  color: hsl(var(--muted-foreground));
  transition: transform 0.18s ease;
}

.more-chevron.is-open {
  transform: rotate(180deg);
}

.filter-meta {
  display: flex;
  flex: 0 1 auto;
  flex-wrap: wrap;
  gap: 10px 14px;
  align-items: center;
  min-width: 0;
  margin-left: auto;
}

.filter-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 0;
  align-items: baseline;
  min-width: 0;
}

.summary-item {
  display: inline-flex;
  gap: 6px;
  align-items: baseline;
  padding: 0 14px;
  color: hsl(var(--muted-foreground));
  font-size: 11.5px;
  white-space: nowrap;
  border-left: 1px solid hsl(var(--border));
}

.summary-item:first-child {
  padding-left: 0;
  border-left: 0;
}

.summary-value {
  color: hsl(var(--foreground));
  font-size: 13.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.summary-value.is-warning {
  color: hsl(var(--warning));
}

.more-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 18px;
  align-items: center;
  padding-top: 12px;
  margin-top: 12px;
  border-top: 1px solid hsl(var(--border));
}

.keyword-input {
  width: min(380px, 100%);
}

.keyword-input :deep(svg) {
  width: 15px;
  height: 15px;
  color: hsl(var(--muted-foreground));
}

.cards-area {
  min-height: 240px;
  margin-top: 16px;
}

.stock-col {
  display: flex;
}

.stock-col > .stock-card {
  flex: 1 1 auto;
}

.stock-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  min-height: 157px;
  padding: 15px 16px 14px;
  overflow: hidden;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  background:
    radial-gradient(
      105% 85% at 0% 0%,
      hsl(var(--primary) / 7%),
      transparent 52%
    ),
    linear-gradient(
      180deg,
      hsl(var(--card)) 0%,
      hsl(var(--background-deep) / 96%) 100%
    );
  border: 1px solid hsl(var(--border));
  border-radius: 9px;
  outline: none;
  box-shadow:
    0 16px 34px hsl(var(--foreground) / 6%),
    0 0 30px hsl(var(--foreground) / 3%);
  transition:
    transform 0.18s ease,
    border-color 0.18s ease,
    box-shadow 0.18s ease;
}

.stock-card::before {
  position: absolute;
  top: 0;
  right: 16%;
  left: 16%;
  height: 1px;
  pointer-events: none;
  content: '';
  background: linear-gradient(
    90deg,
    transparent,
    hsl(var(--foreground) / 16%),
    transparent
  );
}

.stock-card:hover {
  border-color: hsl(var(--primary) / 36%);
  box-shadow:
    0 20px 38px hsl(var(--foreground) / 9%),
    0 0 32px hsl(var(--primary) / 8%);
  transform: translateY(-2px);
}

.stock-card:active {
  transform: translateY(-1px);
}

.stock-card:focus-visible,
.filter-more:focus-visible,
.filter-reset:focus-visible,
.empty-reset:focus-visible {
  outline: 2px solid hsl(var(--primary) / 80%);
  outline-offset: 2px;
}

.card-header {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  justify-content: space-between;
  min-width: 0;
}

.card-heading {
  display: flex;
  gap: 10px;
  align-items: center;
  min-width: 0;
}

.card-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  color: hsl(var(--primary));
  background: linear-gradient(
    145deg,
    hsl(var(--primary) / 19%),
    hsl(var(--primary) / 8%)
  );
  border: 1px solid hsl(var(--primary) / 16%);
  border-radius: 7px;
}

.card-icon svg {
  width: 17px;
  height: 17px;
}

.card-titles {
  min-width: 0;
}

.title-line {
  display: flex;
  gap: 6px;
  align-items: center;
  min-width: 0;
}

.product-name {
  overflow: hidden;
  color: hsl(var(--foreground));
  font-size: 15px;
  font-weight: 600;
  line-height: 1.25;
  text-overflow: ellipsis;
  letter-spacing: 0.01em;
  white-space: nowrap;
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

.product-meta {
  display: block;
  margin-top: 4px;
  overflow: hidden;
  color: hsl(var(--muted-foreground));
  font-size: 11px;
  line-height: 1.2;
  text-overflow: ellipsis;
  letter-spacing: 0.015em;
  white-space: nowrap;
}

.card-side {
  display: flex;
  flex: none;
  gap: 8px;
  align-items: center;
  padding-top: 4px;
}

.stock-badge {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  height: 21px;
  padding: 0 8px;
  font-size: 10.5px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  border: 1px solid transparent;
  border-radius: 999px;
}

.stock-badge--low {
  color: hsl(var(--warning));
  background: hsl(var(--warning) / 12%);
  border-color: hsl(var(--warning) / 25%);
}

.stock-badge--out {
  color: hsl(var(--muted-foreground));
  background: hsl(var(--background-deep) / 65%);
  border-color: hsl(var(--border));
}

.badge-dot {
  width: 5px;
  height: 5px;
  background: currentcolor;
  border-radius: 50%;
  box-shadow: 0 0 8px currentcolor;
}

.open-icon {
  display: grid;
  place-items: center;
  color: hsl(var(--primary));
  opacity: 0.9;
  transition:
    color 0.18s ease,
    transform 0.18s ease;
}

.open-icon svg {
  width: 16px;
  height: 16px;
}

.stock-card:hover .open-icon {
  transform: translateX(2px);
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: auto;
}

.stat {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: space-between;
  min-width: 0;
  min-height: 36px;
  padding: 8px 10px;
  background: hsl(var(--background-deep) / 62%);
  border: 1px solid hsl(var(--border));
  border-radius: 4px;
}

.stat-label {
  color: hsl(var(--muted-foreground));
  font-size: 11.5px;
  white-space: nowrap;
}

.stat-value {
  min-width: 0;
  overflow: hidden;
  color: hsl(var(--foreground));
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1;
  text-overflow: ellipsis;
  letter-spacing: 0.01em;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.stat--remain {
  background: hsl(var(--primary) / 8%);
  border-color: hsl(var(--primary) / 12%);
}

.stat--remain .stat-value {
  color: hsl(var(--primary));
}

.stock-card--low .stat--remain {
  background: hsl(var(--warning) / 10%);
  border-color: hsl(var(--warning) / 20%);
}

.stock-card--low .stat--remain .stat-value {
  color: hsl(var(--warning));
}

.stock-card--out .stat--remain {
  background: hsl(var(--background-deep) / 62%);
  border-color: hsl(var(--border));
}

.stock-card--out .stat--remain .stat-value {
  color: hsl(var(--muted-foreground));
}

.loading-placeholder {
  min-height: 240px;
}

.empty-state {
  padding: 64px 24px;
  text-align: center;
  background: hsl(var(--card) / 60%);
  border: 1px dashed hsl(var(--border));
  border-radius: 8px;
}

.empty-icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin: 0 auto 14px;
  color: hsl(var(--primary));
  background: hsl(var(--primary) / 10%);
  border: 1px solid hsl(var(--primary) / 13%);
  border-radius: 12px;
}

.empty-icon svg {
  width: 22px;
  height: 22px;
}

.empty-state h2 {
  margin: 0 0 6px;
  color: hsl(var(--foreground));
  font-size: 16px;
  font-weight: 600;
}

.empty-state p {
  margin: 0 0 18px;
  color: hsl(var(--muted-foreground));
  font-size: 12.5px;
}

.empty-reset {
  height: 34px;
  padding: 0 14px;
  color: hsl(var(--primary-foreground));
  font-size: 13px;
  cursor: pointer;
  background: hsl(var(--primary));
  border: 1px solid hsl(var(--primary));
  border-radius: 5px;
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease;
}

.empty-reset:hover {
  background: hsl(var(--primary) / 88%);
  border-color: hsl(var(--primary) / 88%);
}

@media (max-width: 760px) {
  .filter-fields {
    flex: 1 1 100%;
    width: 100%;
  }

  .filter-select,
  .filter-select--product {
    flex: 1 1 150px;
    width: auto;
    min-width: 0;
  }

  .filter-meta {
    width: 100%;
    margin-left: 0;
    justify-content: space-between;
  }

  .keyword-input {
    width: 100%;
  }
}

@media (max-width: 420px) {
  .filter-select,
  .filter-select--product {
    flex-basis: 100%;
  }

  .summary-item {
    padding: 0 10px;
  }
}
</style>
