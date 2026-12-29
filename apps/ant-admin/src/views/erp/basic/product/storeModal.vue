<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';

import { productCreateApi, productUpdateApi } from './api';
import { ProductFormStoreSchema } from './schema';

const emit = defineEmits(['reload']);

const [StoreForm, StoreFormApi] = useVbenForm({
  schema: ProductFormStoreSchema,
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
        is_warning: `${record.is_warning ?? '2'}`,
        status: `${record.status ?? '1'}`,
      });
    } else {
      await StoreFormApi.setValues({
        is_warning: '2',
        sorting: 0,
        status: '1',
        unit: '箱',
      });
    }
  },
  onConfirm: async () => {
    try {
      await StoreFormApi.validate();
      const values = await StoreFormApi.getValues();
      await (values?.id ? productUpdateApi(values) : productCreateApi(values));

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
    :title="`${isUpdate ? '编辑产品' : '新增产品'}`"
    class="w-[780px]"
    content-class="pt-[20px] pb-0"
  >
    <StoreForm />
  </Modal>
</template>
