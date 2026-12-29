<script lang="ts" setup>
import type { ReconcileDetail, ReconcileTab } from './api';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Descriptions, DescriptionsItem, Table } from 'ant-design-vue';

import { maskPhone } from '#/utils/phone';

import { parseAttachments } from '../payment/api';
import AttachmentModal from '../payment/attachmentModal.vue';
import { reconcileDetailApi } from './api';

const emptyDetail = (): ReconcileDetail => ({
  counts: { out: 0, pay: 0, st: 0 },
  customer: {},
  records: { list: [], total: 0 },
  summary: {
    debt_amount: 0,
    outbound_amount: 0,
    paid_amount: 0,
    repay_rate: 0,
  },
});

const detail = ref<ReconcileDetail>(emptyDetail());
const activeTab = ref<ReconcileTab>('out');
const activeCustomerId = ref(0);
const records = ref<any[]>([]);
const recordsTotal = ref(0);
const recordsLoading = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
let recordsSequence = 0;

const summary = computed(() => detail.value.summary);
const customer = computed(() => detail.value.customer);
const counts = computed(() => detail.value.counts);

const outboundColumns: any = [
  { title: '出库单号', dataIndex: 'outbound_no', align: 'left' },
  {
    title: '发货日期',
    dataIndex: 'outbound_date',
    align: 'center',
    width: 110,
  },
  { title: '仓库', dataIndex: 'warehouse_name', align: 'center', width: 90 },
  { title: '数量', dataIndex: 'total_qty', align: 'right', width: 90 },
  { title: '金额(元)', dataIndex: 'total_amount', align: 'right', width: 110 },
];
const paymentColumns: any = [
  { title: '回款编号', dataIndex: 'payment_no', align: 'left' },
  { title: '回款日期', dataIndex: 'paid_at', align: 'center', width: 110 },
  { title: '回款金额(元)', dataIndex: 'amount', align: 'right', width: 120 },
  { title: '关联对账单', dataIndex: 'statement_no', align: 'left', width: 150 },
  { title: '回款凭证', dataIndex: 'attachments', align: 'center', width: 95 },
  { title: '登记人', dataIndex: 'operator', align: 'center', width: 90 },
  { title: '备注', dataIndex: 'remark', align: 'left' },
];
const statementColumns: any = [
  { title: '对账单编号', dataIndex: 'statement_no', align: 'left' },
  { title: '对账期间', dataIndex: 'period', align: 'center', width: 210 },
  {
    title: '本期发货金额(元)',
    dataIndex: 'total_amount',
    align: 'right',
    width: 130,
  },
  {
    title: '本期收款(元)',
    dataIndex: 'received_amount',
    align: 'right',
    width: 110,
  },
  {
    title: '累计欠款(元)',
    dataIndex: 'total_debt',
    align: 'right',
    width: 110,
  },
];

const activeColumns = computed(() => {
  if (activeTab.value === 'out') return outboundColumns;
  if (activeTab.value === 'pay') return paymentColumns;
  return statementColumns;
});

const tableRows = computed(() =>
  activeTab.value === 'st'
    ? records.value.map((item: any) => ({
        ...item,
        period: `${item.period_start} ~ ${item.period_end}`,
      }))
    : records.value,
);

const pagination = computed(() => ({
  current: currentPage.value,
  pageSize: pageSize.value,
  showQuickJumper: true,
  showSizeChanger: true,
  showTotal: (total: number) => `共 ${total} 条`,
  total: recordsTotal.value,
}));

const [AttachmentModalComp, attachmentModalApi] = useVbenModal({
  connectedComponent: AttachmentModal,
});

const openAttachments = (row: any) => {
  const attachments = parseAttachments(row.attachments);
  if (attachments.length === 0) return;
  attachmentModalApi.setData({
    payment_no: row.payment_no,
    customer_name: detail.value.customer?.name || customer.value.name,
    amount: row.amount,
    paid_at: row.paid_at,
    attachments,
  });
  attachmentModalApi.open();
};

const loadPage = async () => {
  const sequence = ++recordsSequence;
  recordsLoading.value = true;
  try {
    const result = await reconcileDetailApi({
      customer_id: activeCustomerId.value,
      page: currentPage.value,
      pageSize: pageSize.value,
      tab: activeTab.value,
    });
    if (sequence !== recordsSequence) return;
    detail.value = result;
    records.value = result.records.list || [];
    recordsTotal.value = Number(result.records.total) || 0;
  } catch {
    if (sequence !== recordsSequence) return;
    detail.value = emptyDetail();
    records.value = [];
    recordsTotal.value = 0;
  } finally {
    if (sequence === recordsSequence) {
      recordsLoading.value = false;
    }
  }
};

const switchTab = async (tab: ReconcileTab) => {
  if (activeTab.value === tab) return;
  activeTab.value = tab;
  currentPage.value = 1;
  records.value = [];
  recordsTotal.value = 0;
  await loadPage();
};

const handleTableChange = async (pager: any) => {
  const nextPage = Number(pager?.current) || 1;
  const nextPageSize = Number(pager?.pageSize) || 10;
  if (nextPage === currentPage.value && nextPageSize === pageSize.value) return;
  currentPage.value = nextPage;
  pageSize.value = nextPageSize;
  await loadPage();
};

const [Modal, ModalApi] = useVbenModal({
  footer: false,
  onOpenChange: async (isOpen: boolean) => {
    if (!isOpen) return;
    const data = ModalApi.getData();
    ModalApi.setData({});
    activeCustomerId.value = Number(data.customer_id) || 0;
    activeTab.value = 'out';
    currentPage.value = 1;
    pageSize.value = 10;
    records.value = [];
    recordsTotal.value = 0;
    detail.value = emptyDetail();
    await loadPage();
  },
});
</script>

<template>
  <Modal
    title="客户对账详情"
    class="w-[960px]"
    content-class="pt-[16px] pb-[20px]"
  >
    <Descriptions :column="3" size="small" class="mb-[16px]">
      <DescriptionsItem label="客户名称">
        {{ customer.name }}
      </DescriptionsItem>
      <DescriptionsItem label="联系人">
        {{ customer.contact || '—' }}
      </DescriptionsItem>
      <DescriptionsItem label="联系电话">
        {{ maskPhone(customer.phone) || '—' }}
      </DescriptionsItem>
      <DescriptionsItem label="地址" :span="3">
        {{ customer.address || '—' }}
      </DescriptionsItem>
      <DescriptionsItem label="累计发货金额(元)">
        {{ summary.outbound_amount || 0 }}
      </DescriptionsItem>
      <DescriptionsItem label="累计回款(元)">
        {{ summary.paid_amount || 0 }}
      </DescriptionsItem>
      <DescriptionsItem label="当前欠款(元)">
        <span class="font-semibold text-red-600">
          {{ summary.debt_amount || 0 }}
        </span>
      </DescriptionsItem>
    </Descriptions>

    <div class="mb-[12px] flex gap-[8px]">
      <button
        type="button"
        class="cursor-pointer rounded-[4px] border px-[12px] py-[4px] text-[13px]"
        :class="
          activeTab === 'out'
            ? 'border-primary bg-primary text-white'
            : 'border-border bg-card'
        "
        @click="switchTab('out')"
      >
        发货记录（{{ counts.out }}）
      </button>
      <button
        type="button"
        class="cursor-pointer rounded-[4px] border px-[12px] py-[4px] text-[13px]"
        :class="
          activeTab === 'pay'
            ? 'border-primary bg-primary text-white'
            : 'border-border bg-card'
        "
        @click="switchTab('pay')"
      >
        回款记录（{{ counts.pay }}）
      </button>
      <button
        type="button"
        class="cursor-pointer rounded-[4px] border px-[12px] py-[4px] text-[13px]"
        :class="
          activeTab === 'st'
            ? 'border-primary bg-primary text-white'
            : 'border-border bg-card'
        "
        @click="switchTab('st')"
      >
        对账单（{{ counts.st }}）
      </button>
    </div>

    <Table
      :columns="activeColumns"
      :data-source="tableRows"
      :loading="recordsLoading"
      :pagination="pagination"
      :row-key="(record: any) => record.id"
      size="small"
      bordered
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'attachments'">
          <span
            v-if="parseAttachments(record.attachments).length > 0"
            class="cursor-pointer text-[#1677ff]"
            @click="openAttachments(record)"
          >
            {{ parseAttachments(record.attachments).length }} 张
          </span>
          <span v-else class="text-[#bfbfbf]">—</span>
        </template>
      </template>
    </Table>
  </Modal>
  <AttachmentModalComp />
</template>
