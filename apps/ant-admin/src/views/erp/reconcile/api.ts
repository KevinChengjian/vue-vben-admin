import { requestClient } from '#/api/request';

export interface ReconcileOverviewItem {
  address: string;
  contact: string;
  debt_amount: number;
  id: number;
  name: string;
  outbound_amount: number;
  outbound_qty: number;
  paid_amount: number;
  phone: string;
  repay_rate: number;
  status: number;
}

export type ReconcileTab = 'out' | 'pay' | 'st';

export interface ReconcileCustomer {
  address?: string;
  contact?: string;
  id?: number;
  name?: string;
  phone?: string;
}

export interface ReconcileCounts {
  out: number;
  pay: number;
  st: number;
}

export interface ReconcileDetail {
  counts: ReconcileCounts;
  customer: ReconcileCustomer;
  records: {
    list: any[];
    total: number;
  };
  summary: {
    debt_amount: number;
    outbound_amount: number;
    paid_amount: number;
    repay_rate: number;
  };
}

/**
 * 操作权限标识
 */
export enum AuthCode {
  Detail = 'admin.reconcile.detail',
  Overview = 'admin.reconcile.overview',
}

/**
 * 客户对账总览
 */
export async function reconcileOverviewApi(params: any = {}) {
  return requestClient.post<ReconcileOverviewItem[]>(
    '/admin/reconcile/overview',
    params,
  );
}

/**
 * 客户对账详情
 */
export async function reconcileDetailApi(params: {
  customer_id: number;
  page?: number;
  pageSize?: number;
  tab?: ReconcileTab;
}) {
  return requestClient.post<ReconcileDetail>('/admin/reconcile/detail', params);
}
