<script lang="ts" setup>
import type { StockBatchItem, StockBatchRecords } from './api';

import { computed, h, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { Descriptions, DescriptionsItem, Spin, Table } from 'ant-design-vue';

import { stockBatchRecordsApi } from './api';

const loading = ref(false);
const error = ref(false);
const record = ref<StockBatchRecords>();
const current = ref<StockBatchItem>();

let requestSeq = 0;

const numberFormatter = new Intl.NumberFormat('zh-CN', {
  maximumFractionDigits: 2,
});
const moneyFormatter = new Intl.NumberFormat('zh-CN', {
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

function formatQty(value: null | number | string | undefined) {
  return numberFormatter.format(Number(value) || 0);
}

function formatMoney(value: null | number | string | undefined) {
  return moneyFormatter.format(Number(value) || 0);
}

function fallbackText(value: null | string | undefined) {
  return value || '—';
}

const title = computed(() =>
  current.value?.batch_no
    ? `批次出入库记录 · ${current.value.batch_no}`
    : '批次出入库记录',
);

const batchStatus = computed(() => {
  const remainQty = Number(record.value?.batch.remain_qty || 0);
  if (remainQty <= 0) {
    return { key: 'out', label: '已用完' };
  }
  if (remainQty <= 300) {
    return { key: 'low', label: '库存偏低' };
  }
  return null;
});

const outboundTotal = computed(() =>
  (record.value?.outbound || []).reduce(
    (sum, item) => sum + Number(item.qty || 0),
    0,
  ),
);

const inboundColumns: any[] = [
  {
    title: '产品编码',
    dataIndex: 'product_code',
    width: 110,
    customRender: ({ text }: any) => fallbackText(text),
  },
  {
    title: '产品名称',
    dataIndex: 'product_name',
    ellipsis: true,
    customRender: ({ text }: any) => fallbackText(text),
  },
  {
    title: '数量',
    dataIndex: 'qty',
    align: 'right',
    width: 80,
    customRender: ({ text }: any) => formatQty(text),
  },
  {
    title: '单位',
    dataIndex: 'product_unit',
    align: 'center',
    width: 64,
    customRender: ({ text }: any) => fallbackText(text),
  },
  {
    title: '批次号',
    dataIndex: 'batch_no',
    width: 200,
    customRender: ({ record: item }: any) =>
      h('span', { class: 'batch-cell' }, [
        h('span', { class: 'batch-cell-no' }, fallbackText(item.batch_no)),
        item.is_current
          ? h('span', { class: 'current-batch-tag' }, '本批次')
          : null,
      ]),
  },
  {
    title: '备注',
    dataIndex: 'remark',
    ellipsis: true,
    customRender: ({ text }: any) => fallbackText(text),
  },
];

const outboundColumns: any[] = [
  {
    title: '出库单号',
    dataIndex: 'outbound_no',
    width: 160,
  },
  {
    title: '出库日期',
    dataIndex: 'outbound_date',
    align: 'center',
    width: 105,
  },
  {
    title: '客户',
    dataIndex: 'customer_name',
    ellipsis: true,
    customRender: ({ text }: any) => fallbackText(text),
  },
  {
    title: '数量',
    dataIndex: 'qty',
    align: 'right',
    width: 80,
    customRender: ({ text }: any) => formatQty(text),
  },
  {
    title: '单价',
    dataIndex: 'unit_price',
    align: 'right',
    width: 90,
    customRender: ({ text }: any) => formatMoney(text),
  },
  {
    title: '金额',
    dataIndex: 'amount',
    align: 'right',
    width: 100,
    customRender: ({ text }: any) => formatMoney(text),
  },
  {
    title: '发货人',
    dataIndex: 'shipper',
    align: 'center',
    width: 82,
    customRender: ({ text }: any) => fallbackText(text),
  },
  {
    title: '备注',
    dataIndex: 'remark',
    ellipsis: true,
    customRender: ({ text }: any) => fallbackText(text),
  },
];

async function loadRecords() {
  if (!current.value?.id) {
    record.value = undefined;
    error.value = false;
    return;
  }

  const seq = ++requestSeq;
  loading.value = true;
  error.value = false;
  record.value = undefined;

  try {
    const response = await stockBatchRecordsApi({
      batch_id: current.value.id,
    });
    if (seq !== requestSeq) {
      return;
    }
    record.value = response;
  } catch {
    if (seq !== requestSeq) {
      return;
    }
    error.value = true;
  } finally {
    if (seq === requestSeq) {
      loading.value = false;
    }
  }
}

const [Drawer, drawerApi] = useVbenDrawer({
  class: 'w-[920px] max-w-[96vw]',
  destroyOnClose: true,
  footer: false,
  onOpenChange: async (isOpen: boolean) => {
    if (!isOpen) {
      requestSeq++;
      loading.value = false;
      return;
    }
    current.value = drawerApi.getData<StockBatchItem>();
    await loadRecords();
  },
});
</script>

<template>
  <Drawer :title="title">
    <Spin :spinning="loading">
      <div v-if="record" class="record-page">
        <section class="batch-card">
          <div class="batch-card-main">
            <span class="batch-card-label">批次编号</span>
            <span class="batch-card-no">{{ record.batch.batch_no }}</span>
            <span class="batch-card-meta">
              {{ record.batch.product_name }}
              <template v-if="record.batch.warehouse_name">
                · {{ record.batch.warehouse_name }}
              </template>
              · 入库日期 {{ record.batch.inbound_date }}
            </span>
          </div>
          <span
            v-if="batchStatus"
            class="batch-status"
            :class="`batch-status--${batchStatus.key}`"
          >
            <span class="batch-status-dot"></span>
            {{ batchStatus.label }}
          </span>
        </section>

        <section class="record-stats">
          <div class="record-stat">
            <span class="record-stat-label">入库数量</span>
            <strong class="record-stat-value">
              {{ formatQty(record.batch.inbound_qty) }}
            </strong>
          </div>
          <div class="record-stat">
            <span class="record-stat-label">出库数量</span>
            <strong class="record-stat-value">
              {{ formatQty(record.batch.outbound_qty) }}
            </strong>
          </div>
          <div class="record-stat">
            <span class="record-stat-label">损耗数量</span>
            <strong class="record-stat-value">
              {{ formatQty(record.batch.loss_qty) }}
            </strong>
          </div>
          <div class="record-stat record-stat--remain">
            <span class="record-stat-label">剩余数量</span>
            <strong class="record-stat-value">
              {{ formatQty(record.batch.remain_qty) }}
            </strong>
          </div>
        </section>

        <section class="record-section">
          <div class="record-section-head">
            <h3>入库明细</h3>
            <span v-if="record.inbound">
              入库单 {{ record.inbound.inbound_no }}
            </span>
          </div>

          <template v-if="record.inbound">
            <Descriptions :column="3" bordered size="small">
              <DescriptionsItem label="入库日期">
                {{ record.inbound.inbound_date }}
              </DescriptionsItem>
              <DescriptionsItem label="仓库">
                {{ fallbackText(record.inbound.warehouse_name) }}
              </DescriptionsItem>
              <DescriptionsItem label="供应商">
                {{ fallbackText(record.inbound.supplier_name) }}
              </DescriptionsItem>
              <DescriptionsItem label="制单人">
                {{ fallbackText(record.inbound.maker) }}
              </DescriptionsItem>
              <DescriptionsItem label="验收人">
                {{ fallbackText(record.inbound.reviewer) }}
              </DescriptionsItem>
              <DescriptionsItem label="保管员">
                {{ fallbackText(record.inbound.keeper) }}
              </DescriptionsItem>
              <DescriptionsItem label="备注" :span="3">
                {{ fallbackText(record.inbound.remark) }}
              </DescriptionsItem>
            </Descriptions>

            <Table
              :columns="inboundColumns"
              :data-source="record.inbound.items"
              :locale="{ emptyText: '暂无入库商品明细' }"
              :pagination="false"
              :row-key="(item: any) => item.id"
              :scroll="{ x: 760 }"
              class="record-table"
              size="small"
              bordered
            />
          </template>
          <div v-else class="record-empty">暂无入库明细</div>
        </section>

        <section class="record-section">
          <div class="record-section-head">
            <h3>出库明细</h3>
            <span>
              共 {{ record.outbound.length }} 条
              <template v-if="record.outbound.length > 0">
                · 合计 {{ formatQty(outboundTotal) }}
              </template>
            </span>
          </div>

          <Table
            v-if="record.outbound.length > 0"
            :columns="outboundColumns"
            :data-source="record.outbound"
            :pagination="false"
            :row-key="(item: any) => item.allocation_id"
            :scroll="{ x: 900 }"
            class="record-table"
            size="small"
            bordered
          />
          <div v-else class="record-empty">暂无出库明细</div>
        </section>
      </div>

      <div v-else-if="error" class="record-failure">
        <span>出入库记录加载失败</span>
        <button class="retry-button" type="button" @click="loadRecords">
          重新加载
        </button>
      </div>

      <div v-else-if="!loading" class="record-empty">暂无出入库记录</div>
    </Spin>
  </Drawer>
</template>

<style lang="less" scoped>
.record-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 200px;
}

.batch-card {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  justify-content: space-between;
  padding: 14px 16px;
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
  border-radius: 8px;
}

.batch-card-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.batch-card-label {
  color: hsl(var(--muted-foreground));
  font-size: 11px;
}

.batch-card-no {
  margin-top: 4px;
  color: hsl(var(--foreground));
  font-family: ui-monospace, 'SFMono-Regular', Consolas, monospace;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.batch-card-meta {
  margin-top: 5px;
  color: hsl(var(--muted-foreground));
  font-size: 12px;
  line-height: 1.5;
}

.batch-status {
  display: inline-flex;
  flex: none;
  gap: 5px;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  font-size: 11px;
  white-space: nowrap;
  border: 1px solid transparent;
  border-radius: 999px;
}

.batch-status-dot {
  width: 5px;
  height: 5px;
  background: currentcolor;
  border-radius: 50%;
  box-shadow: 0 0 8px currentcolor;
}

.batch-status--low {
  color: hsl(var(--warning));
  background: hsl(var(--warning) / 12%);
  border-color: hsl(var(--warning) / 25%);
}

.batch-status--out {
  color: hsl(var(--muted-foreground));
  background: hsl(var(--background-deep) / 65%);
  border-color: hsl(var(--border));
}

.record-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.record-stat {
  min-width: 0;
  padding: 10px 12px;
  background: hsl(var(--background-deep) / 55%);
  border: 1px solid hsl(var(--border));
  border-radius: 6px;
}

.record-stat-label {
  display: block;
  margin-bottom: 5px;
  color: hsl(var(--muted-foreground));
  font-size: 11px;
}

.record-stat-value {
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

.record-stat--remain {
  background: hsl(var(--primary) / 8%);
  border-color: hsl(var(--primary) / 12%);
}

.record-stat--remain .record-stat-value {
  color: hsl(var(--primary));
}

.record-section {
  padding: 14px 16px 16px;
  background: hsl(var(--card));
  border: 1px solid hsl(var(--border));
  border-radius: 8px;
}

.record-section-head {
  display: flex;
  gap: 12px;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 10px;
}

.record-section-head h3 {
  margin: 0;
  color: hsl(var(--foreground));
  font-size: 14px;
  font-weight: 600;
}

.record-section-head span {
  color: hsl(var(--muted-foreground));
  font-size: 11.5px;
}

.record-table {
  margin-top: 10px;
}

.record-empty {
  padding: 22px 10px;
  color: hsl(var(--muted-foreground));
  font-size: 12px;
  text-align: center;
}

.record-failure {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: hsl(var(--muted-foreground));
  font-size: 12.5px;
}

.retry-button {
  height: 32px;
  padding: 0 12px;
  color: hsl(var(--primary));
  font-size: 12.5px;
  cursor: pointer;
  background: hsl(var(--primary) / 8%);
  border: 1px solid hsl(var(--primary) / 25%);
  border-radius: 5px;
}

.retry-button:hover {
  background: hsl(var(--primary) / 14%);
}

.batch-cell {
  display: inline-flex;
  gap: 6px;
  align-items: center;
}

.batch-cell-no {
  font-family: ui-monospace, 'SFMono-Regular', Consolas, monospace;
  font-size: 11.5px;
}

.current-batch-tag {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 6px;
  color: hsl(var(--primary));
  font-size: 10px;
  background: hsl(var(--primary) / 10%);
  border: 1px solid hsl(var(--primary) / 18%);
  border-radius: 3px;
}

@media (max-width: 720px) {
  .record-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .batch-card {
    flex-wrap: wrap;
  }
}
</style>
