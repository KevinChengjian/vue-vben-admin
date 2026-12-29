import { requestClient } from '#/api/request';

export interface StatementItem {
  created_at?: string;
  customer_id: number;
  customer_name?: string;
  id: number;
  made_date: string;
  maker: string;
  period_end: string;
  period_start: string;
  prev_debt: number | string;
  received_amount: number | string;
  remark: string;
  statement_no: string;
  total_amount: number | string;
  total_debt: number | string;
  total_qty: number | string;
}

/**
 * 操作权限标识
 */
export enum AuthCode {
  Create = 'admin.statement.create',
  Delete = 'admin.statement.delete',
  Detail = 'admin.statement.detail',
  List = 'admin.statement.list',
  Refresh = 'admin.statement.refresh',
}

/**
 * 列表
 */
export async function statementListApi(params: any = {}) {
  return requestClient.post<{ list: StatementItem[]; total: number }>(
    '/admin/statement/list',
    params,
  );
}

/**
 * 详情
 */
export async function statementDetailApi(params: any = {}) {
  return requestClient.post<any>('/admin/statement/detail', params);
}

/**
 * 生成对账单
 */
export async function statementCreateApi(params: any) {
  return requestClient.post<any>('/admin/statement/create', params);
}

/**
 * 刷新对账单
 */
export async function statementRefreshApi(params: any) {
  return requestClient.post<any>('/admin/statement/refresh', params);
}

/**
 * 删除对账单
 */
export async function statementDeleteApi(params: any) {
  return requestClient.post<any>('/admin/statement/delete', params);
}
