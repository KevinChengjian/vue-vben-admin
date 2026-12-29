import type { UserItem } from './type';

import { requestClient } from '#/api/request';

export interface UserOption {
  id: number;
  nickname: string;
  username: string;
}

/**
 * 操作权限标识
 */
export enum AuthCode {
  Create = 'admin.user.create',
  Delete = 'admin.user.delete',
  ResetPwd = 'admin.user.reset-pwd',
  Update = 'admin.user.update',
}

/**
 * 列表
 * @param params any
 * @returns ListResult
 */
export async function userListApi(params: any = {}) {
  return requestClient.post<UserItem[]>('/admin/user/list', params);
}

/**
 * 全部用户（下拉选择）
 */
export async function userAllApi() {
  return requestClient.post<UserOption[]>('/admin/user/all');
}

/**
 * 添加
 * @param params
 * @returns any
 */
export async function userCreateApi(params: any) {
  return requestClient.post<any>('/admin/user/create', params);
}

/**
 * 编辑
 * @param params
 * @returns any
 */
export async function userUpdateApi(params: any) {
  return requestClient.post<any>('/admin/user/update', params);
}

/**
 * 删除
 * @param params
 * @returns any
 */
export async function userDeleteApi(params: any) {
  return requestClient.post<any>('/admin/user/delete', params);
}

/**
 * 删除
 * @param params
 * @returns any
 */
export async function userResetPwdApi(params: any) {
  return requestClient.post<any>('/admin/user/reset-pwd', params);
}

/**
 * 角色
 * @returns any
 */
export async function roleTreeApi() {
  return requestClient.post<any>('/admin/role/all');
}
