import { requestClient } from '#/api/request';

export interface SupplierItem {
  contact: string;
  created_at?: string;
  id: number;
  mch_id?: number;
  name: string;
  phone: string;
  remark: string;
  status: number;
  updated_at?: string;
}

/**
 * 操作权限标识
 */
export enum AuthCode {
  All = 'admin.supplier.all',
  Create = 'admin.supplier.create',
  Delete = 'admin.supplier.delete',
  List = 'admin.supplier.list',
  Update = 'admin.supplier.update',
}

/**
 * 列表
 */
export async function supplierListApi(params: any = {}) {
  return requestClient.post<{ list: SupplierItem[]; total: number }>(
    '/admin/supplier/list',
    params,
  );
}

/**
 * 全部供货单位（业务下拉）
 */
export async function supplierAllApi(params: any = {}) {
  return requestClient.post<SupplierItem[]>('/admin/supplier/all', params);
}

/**
 * 添加
 */
export async function supplierCreateApi(params: any) {
  return requestClient.post<any>('/admin/supplier/create', params);
}

/**
 * 编辑
 */
export async function supplierUpdateApi(params: any) {
  return requestClient.post<any>('/admin/supplier/update', params);
}

/**
 * 删除
 */
export async function supplierDeleteApi(params: any) {
  return requestClient.post<any>('/admin/supplier/delete', params);
}
