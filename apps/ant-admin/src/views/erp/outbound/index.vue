<script lang="ts" setup>
import { Page, useVbenModal } from '@vben/common-ui';

import { Button, Space } from 'ant-design-vue';

import { useDelete, useTable } from '#/hooks';

import { warehouseAllApi } from '../basic/warehouse/api';
import { customerOptions } from '../inbound/schema';
import { AuthCode, outboundDeleteApi, outboundListApi } from './api';
import { TableColumn } from './columns';
import DetailModal from './detailModal.vue';
import StoreModal from './storeModal.vue';

const warehouseOptions = async () =>
  (await warehouseAllApi()).map((item: any) => ({
    label: item.name,
    value: item.id,
  }));

const [Grid, gridApi] = useTable({
  colums: TableColumn,
  api: outboundListApi,
  searhcSchema: [
    {
      component: 'Input',
      fieldName: 'outbound_no',
      label: '出库单号',
      componentProps: {
        allowClear: true,
        placeholder: '请输入出库单号',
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
      component: 'ApiSelect',
      fieldName: 'warehouse_id',
      label: '仓库',
      componentProps: {
        allowClear: true,
        class: 'w-full',
        placeholder: '请选择仓库',
        api: warehouseOptions,
      },
    },
    {
      component: 'RangePicker',
      fieldName: 'outbound_date',
      label: '发货日期',
      componentProps: {
        allowClear: true,
        valueFormat: 'YYYY-MM-DD',
        placeholder: ['开始日期', '结束日期'],
      },
    },
    {
      component: 'Input',
      fieldName: 'maker',
      label: '制单人',
      componentProps: {
        allowClear: true,
        placeholder: '请输入制单人',
      },
    },
    {
      component: 'Input',
      fieldName: 'reviewer',
      label: '审核人',
      componentProps: {
        allowClear: true,
        placeholder: '请输入审核人',
      },
    },
    {
      component: 'Input',
      fieldName: 'shipper',
      label: '发货人',
      componentProps: {
        allowClear: true,
        placeholder: '请输入发货人',
      },
    },
    {
      component: 'Input',
      fieldName: 'remark',
      label: '备注',
      componentProps: {
        allowClear: true,
        placeholder: '请输入备注',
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

const handleStore = (item: any = {}, edit: boolean = false) => {
  storeModalApi
    .setData({
      isEdit: edit,
      record: item,
    })
    .open();
};

const handleDetail = (row: any) => {
  detailModalApi.setData({ id: row.id }).open();
};

const { destory } = useDelete({
  api: outboundDeleteApi,
  key: '出库单',
  desc: '删除后将回滚批次库存占用，若已生成对账单需先删除对账单，是否确认删除？',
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
          @click="handleStore()"
        >
          新增出库单
        </Button>
      </template>

      <template #outbound_no="{ row }">
        <span
          class="text-primary cursor-pointer font-medium"
          @click="handleDetail(row)"
        >
          {{ row.outbound_no }}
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
            v-access:code="AuthCode.Update"
            class="text-primary cursor-pointer"
            @click="handleStore(row, true)"
          >
            编辑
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
