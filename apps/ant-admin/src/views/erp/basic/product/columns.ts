import { Dict } from '#/api';

export const TableColumn: any = [
  { title: '序号', align: 'center', type: 'seq', width: 60 },
  {
    title: '产品编码',
    field: 'code',
    align: 'left',
    minWidth: 160,
    slots: { default: 'code' },
  },
  { title: '产品名称', field: 'name', align: 'left', minWidth: 180 },
  { title: '单位', field: 'unit', align: 'center', width: 80 },
  {
    title: '状态',
    field: 'status',
    align: 'center',
    width: 90,
    cellRender: { name: 'dict', code: Dict.KeyEnum.STATUS },
  },
  { title: '显示顺序', field: 'sorting', align: 'center', width: 90 },
  { title: '备注', field: 'remark', align: 'left', minWidth: 160 },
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
