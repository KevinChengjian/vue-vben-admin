<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Descriptions, DescriptionsItem, Table } from 'ant-design-vue';

import { inboundDetailApi } from './api';

const detail = ref<any>({});
const items = ref<any[]>([]);

const itemColumns: any = [
  { title: '产品编码', dataIndex: 'product_code', align: 'left' },
  { title: '产品名称', dataIndex: 'product_name', align: 'left' },
  { title: '单位', dataIndex: 'product_unit', align: 'center', width: 70 },
  { title: '入库数量', dataIndex: 'qty', align: 'right', width: 110 },
  { title: '备注 / 批号', dataIndex: 'remark', align: 'left' },
];

const [Modal, ModalApi] = useVbenModal({
  footer: false,
  onOpenChange: async (isOpen: boolean) => {
    if (!isOpen) return;
    const data = ModalApi.getData();
    ModalApi.setData({});
    try {
      detail.value = await inboundDetailApi({ id: data.id });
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
    title="入库单详情"
    class="w-[880px]"
    content-class="pt-[16px] pb-[20px]"
  >
    <Descriptions :column="3" size="small" class="mb-[16px]">
      <DescriptionsItem label="入库单号">
        {{ detail.inbound_no }}
      </DescriptionsItem>
      <DescriptionsItem label="入库日期">
        {{ detail.inbound_date }}
      </DescriptionsItem>
      <DescriptionsItem label="合计数量">
        {{ detail.total_qty }}
      </DescriptionsItem>
      <DescriptionsItem label="供货单位">
        {{ detail.supplier_name || '—' }}
      </DescriptionsItem>
      <DescriptionsItem label="仓库">
        {{ detail.warehouse_name || '—' }}
      </DescriptionsItem>
      <DescriptionsItem label="制单人">
        {{ detail.maker || '—' }}
      </DescriptionsItem>
      <DescriptionsItem label="审核人">
        {{ detail.reviewer || '—' }}
      </DescriptionsItem>
      <DescriptionsItem label="保管员">
        {{ detail.keeper || '—' }}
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
    />
  </Modal>
</template>
