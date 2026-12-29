<script lang="ts" setup>
import { Page, useVbenModal } from '@vben/common-ui';

import { Button, message, Space } from 'ant-design-vue';

import { useDelete, useTable } from '#/hooks';

import { customerOptions } from '../inbound/schema';
import {
  AuthCode,
  parseAttachments,
  paymentDeleteApi,
  paymentListApi,
} from './api';
import AttachmentModal from './attachmentModal.vue';
import { TableColumn } from './columns';
import StoreModal from './storeModal.vue';

const [Grid, gridApi] = useTable({
  colums: TableColumn,
  api: paymentListApi,
  searhcSchema: [
    {
      component: 'Input',
      fieldName: 'keyword',
      label: '关键词',
      componentProps: {
        allowClear: true,
        placeholder: '回款编号 / 客户 / 备注',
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
      fieldName: 'paid_at',
      label: '回款日期',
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

const [AttachmentModalComp, attachmentModalApi] = useVbenModal({
  connectedComponent: AttachmentModal,
});

const handleCreate = () => {
  storeModalApi.open();
};

const openAttachments = (row: any) => {
  const attachments = parseAttachments(row.attachments);
  if (attachments.length === 0) {
    message.info('该回款未上传凭证');
    return;
  }
  attachmentModalApi.setData({
    payment_no: row.payment_no,
    customer_name: row.customer_name,
    amount: row.amount,
    paid_at: row.paid_at,
    attachments,
  });
  attachmentModalApi.open();
};

const { destory } = useDelete({
  api: paymentDeleteApi,
  key: '回款记录',
  desc: '删除后将同步刷新该客户对账单的本期收款与累计欠款，是否确认删除？',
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
          登记回款
        </Button>
      </template>

      <template #payment_no="{ row }">
        <span class="font-medium">{{ row.payment_no }}</span>
      </template>

      <template #amount="{ row }">
        <span class="font-semibold text-green-600">
          {{ Number(row.amount) }}
        </span>
      </template>

      <template #statement_no="{ row }">
        <span>{{ row.statement_no || '—' }}</span>
      </template>

      <template #attachments="{ row }">
        <span
          v-if="parseAttachments(row.attachments).length > 0"
          class="cursor-pointer text-[#1677ff]"
          @click="openAttachments(row)"
        >
          {{ parseAttachments(row.attachments).length }} 张
        </span>
        <span v-else class="text-[#bfbfbf]">—</span>
      </template>

      <template #action="{ row }">
        <Space :size="15">
          <div
            v-access:code="AuthCode.List"
            class="cursor-pointer text-[#1677ff]"
            @click="openAttachments(row)"
          >
            凭证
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
    <AttachmentModalComp />
  </Page>
</template>
