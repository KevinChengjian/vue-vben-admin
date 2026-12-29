import { Dict } from '#/api';

export const TableColumn: any = [
  { title: '序号', align: 'center', type: 'seq', width: 60 },
  {
    title: '客户名称',
    field: 'name',
    align: 'left',
    minWidth: 220,
    slots: { default: 'name' },
  },
  { title: '联系人', field: 'contact', align: 'center', width: 110 },
  { title: '联系电话', field: 'phone', align: 'center', width: 140 },
  { title: '地址', field: 'address', align: 'left', minWidth: 220 },
  {
    title: '状态',
    field: 'status',
    align: 'center',
    width: 90,
    cellRender: { name: 'dict', code: Dict.KeyEnum.STATUS },
  },
  { title: '备注', field: 'remark', align: 'left', minWidth: 140 },
  { title: '创建时间', field: 'created_at', align: 'center', width: 170 },
  {
    title: '操作',
    field: 'action',
    align: 'center',
    width: 130,
    fixed: 'right',
    slots: { default: 'action' },
  },
];
