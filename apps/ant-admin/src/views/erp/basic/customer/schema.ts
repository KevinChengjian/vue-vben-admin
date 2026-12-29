import type { VbenFormSchema } from '@vben/common-ui';

import { Dict } from '#/api';

export const CustomerFormStoreSchema: VbenFormSchema[] = [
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
    fieldName: 'name',
    label: '客户名称',
    rules: 'required',
    componentProps: {
      placeholder: '请输入客户名称',
    },
  },
  {
    component: 'Input',
    fieldName: 'contact',
    label: '联系人',
    componentProps: {
      placeholder: '请输入联系人',
    },
  },
  {
    component: 'Input',
    fieldName: 'phone',
    label: '联系电话',
    componentProps: {
      placeholder: '请输入联系电话',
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
    component: 'Input',
    fieldName: 'address',
    label: '地址',
    formItemClass: 'col-span-2',
    componentProps: {
      placeholder: '请输入客户地址',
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
