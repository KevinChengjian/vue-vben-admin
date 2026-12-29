import type { VbenFormSchema } from '@vben/common-ui';

import { userAllApi } from '../../system/user/api';
import { customerAllApi } from '../basic/customer/api';
import { productAllApi } from '../basic/product/api';
import { supplierAllApi } from '../basic/supplier/api';
import { warehouseAllApi } from '../basic/warehouse/api';

const supplierOptions = async () =>
  (await supplierAllApi()).map((item: any) => ({
    label: item.name,
    value: item.id,
  }));

const warehouseOptions = async () =>
  (await warehouseAllApi()).map((item: any) => ({
    label: item.name,
    value: item.id,
  }));

export const productOptions = async () => {
  const list = await productAllApi();
  return list.map((item: any) => ({
    label: `${item.code}（${item.name}）`,
    value: item.id,
    code: item.code,
  }));
};

export const customerOptions = async () =>
  (await customerAllApi()).map((item: any) => ({
    label: item.name,
    value: item.id,
  }));

export const userOptions = async () =>
  (await userAllApi()).map((item) => {
    const name = item.nickname || item.username;
    return { label: name, value: name };
  });

export const InboundFormStoreSchema: VbenFormSchema[] = [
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
    component: 'Input',
    fieldName: 'inbound_no',
    label: '入库单号',
    dependencies: {
      triggerFields: ['id'],
      show: (values) => Boolean(values.id),
    },
    componentProps: {
      placeholder: '留空自动生成',
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'inbound_date',
    label: '入库日期',
    rules: 'required',
    componentProps: {
      class: 'w-full',
      valueFormat: 'YYYY-MM-DD',
      placeholder: '请选择入库日期',
    },
  },
  {
    component: 'ApiSelect',
    fieldName: 'supplier_id',
    label: '供货单位',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      placeholder: '请选择供货单位',
      api: supplierOptions,
    },
  },
  {
    component: 'ApiSelect',
    fieldName: 'warehouse_id',
    label: '仓库',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      placeholder: '请选择仓库',
      api: warehouseOptions,
    },
  },
  {
    component: 'ApiSelect',
    fieldName: 'maker',
    label: '制单人',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      placeholder: '请选择制单人',
      showSearch: true,
      optionFilterProp: 'label',
      api: userOptions,
    },
  },
  {
    component: 'ApiSelect',
    fieldName: 'reviewer',
    label: '审核人',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      placeholder: '请选择审核人',
      showSearch: true,
      optionFilterProp: 'label',
      api: userOptions,
    },
  },
  {
    component: 'ApiSelect',
    fieldName: 'keeper',
    label: '保管员',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      placeholder: '请选择保管员',
      showSearch: true,
      optionFilterProp: 'label',
      api: userOptions,
    },
  },
  {
    component: 'Textarea',
    fieldName: 'remark',
    label: '备注',
    formItemClass: 'col-span-2',
    componentProps: {
      placeholder: '请输入备注',
    },
  },
];
