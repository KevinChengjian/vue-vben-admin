<script lang="ts" setup>
import { useVbenModal } from '@vben/common-ui';
import { useUserStore } from '@vben/stores';

import { message } from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenForm } from '#/adapter/form';

import { paymentCreateApi } from './api';
import { PaymentFormStoreSchema } from './schema';

const emit = defineEmits(['reload']);
const userStore = useUserStore();

const [StoreForm, StoreFormApi] = useVbenForm({
  schema: PaymentFormStoreSchema,
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2 mr-[25px]',
  commonConfig: {
    labelWidth: 100,
  },
});

const [Modal, ModalApi] = useVbenModal({
  closeOnClickModal: false,
  onOpenChange: async (isOpen: boolean) => {
    StoreFormApi.resetForm();
    if (!isOpen) return;
    const data = ModalApi.getData();
    ModalApi.setData({});
    await StoreFormApi.setValues({
      customer_id: data.customer_id,
      amount: undefined,
      paid_at: dayjs().format('YYYY-MM-DD'),
      statement_id: data.statement_id,
      operator:
        userStore.userInfo?.nickname || userStore.userInfo?.username || '',
      attachments: [],
      remark: '',
    });
  },
  onConfirm: async () => {
    try {
      await StoreFormApi.validate();
      const values = await StoreFormApi.getValues();
      if (!values.amount || Number(values.amount) <= 0) {
        message.warning('回款金额必须大于 0');
        return;
      }
      await paymentCreateApi({
        customer_id: Number(values.customer_id),
        statement_id: values.statement_id ? Number(values.statement_id) : 0,
        amount: Number(values.amount),
        paid_at: values.paid_at,
        operator: values.operator || '',
        remark: values.remark || '',
        attachments: Array.isArray(values.attachments)
          ? values.attachments
          : [],
      });

      ModalApi.close();
      ModalApi.setData({});
      StoreFormApi.resetForm();
      message.success('回款登记成功');
      emit('reload');
    } catch {}
  },
});
</script>

<template>
  <Modal title="登记回款" class="w-[760px]" content-class="pt-[20px] pb-0">
    <div class="px-[25px]">
      <div
        class="mb-[14px] rounded-[4px] bg-[#f6ffed] px-[12px] py-[8px] text-[13px] text-[#389e0d]"
      >
        登记回款后将自动刷新该客户的对账单本期收款与累计欠款金额。
      </div>
    </div>
    <StoreForm />
  </Modal>
</template>
