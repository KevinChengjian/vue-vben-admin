<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenForm } from '#/adapter/form';

import { statementCreateApi } from './api';
import { StatementFormStoreSchema } from './schema';

const emit = defineEmits(['reload']);

const [StoreForm, StoreFormApi] = useVbenForm({
  schema: StatementFormStoreSchema,
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2 mr-[25px]',
  commonConfig: {
    labelWidth: 90,
  },
});

const [Modal, ModalApi] = useVbenModal({
  closeOnClickModal: false,
  onOpenChange: async (isOpen: boolean) => {
    StoreFormApi.resetForm();
    if (!isOpen) return;
    const data = ModalApi.getData();
    ModalApi.setData({});
    const now = dayjs();
    await StoreFormApi.setValues({
      customer_id: data.customer_id,
      period_start: now.startOf('month').format('YYYY-MM-DD'),
      period_end: now.format('YYYY-MM-DD'),
      made_date: now.format('YYYY-MM-DD'),
      warehouse_id: undefined,
      maker: '',
      remark: '',
    });
  },
  onConfirm: async () => {
    try {
      await StoreFormApi.validate();
      const values = await StoreFormApi.getValues();

      if (values.period_start > values.period_end) {
        message.warning('对账期间开始日期不能晚于结束日期');
        return;
      }

      await statementCreateApi({
        customer_id: Number(values.customer_id),
        warehouse_id: values.warehouse_id ? Number(values.warehouse_id) : 0,
        period_start: values.period_start,
        period_end: values.period_end,
        made_date: values.made_date,
        maker: values.maker || '',
        remark: values.remark || '',
      });

      ModalApi.close();
      ModalApi.setData({});
      StoreFormApi.resetForm();
      message.success('对账单生成成功');
      emit('reload');
    } catch {}
  },
});
</script>

<template>
  <Modal title="生成对账单" class="w-[760px]" content-class="pt-[20px] pb-0">
    <div class="px-[25px]">
      <div
        class="mb-[14px] rounded-[4px] bg-[#e6f4ff] px-[12px] py-[8px] text-[13px] text-[#0958d9]"
      >
        对账单按客户与对账期间汇总发货明细快照：前期欠款 = 期初前累计发货 -
        期初前累计回款；累计欠款 = 前期欠款 + 本期发货 - 本期收款。
      </div>
    </div>
    <StoreForm />
  </Modal>
</template>
