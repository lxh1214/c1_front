import { Process } from "@/api/interface/index";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 工序管理模块
 */

// 获取所有工序列表
export const getAllProcessesApi = () => {
  return http.get<Process.ResProcess[]>(API_BASE + "/process/list");
};

// 根据组织 ID 获取工序列表
export const getProcessesByOrgApi = (params: { organizationId: string }) => {
  return http.get<Process.ResProcess[]>(API_BASE + "/process/getProcessByOrgID", params);
};

// 根据外协状态筛选工序
export const getProcesssByOutsourceApi = (params: { organizationId: string; isOutsource: boolean }) => {
  return http.get<Process.ResProcess[]>(API_BASE + "/process/getProcesssByOutsource", params);
};

// 新增工序
export const createProcessApi = (params: Process.ReqCreateProcess) => {
  return http.post(API_BASE + "/process/", params);
};

// 编辑工序
export const updateProcessApi = (params: Process.ReqUpdateProcess) => {
  return http.put(API_BASE + `/process/${params.id}`, params);
};

// 删除工序
export const deleteProcessApi = (params: Process.ReqDeleteProcess) => {
  return http.delete(API_BASE + `/process/${params.id}`);
};

// 批量删除工序
export const batchDeleteProcessesApi = (params: Process.ReqBatchDeleteProcesses) => {
  return http.post(API_BASE + "/process/batchdelete", params);
};

// 获取工序绑定的设备
export const getProcessEquipmentsApi = (params: { processId: string }) => {
  return http.post(API_BASE + "/getProcessEquipments", params);
};

// 获取工序可绑定的设备
export const getAvailableEquipmentsForProcessApi = (params: { userId: number; processId: string }) => {
  return http.post(API_BASE + "/getAvailableEquipmentsForProcess", params);
};

// 工序绑定设备
export const addProcessEquipmentApi = (params: { processId: string; equipmentId: number }) => {
  return http.post(API_BASE + "/addProcessEquipment", params);
};

// 工序解绑设备
export const deleteProcessEquipmentApi = (params: { id: number }) => {
  return http.post(API_BASE + "/deleteProcessEquipment", params);
};

