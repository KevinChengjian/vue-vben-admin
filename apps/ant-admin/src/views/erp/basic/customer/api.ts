import { requestClient } from '#/api/request';

export interface CustomerItem {
  address: string;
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
  All = 'admin.customer.all',
  Create = 'admin.customer.create',
  Delete = 'admin.customer.delete',
  List = 'admin.customer.list',
  Update = 'admin.customer.update',
}

/**
 * 列表
 */
export async function customerListApi(params: any = {}) {
  return requestClient.post<{ list: CustomerItem[]; total: number }>(
    '/admin/customer/list',
    params,
  );
}

/**
 * 全部客户（业务下拉）
 */
export async function customerAllApi(params: any = {}) {
  return requestClient.post<CustomerItem[]>('/admin/customer/all', params);
}

/**
 * 添加
 */
export async function customerCreateApi(params: any) {
  return requestClient.post<any>('/admin/customer/create', params);
}

/**
 * 编辑
 */
export async function customerUpdateApi(params: any) {
  return requestClient.post<any>('/admin/customer/update', params);
}

/**
 * 删除
 */
export async function customerDeleteApi(params: any) {
  return requestClient.post<any>('/admin/customer/delete', params);
}
