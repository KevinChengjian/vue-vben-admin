import type { VbenFormSchema } from '@vben/common-ui';

import { customerOptions, userOptions } from '../inbound/schema';

const warehouseOptions = async () => {
  const { warehouseAllApi } = await import('../basic/warehouse/api');
  return (await warehouseAllApi()).map((item: any) => ({
    label: item.name,
    value: item.id,
  }));
};

export const OutboundFormStoreSchema: VbenFormSchema[] = [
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
    fieldName: 'outbound_no',
    label: '出库单号',
    dependencies: {
      triggerFields: ['id'],
      show: (values) => Boolean(values.id),
    },
    componentProps: {
      placeholder: '留空自动生成',
    },
  },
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
    component: 'DatePicker',
    fieldName: 'outbound_date',
    label: '发货日期',
    rules: 'required',
    componentProps: {
      class: 'w-full',
      valueFormat: 'YYYY-MM-DD',
      placeholder: '请选择发货日期',
    },
  },
  {
    component: 'ApiSelect',
    fieldName: 'warehouse_id',
    label: '发货仓库',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      placeholder: '全部仓库（不限制）',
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
    fieldName: 'shipper',
    label: '发货人',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      placeholder: '请选择发货人',
      showSearch: true,
      optionFilterProp: 'label',
      api: userOptions,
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
