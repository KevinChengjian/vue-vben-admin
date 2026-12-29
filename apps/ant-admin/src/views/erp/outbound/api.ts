import { requestClient } from '#/api/request';

export interface OutboundItem {
  created_at?: string;
  customer_id: number;
  customer_name?: string;
  id: number;
  maker: string;
  outbound_date: string;
  outbound_no: string;
  remark: string;
  reviewer: string;
  shipper: string;
  total_amount: number | string;
  total_qty: number | string;
  warehouse_id: number;
  warehouse_name?: string;
}

export interface OutboundStockItem {
  available_qty: number | string;
  product_id: number;
  warehouse_id: number;
}

/**
 * 操作权限标识
 */
export enum AuthCode {
  Create = 'admin.outbound.create',
  Delete = 'admin.outbound.delete',
  Detail = 'admin.outbound.detail',
  List = 'admin.outbound.list',
  Update = 'admin.outbound.update',
}

/**
 * 列表
 */
export async function outboundListApi(params: any = {}) {
  return requestClient.post<{ list: OutboundItem[]; total: number }>(
    '/admin/outbound/list',
    params,
  );
}

/**
 * 可用库存（按产品和仓库汇总，编辑时包含当前出库单占用量）
 */
export async function outboundStockApi(params: any = {}) {
  return requestClient.post<OutboundStockItem[]>(
    '/admin/outbound/stock',
    params,
  );
}

/**
 * 详情
 */
export async function outboundDetailApi(params: any = {}) {
  return requestClient.post<any>('/admin/outbound/detail', params);
}

/**
 * 添加
 */
export async function outboundCreateApi(params: any) {
  return requestClient.post<any>('/admin/outbound/create', params);
}

/**
 * 编辑
 */
export async function outboundUpdateApi(params: any) {
  return requestClient.post<any>('/admin/outbound/update', params);
}

/**
 * 删除
 */
export async function outboundDeleteApi(params: any) {
  return requestClient.post<any>('/admin/outbound/delete', params);
}
