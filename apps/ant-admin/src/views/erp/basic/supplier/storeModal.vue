<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';

import { supplierCreateApi, supplierUpdateApi } from './api';
import { SupplierFormStoreSchema } from './schema';

const emit = defineEmits(['reload']);

const [StoreForm, StoreFormApi] = useVbenForm({
  schema: SupplierFormStoreSchema,
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2 mr-[25px]',
  commonConfig: {
    labelWidth: 90,
  },
});

const isUpdate = ref<boolean>(false);
const [Modal, ModalApi] = useVbenModal({
  closeOnClickModal: false,
  onOpenChange: async (isOpen: boolean) => {
    StoreFormApi.resetForm();
    if (!isOpen) return;

    const data = ModalApi.getData();
    ModalApi.setData({});

    isUpdate.value = !!data.isEdit;
    if (isUpdate.value) {
      const record = data.record || {};
      await StoreFormApi.setValues({
        ...record,
        status: `${record.status ?? '1'}`,
      });
    } else {
      await StoreFormApi.setValues({
        status: '1',
      });
    }
  },
  onConfirm: async () => {
    try {
      await StoreFormApi.validate();
      const values = await StoreFormApi.getValues();
      await (values?.id
        ? supplierUpdateApi(values)
        : supplierCreateApi(values));

      ModalApi.close();
      ModalApi.setData({});
      StoreFormApi.resetForm();
      message.success('操作成功');
      emit('reload');
    } catch {}
  },
});
</script>
<template>
  <Modal
    :title="`${isUpdate ? '编辑供货单位' : '新增供货单位'}`"
    class="w-[720px]"
    content-class="pt-[20px] pb-0"
  >
    <StoreForm />
  </Modal>
</template>
