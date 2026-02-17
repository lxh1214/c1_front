import { Material } from "@/api/interface";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 物料管理模块
 */

export const getAllMaterialsApi = (params: Material.ReqGetAllMaterials) => {
  const { sourceType, userId } = params;
  return http.post<Material.ResMaterial[]>(`${API_BASE}/getAllMaterials?sourceType=${encodeURIComponent(String(sourceType))}`, {
    userId
  });
};

/**
 * 根据是否自制筛选组织内的材料
 * @param organizationId 组织ID
 * @param isSelfmade 是否自制
 */
export const getMaterialsBySelfmadeApi = (params: { organizationId: string; isSelfmade: boolean }) => {
  return http.get<Material.ResMaterial[]>(`${API_BASE}/material/getMaterialsBySelfmade`, params);
};

/**
 * 删除材料
 * @param id 材料ID
 */
export const deleteMaterialApi = (id: string) => {
  return http.delete(`${API_BASE}/material/${id}`);
};

/**
 * 新增材料
 * @param params 材料信息
 */
export const createMaterialApi = (params: Material.ReqCreateMaterial) => {
  return http.post(`${API_BASE}/material/`, params);
};
