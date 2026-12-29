<script lang="ts" setup>
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Descriptions, DescriptionsItem, Table } from 'ant-design-vue';

import { outboundDetailApi } from './api';

const detail = ref<any>({});
const items = ref<any[]>([]);
const allocations = ref<any[]>([]);

const itemColumns: any = [
  { title: '产品编码', dataIndex: 'product_code', align: 'left' },
  { title: '产品名称', dataIndex: 'product_name', align: 'left' },
  { title: '单位', dataIndex: 'product_unit', align: 'center', width: 70 },
  { title: '出库数量', dataIndex: 'qty', align: 'right', width: 100 },
  { title: '单价(元)', dataIndex: 'unit_price', align: 'right', width: 100 },
  { title: '金额(元)', dataIndex: 'amount', align: 'right', width: 110 },
  { title: '批次占用说明', dataIndex: 'remark', align: 'left' },
];

const productNameMap = computed(() => {
  const map: Record<string, string> = {};
  items.value.forEach((item) => {
    map[String(item.product_id)] =
      `${item.product_code} ${item.product_name || ''}`;
  });
  return map;
});

const allocationColumns: any = [
  { title: '入库批次编号', dataIndex: 'batch_no', align: 'left' },
  {
    title: '产品',
    dataIndex: 'product_id',
    align: 'left',
    customRender: ({ text }: any) => productNameMap.value[String(text)] || '—',
  },
  { title: '出库数量', dataIndex: 'qty', align: 'right', width: 120 },
];

const [Modal, ModalApi] = useVbenModal({
  footer: false,
  onOpenChange: async (isOpen: boolean) => {
    if (!isOpen) return;
    const data = ModalApi.getData();
    ModalApi.setData({});
    try {
      detail.value = await outboundDetailApi({ id: data.id });
      items.value = detail.value.items || [];
      allocations.value = detail.value.allocations || [];
    } catch {
      detail.value = {};
      items.value = [];
      allocations.value = [];
    }
  },
});
</script>

<template>
  <Modal
    title="出库单详情"
    class="w-[920px]"
    content-class="pt-[16px] pb-[20px]"
  >
    <Descriptions :column="3" bordered size="small" class="mb-[16px]">
      <DescriptionsItem label="出库单号">
        {{ detail.outbound_no }}
      </DescriptionsItem>
      <DescriptionsItem label="发货日期">
        {{ detail.outbound_date }}
      </DescriptionsItem>
      <DescriptionsItem label="客户">
        {{ detail.customer_name || '—' }}
      </DescriptionsItem>
      <DescriptionsItem label="仓库">
        {{ detail.warehouse_name || '全部仓库' }}
      </DescriptionsItem>
      <DescriptionsItem label="合计数量">
        {{ detail.total_qty }}
      </DescriptionsItem>
      <DescriptionsItem label="合计金额(元)">
        {{ detail.total_amount }}
      </DescriptionsItem>
      <DescriptionsItem label="制单人">
        {{ detail.maker || '—' }}
      </DescriptionsItem>
      <DescriptionsItem label="审核人">
        {{ detail.reviewer || '—' }}
      </DescriptionsItem>
      <DescriptionsItem label="发货人">
        {{ detail.shipper || '—' }}
      </DescriptionsItem>
      <DescriptionsItem label="备注" :span="3">
        {{ detail.remark || '—' }}
      </DescriptionsItem>
    </Descriptions>

    <div class="mb-[8px] font-medium">出库明细</div>
    <Table
      class="mb-[16px]"
      :columns="itemColumns"
      :data-source="items"
      :pagination="false"
      :row-key="(record: any) => record.id"
      size="small"
      bordered
    />

    <template v-if="allocations.length > 0">
      <div class="mb-[8px] font-medium">批次分配明细（FIFO）</div>
      <Table
        :columns="allocationColumns"
        :data-source="allocations"
        :pagination="false"
        :row-key="(record: any) => record.id"
        size="small"
        bordered
      />
    </template>
  </Modal>
</template>
