<script lang="ts" setup>
import { Page, useVbenModal } from '@vben/common-ui';

import { Button, Space } from 'ant-design-vue';

import { useDelete, useTable } from '#/hooks';

import { supplierAllApi } from '../basic/supplier/api';
import { warehouseAllApi } from '../basic/warehouse/api';
import { AuthCode, inboundDeleteApi, inboundListApi } from './api';
import { TableColumn } from './columns';
import DetailModal from './detailModal.vue';
import StoreModal from './storeModal.vue';

const supplierOptions = async () =>
  (await supplierAllApi()).map((item: any) => ({
    label: item.name,
    value: item.id,
  }));

const warehouseOptions = async () =>
  (await warehouseAllApi()).map((item: any) => ({
    label: item.name,
    value: item.id,
  }));

const [Grid, gridApi] = useTable({
  colums: TableColumn,
  api: inboundListApi,
  searhcSchema: [
    {
      component: 'Input',
      fieldName: 'inbound_no',
      label: '入库单号',
      componentProps: {
        allowClear: true,
        placeholder: '请输入入库单号',
      },
    },
    {
      component: 'ApiSelect',
      fieldName: 'supplier_id',
      label: '供货单位',
      componentProps: {
        allowClear: true,
        class: 'w-full',
        placeholder: '请选择供货单位',
        api: supplierOptions,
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
      fieldName: 'inbound_date',
      label: '入库日期',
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
      fieldName: 'keeper',
      label: '保管员',
      componentProps: {
        allowClear: true,
        placeholder: '请输入保管员',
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
  api: inboundDeleteApi,
  key: '入库单',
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
          新增入库单
        </Button>
      </template>

      <template #inbound_no="{ row }">
        <span
          class="text-primary cursor-pointer font-medium"
          @click="handleDetail(row)"
        >
          {{ row.inbound_no }}
        </span>
      </template>

      <template #total_qty="{ row }">
        {{ Number(row.total_qty) }}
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
