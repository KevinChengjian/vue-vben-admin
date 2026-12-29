import type { VbenFormSchema } from '@vben/common-ui';

import { Dict } from '#/api';

export const ProductFormStoreSchema: VbenFormSchema[] = [
  {
    component: 'Input',
    fieldName: 'id',
    label: 'Id',
    dependencies: {
      triggerFields: ['id'],
      show: () => {
        return false;
      },
    },
  },
  {
    component: 'Input',
    fieldName: 'code',
    label: '产品编码',
    rules: 'required',
    componentProps: {
      placeholder: '请输入产品编码',
    },
  },
  {
    component: 'Input',
    fieldName: 'name',
    label: '产品名称',
    componentProps: {
      placeholder: '请输入产品名称，如 秀珍菇8包*4斤',
    },
  },
  {
    component: 'Input',
    fieldName: 'unit',
    label: '单位',
    defaultValue: '箱',
    rules: 'required',
    componentProps: {
      placeholder: '请输入单位',
    },
  },
  {
    component: 'RadioGroup',
    fieldName: 'is_warning',
    label: '重点产品',
    defaultValue: '2',
    componentProps: {
      options: [
        { label: '重点', value: '1' },
        { label: '普通', value: '2' },
      ],
    },
  },
  {
    component: 'DictRadio',
    fieldName: 'status',
    label: '状态',
    defaultValue: '1',
    rules: 'required',
    componentProps: {
      class: 'w-full',
      code: Dict.KeyEnum.STATUS,
    },
  },
  {
    component: 'InputNumber',
    fieldName: 'sorting',
    label: '显示顺序',
    defaultValue: 0,
    componentProps: {
      class: 'w-full',
      placeholder: '数字越大越靠前',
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
