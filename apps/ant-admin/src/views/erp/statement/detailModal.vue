<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Descriptions, DescriptionsItem, Table } from 'ant-design-vue';

import { statementDetailApi } from './api';

const detail = ref<any>({});
const items = ref<any[]>([]);

const itemColumns: any = [
  {
    title: '发货日期',
    dataIndex: 'outbound_date',
    align: 'center',
    width: 105,
  },
  { title: '出库单号', dataIndex: 'outbound_no', align: 'left', width: 150 },
  { title: '产品编码', dataIndex: 'product_code', align: 'left' },
  { title: '产品名称', dataIndex: 'product_name', align: 'left' },
  { title: '单位', dataIndex: 'unit', align: 'center', width: 65 },
  { title: '数量', dataIndex: 'qty', align: 'right', width: 85 },
  { title: '单价(元)', dataIndex: 'unit_price', align: 'right', width: 95 },
  { title: '金额(元)', dataIndex: 'amount', align: 'right', width: 105 },
  { title: '备注', dataIndex: 'remark', align: 'left' },
];

const [Modal, ModalApi] = useVbenModal({
  footer: false,
  onOpenChange: async (isOpen: boolean) => {
    if (!isOpen) return;
    const data = ModalApi.getData();
    ModalApi.setData({});
    try {
      detail.value = await statementDetailApi({ id: data.id });
      items.value = detail.value.items || [];
    } catch {
      detail.value = {};
      items.value = [];
    }
  },
});
</script>

<template>
  <Modal
    title="成品出库对账单详情"
    class="w-[1000px]"
    content-class="pt-[16px] pb-[20px]"
  >
    <Descriptions :column="3" size="small" class="mb-[16px]">
      <DescriptionsItem label="对账单编号">
        {{ detail.statement_no }}
      </DescriptionsItem>
      <DescriptionsItem label="客户">
        {{ detail.customer_name }}
      </DescriptionsItem>
      <DescriptionsItem label="对账期间">
        {{ detail.period_start }} ~ {{ detail.period_end }}
      </DescriptionsItem>
      <DescriptionsItem label="制表日期">
        {{ detail.made_date }}
      </DescriptionsItem>
      <DescriptionsItem label="制表人">
        {{ detail.maker || '—' }}
      </DescriptionsItem>
      <DescriptionsItem label="仓库">
        {{ detail.warehouse_name || '全部仓库' }}
      </DescriptionsItem>
      <DescriptionsItem label="前期欠款余额(元)">
        {{ detail.prev_debt }}
      </DescriptionsItem>
      <DescriptionsItem label="本期合计数量">
        {{ detail.total_qty }}
      </DescriptionsItem>
      <DescriptionsItem label="本期合计金额(元)">
        {{ detail.total_amount }}
      </DescriptionsItem>
      <DescriptionsItem label="本期收款金额(元)">
        {{ detail.received_amount }}
      </DescriptionsItem>
      <DescriptionsItem label="累计欠款金额(元)">
        <span class="font-semibold text-red-600">{{ detail.total_debt }}</span>
      </DescriptionsItem>
      <DescriptionsItem label="备注">
        {{ detail.remark || '—' }}
      </DescriptionsItem>
    </Descriptions>
    <Table
      :columns="itemColumns"
      :data-source="items"
      :pagination="false"
      :row-key="(record: any) => record.id"
      size="small"
      bordered
      :scroll="{ y: 360 }"
    />
  </Modal>
</template>
