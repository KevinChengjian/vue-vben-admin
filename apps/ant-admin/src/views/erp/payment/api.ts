import { requestClient } from '#/api/request';

export interface AttachmentItem {
  id?: number;
  name?: string;
  path?: string;
  type?: string;
  url: string;
}

export interface PaymentItem {
  amount: number | string;
  attachments?: AttachmentItem[] | string;
  created_at?: string;
  customer_id: number;
  customer_name?: string;
  debt_amount: number | string;
  id: number;
  operator: string;
  paid_at: string;
  payment_no: string;
  remark: string;
  statement_id: number;
  statement_no?: string;
}

/**
 * 解析回款凭证（兼容数组 / JSON 字符串 / 空值）
 */
export function parseAttachments(raw: any): AttachmentItem[] {
  if (Array.isArray(raw)) {
    return raw.filter((item) => item && (item.url || item.path));
  }
  if (typeof raw === 'string' && raw.trim() !== '') {
    try {
      const decoded = JSON.parse(raw);
      return Array.isArray(decoded)
        ? decoded.filter((item) => item && (item.url || item.path))
        : [];
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * 判断附件是否为图片
 */
export function isImageAttachment(item: AttachmentItem): boolean {
  if (item.type && item.type.toLowerCase().startsWith('image/')) {
    return true;
  }
  const target = `${item.name || ''} ${item.path || ''} ${item.url || ''}`;
  return /\.(png|jpe?g|gif|webp|bmp|svg)(\?.*)?$/i.test(target);
}

/**
 * 解析附件可访问地址：优先用资源路径拼接接口域名，兼容本地与生产环境
 */
export function attachmentUrl(item: AttachmentItem): string {
  const path = (item.path || '').trim();
  const base = (import.meta.env.VITE_GLOB_API_URL || '').trim();
  if (path.startsWith('/') && /^https?:\/\//i.test(base)) {
    try {
      return `${new URL(base).origin}${path}`;
    } catch {
      // 地址解析失败时回退后端返回的 url
    }
  }
  return item.url || path;
}

/**
 * 附件扩展名（大写，最多4位）
 */
export function attachmentExt(item: AttachmentItem): string {
  const target = `${item.name || ''} ${item.path || ''} ${item.url || ''}`;
  const match = target.match(/\.([a-z0-9]{1,4})(?:\?|$|\s)/i);
  return match?.[1] ? match[1].toUpperCase() : 'FILE';
}

/**
 * 操作权限标识
 */
export enum AuthCode {
  Create = 'admin.payment.create',
  Delete = 'admin.payment.delete',
  List = 'admin.payment.list',
}

/**
 * 列表
 */
export async function paymentListApi(params: any = {}) {
  return requestClient.post<{ list: PaymentItem[]; total: number }>(
    '/admin/payment/list',
    params,
  );
}

/**
 * 登记回款
 */
export async function paymentCreateApi(params: any) {
  return requestClient.post<any>('/admin/payment/create', params);
}

/**
 * 删除回款
 */
export async function paymentDeleteApi(params: any) {
  return requestClient.post<any>('/admin/payment/delete', params);
}
