import { requestClient } from '#/api/request';

export interface ProductItem {
  code: string;
  created_at?: string;
  id: number;
  is_warning: number;
  mch_id?: number;
  remark: string;
  sorting: number;
  name: string;
  status: number;
  unit: string;
  updated_at?: string;
}

/**
 * 操作权限标识
 */
export enum AuthCode {
  All = 'admin.product.all',
  Create = 'admin.product.create',
  Delete = 'admin.product.delete',
  List = 'admin.product.list',
  Update = 'admin.product.update',
}

/**
 * 列表
 */
export async function productListApi(params: any = {}) {
  return requestClient.post<{ list: ProductItem[]; total: number }>(
    '/admin/product/list',
    params,
  );
}

/**
 * 全部产品（业务下拉）
 */
export async function productAllApi(params: any = {}) {
  return requestClient.post<ProductItem[]>('/admin/product/all', params);
}

/**
 * 添加
 */
export async function productCreateApi(params: any) {
  return requestClient.post<any>('/admin/product/create', params);
}

/**
 * 编辑
 */
export async function productUpdateApi(params: any) {
  return requestClient.post<any>('/admin/product/update', params);
}

/**
 * 删除
 */
export async function productDeleteApi(params: any) {
  return requestClient.post<any>('/admin/product/delete', params);
}
