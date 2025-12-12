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