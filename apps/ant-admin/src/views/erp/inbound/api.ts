import { requestClient } from '#/api/request';

export interface InboundItem {
  created_at?: string;
  id: number;
  inbound_date: string;
  inbound_no: string;
  keeper: string;
  maker: string;
  mch_id?: number;
  remark: string;
  reviewer: string;
  supplier_id: number;
  supplier_name?: string;
  total_qty: number | string;
  warehouse_id: number;
  warehouse_name?: string;
}

/**
 * 操作权限标识
 */
export enum AuthCode {
  Create = 'admin.inbound.create',
  Delete = 'admin.inbound.delete',
  Detail = 'admin.inbound.detail',
  List = 'admin.inbound.list',
  Update = 'admin.inbound.update',
}

/**
 * 列表
 */
export async function inboundListApi(params: any = {}) {
  return requestClient.post<{ list: InboundItem[]; total: number }>(
    '/admin/inbound/list',
    params,
  );
}

/**
 * 详情
 */
export async function inboundDetailApi(params: any = {}) {
  return requestClient.post<any>('/admin/inbound/detail', params);
}

/**
 * 添加
 */
export async function inboundCreateApi(params: any) {
  return requestClient.post<any>('/admin/inbound/create', params);
}

/**
 * 编辑
 */
export async function inboundUpdateApi(params: any) {
  return requestClient.post<any>('/admin/inbound/update', params);
}

/**
 * 删除
 */
export async function inboundDeleteApi(params: any) {
  return requestClient.post<any>('/admin/inbound/delete', params);
}
