import { requestClient } from '#/api/request';

export interface WarehouseItem {
  created_at?: string;
  id: number;
  mch_id?: number;
  name: string;
  remark: string;
  sorting: number;
  status: number;
  updated_at?: string;
}

/**
 * 操作权限标识
 */
export enum AuthCode {
  All = 'admin.warehouse.all',
  Create = 'admin.warehouse.create',
  Delete = 'admin.warehouse.delete',
  List = 'admin.warehouse.list',
  Update = 'admin.warehouse.update',
}

/**
 * 列表
 */
export async function warehouseListApi(params: any = {}) {
  return requestClient.post<{ list: WarehouseItem[]; total: number }>(
    '/admin/warehouse/list',
    params,
  );
}

/**
 * 全部仓库（业务下拉）
 */
export async function warehouseAllApi(params: any = {}) {
  return requestClient.post<WarehouseItem[]>('/admin/warehouse/all', params);
}

/**
 * 添加
 */
export async function warehouseCreateApi(params: any) {
  return requestClient.post<any>('/admin/warehouse/create', params);
}

/**
 * 编辑
 */
export async function warehouseUpdateApi(params: any) {
  return requestClient.post<any>('/admin/warehouse/update', params);
}

/**
 * 删除
 */
export async function warehouseDeleteApi(params: any) {
  return requestClient.post<any>('/admin/warehouse/delete', params);
}
