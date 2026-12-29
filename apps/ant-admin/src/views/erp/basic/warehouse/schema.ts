import type { VbenFormSchema } from '@vben/common-ui';

import { Dict } from '#/api';

export const WarehouseFormStoreSchema: VbenFormSchema[] = [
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
    label: '仓库名称',
    rules: 'required',
    componentProps: {
      placeholder: '请输入仓库名称，如 成品库',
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
    component: 'Input',
    fieldName: 'remark',
    label: '备注',
    componentProps: {
      placeholder: '请输入备注',
    },
  },
];
