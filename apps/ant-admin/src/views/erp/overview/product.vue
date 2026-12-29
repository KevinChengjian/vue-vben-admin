<script lang="ts" setup>
import type { StockBatchItem, StockBatchTotals } from './api';

import { onMounted, ref, watch } from 'vue';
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
  id: number;
  name: string;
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

const productId = ref<number | undefined>(getQueryId(route.query.product_id));
const warehouseId = ref<number | undefined>(
  getQueryId(route.query.warehouse_id),
);
const productInfo = ref<null | ProductMeta>(null);

let productRequestSeq = 0;

const numberFormatter = new Intl.NumberFormat('zh-CN', {
  maximumFractionDigits: 2,
});

function formatQty(value: null | number | string | undefined) {
  return numberFormatter.format(Number(value) || 0);
}

function createEmptyTotals(): StockBatchTotals {
  return {
    inbound_qty: 0,
    loss_qty: 0,
    outbound_qty: 0,
    remain_qty: 0,
    transfer_in_qty: 0,
    transfer_out_qty: 0,
  };
}

const batchTotals = ref<StockBatchTotals>(createEmptyTotals());

const totalsFieldMap: Record<string, keyof StockBatchTotals> = {
  inbound_qty: 'inbound_qty',
  loss_qty: 'loss_qty',
  outbound_qty: 'outbound_qty',
  remain_qty: 'remain_qty',
  transfer_in_qty: 'transfer_in_qty',
  transfer_out_qty: 'transfer_out_qty',
};

function sumBatchRows(rows: StockBatchItem[]): StockBatchTotals {
  const totals = createEmptyTotals();
  for (const row of rows) {
    totals.inbound_qty += Number(row.inbound_qty) || 0;
    totals.transfer_in_qty += Number(row.transfer_in_qty) || 0;
    totals.transfer_out_qty += Number(row.transfer_out_qty) || 0;
    totals.outbound_qty += Number(row.outbound_qty) || 0;
    totals.loss_qty += Number(row.loss_qty) || 0;
    totals.remain_qty += Number(row.remain_qty) || 0;
  }
  return totals;
}

function footerMethod({ columns }: any) {
  return [
    columns.map((column: any) => {
      if (column.field === 'batch_no') {
        return '总计';
      }
      const totalsField = totalsFieldMap[column.field];
      return totalsField ? formatQty(batchTotals.value[totalsField]) : '';
    }),
  ];
}

const [Grid, gridApi] = useTable({
  colums: TableColumn,
  showFooter: true,
  footerMethod,
  footerRowClassName: 'stock-total-row',
  api: async (params: any) => {
    if (!productId.value) {
      batchTotals.value = createEmptyTotals();
      return { list: [], total: 0 };
    }
    const response = await stockOverviewApi({
      ...params,
      product_id: productId.value,
      warehouse_id: warehouseId.value,
    });
    batchTotals.value = response.totals ?? sumBatchRows(response.list || []);
    return response;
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

async function loadProductContext() {
  const currentProductId = productId.value;
  if (!currentProductId) {
    return;
  }

  const requestSeq = ++productRequestSeq;
  try {
    const response = await stockSummaryApi({
      product_id: currentProductId,
      warehouse_id: warehouseId.value,
    });
    if (requestSeq !== productRequestSeq) {
      return;
    }

    const item = response.list?.[0];
    if (item) {
      productInfo.value = { id: item.product_id, name: item.name };
      return;
    }

    if (productInfo.value?.id === currentProductId) {
      return;
    }

    const products = await productAllApi();
    if (requestSeq !== productRequestSeq) {
      return;
    }
    const product = products.find((item) => item.id === currentProductId);
    productInfo.value = product ? { id: product.id, name: product.name } : null;
  } catch {
    // 刷新失败时保留当前的产品信息，避免页面标题被清空。
  }
}

function refreshAll() {
  gridApi.reload();
  void loadProductContext();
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
  () => [route.query.product_id, route.query.warehouse_id],
  () => {
    productId.value = getQueryId(route.query.product_id);
    warehouseId.value = getQueryId(route.query.warehouse_id);
    productInfo.value = null;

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
    <div class="stock-batch-page">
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
.stock-batch-page {
  width: 100%;
}

:deep(.stock-total-row) {
  color: hsl(var(--foreground));
  font-weight: 600;
  background: hsl(var(--primary) / 6%);
}
</style>
