<script lang="ts" setup>
import { Page, useVbenModal } from '@vben/common-ui';

import { Button, Space } from 'ant-design-vue';

import { Dict } from '#/api';
import { useDelete, useTable } from '#/hooks';

import { AuthCode, productDeleteApi, productListApi } from './api';
import { TableColumn } from './columns';
import ProductStoreModal from './storeModal.vue';

const [Grid, gridApi] = useTable({
  colums: TableColumn,
  api: productListApi,
  searhcSchema: [
    {
      component: 'Input',
      fieldName: 'code',
      label: '产品编码',
      componentProps: {
        allowClear: true,
        placeholder: '请输入产品编码',
      },
    },
    {
      component: 'Input',
      fieldName: 'name',
      label: '产品名称',
      componentProps: {
        allowClear: true,
        placeholder: '请输入产品名称',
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
  connectedComponent: ProductStoreModal,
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
  api: productDeleteApi,
  key: '产品',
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
          新增产品
        </Button>
      </template>

      <template #code="{ row }">
        <span class="font-medium">{{ row.code }}</span>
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
