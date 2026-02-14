/**
 * @name 用户管理模块
 */
import { User } from "@/api/interface/index";
import { PORT1, API_BASE } from "@/api/config/servicePort";
import http from "@/api";

// 根据id获取用户信息
export const getUserByIdApi = (params: { id: string }) => {
  return http.get<User.ResUser>(API_BASE + "/user" + params.id);
};

// 根据用户名获取用户信息
export const getUserByUsernameApi = (params: { username: string }) => {
  return http.get<User.ResUser>(API_BASE + "/user/byName", params);
};

// 判断登录
export const loginApi = (params: { username: string, password: string }) => {
  return http.post<User.ResUser>(API_BASE + "/user/login", params);
};

// 获取用户activeProjectId
export const getUserActiveProjectIdApi = (params: { userId: number }) => {
  return http.get<User.ResActiveProjectId>(API_BASE + "/getUserActiveProjectId", params);
};

// 更新用户activeProjectId
export const updateUserActiveProjectIdApi = (params: { userId: number; projectId: number }) => {
  return http.post(API_BASE + "/updateUserActiveProjectId", params);
};

// 新增用户
export const addUser = (params: { id: string }) => {
  return http.post(PORT1 + `/user/add`, params);
};

// 批量添加用户
export const BatchAddUser = (params: FormData) => {
  return http.post(PORT1 + `/user/import`, params);
};

// 编辑用户
export const editUser = (params: { id: string }) => {
  return http.post(PORT1 + `/user/edit`, params);
};

// 删除用户
export const deleteUser = (params: { id: string[] }) => {
  return http.post(PORT1 + `/user/delete`, params);
};

// 切换用户状态
export const changeUserStatus = (params: { id: string; status: number }) => {
  return http.post(PORT1 + `/user/change`, params);
};

// 重置用户密码
export const resetUserPassWord = (params: { id: string }) => {
  return http.post(PORT1 + `/user/rest_password`, params);
};
