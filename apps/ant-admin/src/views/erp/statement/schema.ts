import type { VbenFormSchema } from '@vben/common-ui';

import { customerOptions } from '../inbound/schema';

const warehouseOptions = async () => {
  const { warehouseAllApi } = await import('../basic/warehouse/api');
  return (await warehouseAllApi()).map((item: any) => ({
    label: item.name,
    value: item.id,
  }));
};

export const StatementFormStoreSchema: VbenFormSchema[] = [
  {
    component: 'ApiSelect',
    fieldName: 'customer_id',
    label: '客户',
    rules: 'required',
    componentProps: {
      class: 'w-full',
      placeholder: '请选择客户',
      api: customerOptions,
    },
  },
  {
    component: 'ApiSelect',
    fieldName: 'warehouse_id',
    label: '仓库',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      placeholder: '全部仓库（不限制）',
      api: warehouseOptions,
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'period_start',
    label: '期间开始',
    rules: 'required',
    componentProps: {
      class: 'w-full',
      valueFormat: 'YYYY-MM-DD',
      placeholder: '请选择开始日期',
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'period_end',
    label: '期间结束',
    rules: 'required',
    componentProps: {
      class: 'w-full',
      valueFormat: 'YYYY-MM-DD',
      placeholder: '请选择结束日期',
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'made_date',
    label: '制表日期',
    rules: 'required',
    componentProps: {
      class: 'w-full',
      valueFormat: 'YYYY-MM-DD',
      placeholder: '请选择制表日期',
    },
  },
  {
    component: 'Input',
    fieldName: 'maker',
    label: '制表人',
    componentProps: {
      placeholder: '请输入制表人',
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
