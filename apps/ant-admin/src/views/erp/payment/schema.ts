import type { VbenFormSchema } from '@vben/common-ui';

import { markRaw } from 'vue';

import { customerOptions, userOptions } from '../inbound/schema';
import { statementListApi } from '../statement/api';
import VoucherUpload from './voucherUpload.vue';

const statementOptions = async () => {
  const res = await statementListApi({ page: 1, pageSize: 100 });
  return (res.list || []).map((item: any) => ({
    label: `${item.statement_no}（${item.customer_name || ''}）`,
    value: item.id,
  }));
};

export const PaymentFormStoreSchema: VbenFormSchema[] = [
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
    component: 'InputNumber',
    fieldName: 'amount',
    label: '回款金额',
    rules: 'required',
    componentProps: {
      class: 'w-full',
      min: 0,
      precision: 2,
      placeholder: '请输入回款金额(元)',
    },
  },
  {
    component: 'DatePicker',
    fieldName: 'paid_at',
    label: '回款日期',
    rules: 'required',
    componentProps: {
      class: 'w-full',
      valueFormat: 'YYYY-MM-DD',
      placeholder: '请选择回款日期',
    },
  },
  {
    component: 'ApiSelect',
    fieldName: 'statement_id',
    label: '关联对账单',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      placeholder: '可不关联',
      api: statementOptions,
    },
  },
  {
    component: 'ApiSelect',
    fieldName: 'operator',
    label: '登记人',
    componentProps: {
      allowClear: true,
      class: 'w-full',
      placeholder: '请选择登记人',
      showSearch: true,
      optionFilterProp: 'label',
      api: userOptions,
    },
  },
  {
    component: markRaw(VoucherUpload),
    fieldName: 'attachments',
    label: '回款凭证',
    formItemClass: 'col-span-2',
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
