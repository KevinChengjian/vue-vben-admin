<script lang="ts" setup>
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { useUserStore } from '@vben/stores';

import {
  Button,
  Col,
  Input,
  InputNumber,
  message,
  Row,
  Select,
} from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenForm } from '#/adapter/form';

import { productAllApi } from '../basic/product/api';
import { inboundCreateApi, inboundDetailApi, inboundUpdateApi } from './api';
import { InboundFormStoreSchema, productOptions } from './schema';

interface ItemRow {
  product_id?: number | string;
  qty?: number;
  remark: string;
}

const emit = defineEmits(['reload']);
const userStore = useUserStore();

const [StoreForm, StoreFormApi] = useVbenForm({
  schema: InboundFormStoreSchema,
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2 mr-[25px]',
  commonConfig: {
    labelWidth: 90,
  },
});

const products = ref<any[]>([]);
const items = ref<ItemRow[]>([]);
const productSelectOptions = ref<any[]>([]);
const editingId = ref<number>(0);

const productMap = computed(() => {
  const map: Record<string, any> = {};
  products.value.forEach((p) => {
    map[String(p.id)] = p;
  });
  return map;
});

const totalQty = computed(() =>
  items.value.reduce((sum, item) => sum + Number(item.qty || 0), 0),
);

const addItem = () => {
  items.value.push({ product_id: undefined, qty: undefined, remark: '' });
};

const removeItem = (index: number) => {
  items.value.splice(index, 1);
};

const getUnit = (productId: any) => {
  return productMap.value[String(productId)]?.unit || '';
};

const getProductName = (productId: any) => {
  return productMap.value[String(productId)]?.name || '';
};

const [Modal, ModalApi] = useVbenModal({
  closeOnClickModal: false,
  onOpenChange: async (isOpen: boolean) => {
    StoreFormApi.resetForm();
    if (!isOpen) return;

    const data = ModalApi.getData();
    ModalApi.setData({});

    editingId.value = data.isEdit ? Number(data.record?.id || 0) : 0;
    if (products.value.length === 0) {
      products.value = await productAllApi();
    }
    productSelectOptions.value = await productOptions();

    if (editingId.value) {
      const detail = await inboundDetailApi({ id: editingId.value });
      await StoreFormApi.setValues({
        id: detail.id,
        inbound_no: detail.inbound_no,
        inbound_date: detail.inbound_date,
        supplier_id: detail.supplier_id
          ? Number(detail.supplier_id)
          : undefined,
        warehouse_id: detail.warehouse_id
          ? Number(detail.warehouse_id)
          : undefined,
        maker: detail.maker,
        reviewer: detail.reviewer,
        keeper: detail.keeper,
        remark: detail.remark,
      });
      items.value = (detail.items || []).map((item: any) => ({
        product_id: Number(item.product_id),
        qty: Number(item.qty),
        remark: item.remark || '',
      }));
    } else {
      await StoreFormApi.setValues({
        inbound_date: dayjs().format('YYYY-MM-DD'),
        maker:
          userStore.userInfo?.nickname || userStore.userInfo?.username || '',
      });
      items.value = [{ product_id: undefined, qty: undefined, remark: '' }];
    }
  },
  onConfirm: async () => {
    try {
      await StoreFormApi.validate();
      const values = await StoreFormApi.getValues();

      const validItems = items.value.filter(
        (item) =>
          item.product_id !== undefined &&
          item.product_id !== null &&
          item.product_id !== '',
      );
      if (validItems.length === 0) {
        message.warning('请至少添加一条入库明细');
        return;
      }
      for (const item of validItems) {
        if (!item.qty || Number(item.qty) <= 0) {
          message.warning('入库数量必须大于 0');
          return;
        }
      }

      const payload: any = {
        inbound_no: values.inbound_no || '',
        inbound_date: values.inbound_date,
        supplier_id: values.supplier_id ? Number(values.supplier_id) : 0,
        warehouse_id: values.warehouse_id ? Number(values.warehouse_id) : 0,
        maker: values.maker || '',
        reviewer: values.reviewer || '',
        keeper: values.keeper || '',
        remark: values.remark || '',
        items: validItems.map((item) => ({
          product_id: Number(item.product_id),
          qty: Number(item.qty),
          remark: item.remark || '',
        })),
      };

      if (editingId.value) {
        payload.id = editingId.value;
        await inboundUpdateApi(payload);
      } else {
        await inboundCreateApi(payload);
      }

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
    :title="`${editingId ? '编辑入库单' : '新增入库单'}`"
    class="w-[960px]"
    content-class="pt-[20px] pb-0"
  >
    <StoreForm />
    <div class="px-[25px] pb-[20px]">
      <Row :gutter="10" class="mb-[10px] text-center text-[13px] font-medium">
        <Col :span="4" class="text-left">产品编码</Col>
        <Col :span="6" class="text-left">产品名称</Col>
        <Col :span="4" class="text-left">入库数量</Col>
        <Col :span="2">单位</Col>
        <Col :span="6" class="text-left">备注 / 批号</Col>
        <Col :span="2">操作</Col>
      </Row>
      <Row
        v-for="(item, index) in items"
        :key="index"
        :gutter="10"
        class="mb-[10px]"
      >
        <Col :span="4">
          <Select
            v-model:value="item.product_id"
            class="w-full"
            :options="productSelectOptions"
            :show-search="true"
            option-filter-prop="label"
            option-label-prop="code"
            placeholder="请选择产品编码"
          />
        </Col>
        <Col :span="6">
          <Input
            :value="getProductName(item.product_id)"
            class="w-full"
            placeholder="产品名称"
            readonly
          />
        </Col>
        <Col :span="4">
          <InputNumber
            v-model:value="item.qty"
            class="w-full"
            :min="0"
            :precision="2"
            placeholder="数量"
          />
        </Col>
        <Col :span="2">
          <Input
            :value="getUnit(item.product_id)"
            class="w-full text-center"
            placeholder="单位"
            readonly
          />
        </Col>
        <Col :span="6">
          <Input v-model:value="item.remark" placeholder="备注 / 批号" />
        </Col>
        <Col :span="2" class="flex items-center justify-center">
          <Button type="link" danger size="small" @click="removeItem(index)">
            删除
          </Button>
        </Col>
      </Row>
      <div class="flex items-center justify-between pt-[4px]">
        <Button type="dashed" @click="addItem">＋ 添加明细</Button>
        <span class="text-[13px] text-gray-500">
          合计数量：<span class="font-medium text-gray-800">{{
            totalQty
          }}</span>
        </span>
      </div>
    </div>
  </Modal>
</template>
