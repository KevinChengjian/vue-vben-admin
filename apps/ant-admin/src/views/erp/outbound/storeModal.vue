<script lang="ts" setup>
import type { OutboundStockItem } from './api';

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
import { productOptions } from '../inbound/schema';
import {
  outboundCreateApi,
  outboundDetailApi,
  outboundStockApi,
  outboundUpdateApi,
} from './api';
import { OutboundFormStoreSchema } from './schema';

interface ItemRow {
  product_id?: number | string;
  qty?: number;
  remark?: string;
  unit_price?: number;
}

const emit = defineEmits(['reload']);
const userStore = useUserStore();
const selectedWarehouseId = ref(0);

const [StoreForm, StoreFormApi] = useVbenForm({
  schema: OutboundFormStoreSchema,
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2 mr-[25px]',
  commonConfig: {
    labelWidth: 90,
  },
  handleValuesChange: (values) => {
    selectedWarehouseId.value = Number(values.warehouse_id) || 0;
  },
});

const products = ref<any[]>([]);
const items = ref<ItemRow[]>([]);
const productBaseOptions = ref<any[]>([]);
const stockRows = ref<OutboundStockItem[]>([]);
const stockLoaded = ref(false);
const editingId = ref<number>(0);

const productMap = computed(() => {
  const map: Record<string, any> = {};
  products.value.forEach((p) => {
    map[String(p.id)] = p;
  });
  return map;
});

const stockByProductWarehouse = computed(() => {
  const map: Record<string, number> = {};
  stockRows.value.forEach((row) => {
    map[`${Number(row.product_id)}:${Number(row.warehouse_id)}`] =
      Number(row.available_qty) || 0;
  });
  return map;
});

const getAvailableStock = (productId: any): number | undefined => {
  if (
    !stockLoaded.value ||
    productId === undefined ||
    productId === null ||
    productId === ''
  ) {
    return undefined;
  }
  const normalizedProductId = Number(productId);
  if (selectedWarehouseId.value > 0) {
    return (
      stockByProductWarehouse.value[
        `${normalizedProductId}:${selectedWarehouseId.value}`
      ] ?? 0
    );
  }
  const prefix = `${normalizedProductId}:`;
  let total = 0;
  for (const [key, available] of Object.entries(
    stockByProductWarehouse.value,
  )) {
    if (key.startsWith(prefix)) {
      total += available;
    }
  }
  return Number(total.toFixed(2));
};

const getAvailableStockText = (productId: any) => {
  if (!stockLoaded.value) {
    return '加载中...';
  }
  const available = getAvailableStock(productId);
  return available === undefined ? '—' : available;
};

const productSelectOptions = computed(() =>
  productBaseOptions.value.map((option) => {
    const available = getAvailableStock(option.value);
    const outOfStock =
      stockLoaded.value && available !== undefined && available <= 0;
    return {
      ...option,
      disabled: outOfStock,
      label: outOfStock ? `${option.label}（无库存）` : option.label,
    };
  }),
);

const itemAmount = (item: ItemRow) =>
  Number(((Number(item.qty) || 0) * (Number(item.unit_price) || 0)).toFixed(2));

const totalQty = computed(() =>
  items.value.reduce((sum, item) => sum + (Number(item.qty) || 0), 0),
);
const totalAmount = computed(() =>
  items.value.reduce((sum, item) => sum + itemAmount(item), 0),
);

const addItem = () => {
  items.value.push({
    product_id: undefined,
    qty: undefined,
    unit_price: 0,
    remark: '',
  });
};

const removeItem = (index: number) => {
  items.value.splice(index, 1);
};

const getUnit = (productId: any) =>
  productMap.value[String(productId)]?.unit || '';

const getProductName = (productId: any) =>
  productMap.value[String(productId)]?.name || '';

const [Modal, ModalApi] = useVbenModal({
  closeOnClickModal: false,
  onOpenChange: async (isOpen: boolean) => {
    StoreFormApi.resetForm();
    if (!isOpen) return;

    const data = ModalApi.getData();
    ModalApi.setData({});

    editingId.value = data.isEdit ? Number(data.record?.id || 0) : 0;
    selectedWarehouseId.value = 0;
    stockRows.value = [];
    stockLoaded.value = false;
    if (products.value.length === 0) {
      products.value = await productAllApi();
    }
    productBaseOptions.value = await productOptions();

    if (editingId.value) {
      const detail = await outboundDetailApi({ id: editingId.value });
      await StoreFormApi.setValues({
        id: detail.id,
        outbound_no: detail.outbound_no,
        outbound_date: detail.outbound_date,
        customer_id: detail.customer_id
          ? Number(detail.customer_id)
          : undefined,
        warehouse_id: detail.warehouse_id
          ? Number(detail.warehouse_id)
          : undefined,
        maker: detail.maker,
        reviewer: detail.reviewer,
        shipper: detail.shipper,
        remark: detail.remark,
      });
      selectedWarehouseId.value = detail.warehouse_id
        ? Number(detail.warehouse_id)
        : 0;
      items.value = (detail.items || []).map((item: any) => ({
        product_id: Number(item.product_id),
        qty: Number(item.qty),
        unit_price: Number(item.unit_price),
        remark: item.remark || '',
      }));
    } else {
      await StoreFormApi.setValues({
        outbound_date: dayjs().format('YYYY-MM-DD'),
        maker:
          userStore.userInfo?.nickname || userStore.userInfo?.username || '',
      });
      items.value = [
        { product_id: undefined, qty: undefined, unit_price: 0, remark: '' },
      ];
    }

    try {
      stockRows.value = await outboundStockApi(
        editingId.value ? { outbound_id: editingId.value } : {},
      );
      stockLoaded.value = true;
    } catch {
      stockRows.value = [];
      stockLoaded.value = false;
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
        message.warning('请至少添加一条出库明细');
        return;
      }
      for (const item of validItems) {
        if (!item.qty || Number(item.qty) <= 0) {
          message.warning('出库数量必须大于 0');
          return;
        }
        if (Number(item.unit_price) < 0) {
          message.warning('单价不能小于 0');
          return;
        }
      }

      if (stockLoaded.value) {
        const neededByProduct: Record<string, number> = {};
        for (const item of validItems) {
          const productId = String(item.product_id);
          neededByProduct[productId] = Number(
            ((neededByProduct[productId] || 0) + Number(item.qty || 0)).toFixed(
              2,
            ),
          );
        }
        for (const [productId, needed] of Object.entries(neededByProduct)) {
          const available = getAvailableStock(productId) ?? 0;
          if (needed > available + 0.000_001) {
            const product = productMap.value[productId];
            message.warning(
              `产品[${product?.code || productId}]库存不足，可用 ${available}，需要 ${needed}`,
            );
            return;
          }
        }
      }

      const payload: any = {
        outbound_no: values.outbound_no || '',
        outbound_date: values.outbound_date,
        customer_id: Number(values.customer_id),
        warehouse_id: values.warehouse_id ? Number(values.warehouse_id) : 0,
        maker: values.maker || '',
        reviewer: values.reviewer || '',
        shipper: values.shipper || '',
        remark: values.remark || '',
        items: validItems.map((item) => ({
          product_id: Number(item.product_id),
          qty: Number(item.qty),
          unit_price: Number(item.unit_price || 0),
          remark: item.remark || '',
        })),
      };

      if (editingId.value) {
        payload.id = editingId.value;
        await outboundUpdateApi(payload);
      } else {
        await outboundCreateApi(payload);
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
    :title="`${editingId ? '编辑发货单' : '新增发货单'}`"
    class="w-[1040px]"
    content-class="pt-[20px] pb-0"
  >
    <StoreForm />
    <div class="px-[25px] pb-[20px]">
      <div class="mb-[8px] text-[13px] text-gray-500">
        出库按入库日期先进先出（FIFO）自动扣减批次库存；未指定仓库时按全部仓库批次分配，出库数量不能超过可用库存。
      </div>
      <Row :gutter="10" class="mb-[10px] text-center text-[13px] font-medium">
        <Col :span="4" class="text-left">产品编码</Col>
        <Col :span="5" class="text-left">产品名称</Col>
        <Col :span="4" class="text-left">出库数量</Col>
        <Col :span="4" class="text-left">单价(元)</Col>
        <Col :span="3" class="text-right">金额(元)</Col>
        <Col :span="2">单位</Col>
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
        <Col :span="5">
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
            :max="getAvailableStock(item.product_id)"
            :precision="2"
            placeholder="数量"
          />
          <div class="mt-[2px] text-[12px] leading-[16px] text-gray-500">
            可用库存：{{ getAvailableStockText(item.product_id) }}
          </div>
        </Col>
        <Col :span="4">
          <InputNumber
            v-model:value="item.unit_price"
            class="w-full"
            :min="0"
            :precision="2"
            placeholder="单价"
          />
        </Col>
        <Col :span="3">
          <Input
            :value="itemAmount(item)"
            class="w-full text-right"
            placeholder="金额"
            readonly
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
          ｜ 合计金额：<span class="font-medium text-gray-800">{{
            totalAmount
          }}</span>
        </span>
      </div>
    </div>
  </Modal>
</template>
