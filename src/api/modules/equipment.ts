import { Equipment } from "@/api/interface/index";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 设备管理模块
 */

// 获取所有设备列表
export const getAllEquipmentsApi = (params: Equipment.ReqGetAllEquipments) => {
  return http.post<Equipment.ResEquipment[]>(API_BASE + "/getAllEquipments", params);
};

// 新增设备
export const createEquipmentApi = (params: Equipment.ReqCreateEquipment) => {
  return http.post(API_BASE + "/createEquipment", params);
};

// 编辑设备
export const updateEquipmentApi = (params: Equipment.ReqUpdateEquipment) => {
  return http.post(API_BASE + "/updateEquipment", params);
};

// 删除设备
export const deleteEquipmentApi = (params: Equipment.ReqDeleteEquipment) => {
  return http.post(API_BASE + "/deleteEquipment", params);
};

