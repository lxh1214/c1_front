import { Equipment } from "@/api/interface/index";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 设备管理模块
 */

// 获取所有设备列表
export const getEquipmentsByOrgApi = (params: Equipment.ReqGetEquipmentsByOrg) => {
  return http.get<Equipment.ResEquipment[]>(`${API_BASE}/equipment/getByOrg`, params);
};

// 新增设备
export const createEquipmentApi = (params: Equipment.ReqCreateEquipment) => {
  return http.post(API_BASE + "/equipment", params);
};

// 编辑设备
export const updateEquipmentApi = (params: Equipment.ReqUpdateEquipment) => {
  return http.put(API_BASE + `/equipment/${params.id}`, params);
};

// 删除设备
export const deleteEquipmentApi = (params: Equipment.ReqDeleteEquipment) => {
  return http.delete(API_BASE + `/equipment/${params.id}`);
};

// 获取设备绑定的产品
export const getEquipmentProductsApi = (params: { equipmentId: number }) => {
  return http.post<any[]>(API_BASE + "/getEquipmentProducts", params);
};

// 获取设备未绑定的产品
export const getAvailableProductsForEquipmentApi = (params: { userId: number; equipmentId: number }) => {
  return http.post<any[]>(API_BASE + "/getAvailableProductsForEquipment", params);
};

// 新增设备与产品的关联
export const addEquipmentProductApi = (params: any) => {
  return http.post(API_BASE + "/addEquipmentProduct", params);
};

// 更新设备与产品的关联
export const updateEquipmentProductApi = (params: any) => {
  return http.post(API_BASE + "/updateEquipmentProduct", params);
};

// 删除设备与产品的关联
export const deleteEquipmentProductApi = (params: { id: number }) => {
  return http.post(API_BASE + "/deleteEquipmentProduct", params);
};

// 根据项目ID获取设备列表
export const getProjectEquipmentListApi = (params: { projectId: number }) => {
  return http.get<any[]>(API_BASE + `/projectEquipmentListFromFlowchart?projectId=${params.projectId}`);
};

// 获取指定产品的设备关联信息
export const getEquipmentProductRelationsApi = (params: { productId: number }) => {
  return http.get<any[]>(API_BASE + `/getEquipmentProductRelations?productId=${params.productId}`);
};

