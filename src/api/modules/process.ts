import { Process } from "@/api/interface/index";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 工序管理模块
 */

// 获取所有工序列表
export const getAllProcessesApi = () => {
  return http.get<Process.ResProcess[]>(API_BASE + "/getAllProcesses");
};

// 新增工序
export const createProcessApi = (params: Process.ReqCreateProcess) => {
  return http.post(API_BASE + "/createProcess", params);
};

// 编辑工序
export const updateProcessApi = (params: Process.ReqUpdateProcess) => {
  return http.post(API_BASE + "/updateProcess", params);
};

// 删除工序
export const deleteProcessApi = (params: Process.ReqDeleteProcess) => {
  return http.post(API_BASE + "/deleteProcess", params);
};

// 批量删除工序
export const batchDeleteProcessesApi = (params: Process.ReqBatchDeleteProcesses) => {
  return http.post(API_BASE + "/batchDeleteProcesses", params);
};

