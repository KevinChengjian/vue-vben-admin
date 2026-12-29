<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Alert, message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';

import { productOptions } from '../inbound/schema';
import { batchUpdateApi } from './api';

const emit = defineEmits(['reload']);

const current = ref<any>({});
const currentRemain = ref<number>(0);
const editingId = ref<number>(0);

const [StoreForm, StoreFormApi] = useVbenForm({
  schema: [
    {
      component: 'Input',
      fieldName: 'id',
      label: 'Id',
      dependencies: {
        triggerFields: ['id'],
        show: () => false,
      },
    },
    {
      component: 'InputNumber',
      fieldName: 'inbound_qty',
      label: '入库数量',
      rules: 'required',
      componentProps: {
        class: 'w-full',
        min: 0,
        precision: 2,
        placeholder: '累计入库数量',
      },
    },
    {
      component: 'InputNumber',
      fieldName: 'loss_qty',
      label: '损耗数量',
      defaultValue: 0,
      componentProps: {
        class: 'w-full',
        min: 0,
        precision: 2,
        placeholder: '累计损耗数量',
      },
    },
    {
      component: 'InputNumber',
      fieldName: 'transfer_out_qty',
      label: '调库转出',
      defaultValue: 0,
      componentProps: {
        class: 'w-full',
        min: 0,
        precision: 2,
        placeholder: '调库转出累计数量',
      },
    },
    {
      component: 'ApiSelect',
      fieldName: 'target_product_id',
      label: '调库目标产品',
      componentProps: {
        allowClear: true,
        class: 'w-full',
        placeholder: '调库转出时必选',
        api: productOptions,
      },
    },
    {
      component: 'Input',
      fieldName: 'recorder',
      label: '记录人员',
      componentProps: {
        placeholder: '请输入记录人员',
      },
    },
    {
      component: 'Input',
      fieldName: 'remark',
      label: '备注',
      componentProps: {
        placeholder: '请输入备注',
      },
    },
    {
      component: 'Input',
      fieldName: 'operator',
      label: '操作人',
      componentProps: {
        placeholder: '请输入操作人',
      },
    },
  ],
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
    current.value = data.record || {};
    editingId.value = Number(current.value.id || 0);
    currentRemain.value = Number(current.value.remain_qty || 0);

    await StoreFormApi.setValues({
      id: editingId.value,
      inbound_qty: Number(current.value.inbound_qty || 0),
      loss_qty: Number(current.value.loss_qty || 0),
      transfer_out_qty: Number(current.value.transfer_out_qty || 0),
      target_product_id: undefined,
      recorder: current.value.recorder || '',
      remark: current.value.remark || '',
      operator: '',
    });
  },
  onConfirm: async () => {
    try {
      await StoreFormApi.validate();
      const values = await StoreFormApi.getValues();
      const transferOut = Number(values.transfer_out_qty || 0);
      const targetId = values.target_product_id
        ? Number(values.target_product_id)
        : 0;

      if (transferOut > 0 && !targetId) {
        message.warning('调库转出时请选择调库目标产品');
        return;
      }
      if (transferOut > 0 && Number(current.value.product_id) === targetId) {
        message.warning('调库目标产品不能是当前产品');
        return;
      }

      await batchUpdateApi({
        id: editingId.value,
        inbound_qty: Number(values.inbound_qty || 0),
        loss_qty: Number(values.loss_qty || 0),
        transfer_out_qty: transferOut,
        target_product_id: targetId,
        recorder: values.recorder || '',
        remark: values.remark || '',
        operator: values.operator || '',
      });

      ModalApi.close();
      ModalApi.setData({});
      message.success('操作成功');
      emit('reload');
    } catch {}
  },
});
</script>

<template>
  <Modal title="编辑库存记录" class="w-[760px]" content-class="pt-[16px] pb-0">
    <div class="px-[25px]">
      <Alert
        class="mb-[16px]"
        type="info"
        show-icon
        :message="`批次 ${current.batch_no || ''} ｜ 产品 ${current.product_code || ''} ${current.product_name || ''} ｜ 当前剩余 ${currentRemain}`"
        description="剩余数量 = 入库数量 + 调库转入 - 调库转出 - 出库数量 - 损耗数量，且不能小于 0；调库转出会自动转入同批次编号下的目标产品批次。"
      />
    </div>
    <StoreForm />
  </Modal>
</template>
