import { requestClient } from '#/api/request';

export interface StockBatchItem {
  batch_no: string;
  id: number;
  inbound_date: string;
  inbound_id?: number;
  inbound_item_id?: number;
  inbound_qty: number | string;
  loss_qty: number | string;
  outbound_qty: number | string;
  product_code?: string;
  product_id: number;
  product_name?: string;
  product_unit?: string;
  product_warning?: number;
  recorder: string;
  remain_qty: number | string;
  remark: string;
  supplier_name?: string;
  transfer_in_qty: number | string;
  transfer_out_qty: number | string;
  warehouse_id?: number;
  warehouse_name?: string;
}

export interface StockSummaryItem {
  code: string;
  inbound_qty: number | string;
  is_low: number;
  is_warning: number;
  loss_qty: number | string;
  name: string;
  outbound_qty: number | string;
  product_id: number;
  remain_qty: number | string;
  status: number;
  transfer_in_qty: number | string;
  transfer_out_qty: number | string;
  unit: string;
}

export interface StockBatchTotals {
  inbound_qty: number;
  loss_qty: number;
  outbound_qty: number;
  remain_qty: number;
  transfer_in_qty: number;
  transfer_out_qty: number;
}

export interface StockSummaryTotals {
  inbound_qty: number;
  loss_qty: number;
  low_count: number;
  outbound_qty: number;
  product_count: number;
  remain_qty: number;
}

export interface StockSummaryResult {
  list: StockSummaryItem[];
  totals: StockSummaryTotals;
}

export interface BatchInboundItem {
  batch_id?: null | number;
  batch_no?: null | string;
  id: number;
  inbound_id: number;
  is_current: boolean;
  product_code?: string;
  product_id: number;
  product_name?: string;
  product_unit?: string;
  qty: number | string;
  remark?: string;
}

export interface BatchInboundRecord {
  id: number;
  inbound_date: string;
  inbound_no: string;
  items: BatchInboundItem[];
  keeper?: string;
  maker?: string;
  remark?: string;
  reviewer?: string;
  supplier_id?: number;
  supplier_name?: string;
  total_qty: number | string;
  warehouse_id?: number;
  warehouse_name?: string;
}

export interface BatchOutboundRecord {
  allocation_id: number;
  amount: number;
  customer_id?: number;
  customer_name?: string;
  item_remark?: string;
  maker?: string;
  outbound_date: string;
  outbound_id: number;
  outbound_item_id?: number;
  outbound_no: string;
  qty: number | string;
  remark?: string;
  reviewer?: string;
  shipper?: string;
  unit_price?: number | string;
  warehouse_id?: number;
  warehouse_name?: string;
}

export interface StockBatchRecords {
  batch: StockBatchItem;
  inbound: BatchInboundRecord | null;
  outbound: BatchOutboundRecord[];
}

/**
 * 操作权限标识
 */
export enum AuthCode {
  BatchDelete = 'admin.stock.batch-delete',
  BatchUpdate = 'admin.stock.batch-update',
  Detail = 'admin.stock.detail',
  Overview = 'admin.stock.overview',
}

/**
 * 批次库存列表
 */
export async function stockOverviewApi(params: any = {}) {
  return requestClient.post<{
    list: StockBatchItem[];
    total: number;
    totals?: StockBatchTotals;
  }>('/admin/stock/overview', params);
}

/**
 * 按产品汇总库存
 */
export async function stockSummaryApi(params: any = {}) {
  return requestClient.post<StockSummaryResult>('/admin/stock/detail', params);
}

/**
 * 批次出入库记录（入库、出库明细）
 */
export async function stockBatchRecordsApi(params: { batch_id: number }) {
  return requestClient.post<StockBatchRecords>('/admin/stock/detail', params);
}

/**
 * 编辑批次库存（损耗 / 调库）
 */
export async function batchUpdateApi(params: any) {
  return requestClient.post<any>('/admin/stock/batch-update', params);
}

/**
 * 删除批次库存
 */
export async function batchDeleteApi(params: any) {
  return requestClient.post<any>('/admin/stock/batch-delete', params);
}
