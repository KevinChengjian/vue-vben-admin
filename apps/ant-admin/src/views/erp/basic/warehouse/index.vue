<script lang="ts" setup>
import { Page, useVbenModal } from '@vben/common-ui';

import { Button, Space } from 'ant-design-vue';

import { Dict } from '#/api';
import { useDelete, useTable } from '#/hooks';

import { AuthCode, warehouseDeleteApi, warehouseListApi } from './api';
import { TableColumn } from './columns';
import WarehouseStoreModal from './storeModal.vue';

const [Grid, gridApi] = useTable({
  colums: TableColumn,
  api: warehouseListApi,
  searhcSchema: [
    {
      component: 'Input',
      fieldName: 'keyword',
      label: '仓库名称',
      componentProps: {
        allowClear: true,
        placeholder: '请输入仓库名称',
      },
    },
    {
      component: 'DictSelect',
      fieldName: 'status',
      label: '状态',
      componentProps: {
        allowClear: true,
        class: 'w-full',
        placeholder: '请选择状态',
        code: Dict.KeyEnum.STATUS,
      },
    },
  ],
});

// 添加 | 编辑
const [StoreModal, storeModalApi] = useVbenModal({
  connectedComponent: WarehouseStoreModal,
});

const handleStore = (item: any = {}, edit: boolean = false) => {
  storeModalApi
    .setData({
      isEdit: edit,
      record: item,
    })
    .open();
};

// 删除
const { destory } = useDelete({
  api: warehouseDeleteApi,
  key: '仓库',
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
          新增仓库
        </Button>
      </template>

      <template #name="{ row }">
        <span class="font-medium">{{ row.name }}</span>
      </template>

      <template #action="{ row }">
        <Space :size="15">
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

    <StoreModal @reload="gridApi.reload" />
  </Page>
</template>
