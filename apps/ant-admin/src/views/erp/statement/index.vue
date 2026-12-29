<script lang="ts" setup>
import { Page, useVbenModal } from '@vben/common-ui';

import { Button, message, Space } from 'ant-design-vue';

import { useDelete, useTable } from '#/hooks';

import { customerOptions } from '../inbound/schema';
import {
  AuthCode,
  statementDeleteApi,
  statementListApi,
  statementRefreshApi,
} from './api';
import { TableColumn } from './columns';
import DetailModal from './detailModal.vue';
import StoreModal from './storeModal.vue';

const [Grid, gridApi] = useTable({
  colums: TableColumn,
  api: statementListApi,
  searhcSchema: [
    {
      component: 'Input',
      fieldName: 'keyword',
      label: '关键词',
      componentProps: {
        allowClear: true,
        placeholder: '对账单编号 / 客户 / 制表人',
      },
    },
    {
      component: 'ApiSelect',
      fieldName: 'customer_id',
      label: '客户',
      componentProps: {
        allowClear: true,
        class: 'w-full',
        placeholder: '请选择客户',
        api: customerOptions,
      },
    },
    {
      component: 'RangePicker',
      fieldName: 'made_date',
      label: '制表日期',
      componentProps: {
        allowClear: true,
        valueFormat: 'YYYY-MM-DD',
        placeholder: ['开始日期', '结束日期'],
      },
    },
  ],
});

const [StoreModalComp, storeModalApi] = useVbenModal({
  connectedComponent: StoreModal,
});
const [DetailModalComp, detailModalApi] = useVbenModal({
  connectedComponent: DetailModal,
});

const handleCreate = () => {
  storeModalApi.open();
};

const handleDetail = (row: any) => {
  detailModalApi.setData({ id: row.id }).open();
};

const handleRefresh = async (row: any) => {
  try {
    await statementRefreshApi({ id: row.id });
    message.success('刷新成功');
    gridApi.reload();
  } catch {
    // 错误提示由请求拦截器统一处理
  }
};

const { destory } = useDelete({
  api: statementDeleteApi,
  key: '对账单',
  desc: '删除对账单后，关联回款记录保留但解除关联，是否确认删除？',
  callback: () => {
    gridApi.reload();
  },
});
</script>

<template>
  <Page class="h-full">
    <Grid>
      <template #toolbar-actions>
        <Button
          v-access:code="AuthCode.Create"
          type="primary"
          @click="handleCreate"
        >
          生成对账单
        </Button>
      </template>

      <template #statement_no="{ row }">
        <span
          class="text-primary cursor-pointer font-medium"
          @click="handleDetail(row)"
        >
          {{ row.statement_no }}
        </span>
      </template>

      <template #period="{ row }">
        {{ row.period_start }} ~ {{ row.period_end }}
      </template>

      <template #debt="{ row }">
        <span
          class="font-semibold"
          :class="Number(row.total_debt) > 0 ? 'text-red-600' : 'text-gray-500'"
        >
          {{ Number(row.total_debt) }}
        </span>
      </template>

      <template #action="{ row }">
        <Space :size="15">
          <div
            v-access:code="AuthCode.Detail"
            class="text-primary cursor-pointer"
            @click="handleDetail(row)"
          >
            详情
          </div>
          <div
            v-access:code="AuthCode.Refresh"
            class="text-primary cursor-pointer"
            @click="handleRefresh(row)"
          >
            刷新
          </div>
          <div
            v-access:code="AuthCode.Delete"
            class="text-destructive cursor-pointer"
            @click="destory({ id: row.id })"
          >
            删除
          </div>
        </Space>
      </template>
    </Grid>

    <StoreModalComp @reload="gridApi.reload" />
    <DetailModalComp />
  </Page>
</template>
