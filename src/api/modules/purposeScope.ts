import { API_BASE } from "@/api/config/servicePort";
import { PurposeScope } from "@/api/interface";
import http from "@/api/index";

// 获取项目范围
export const getPurposeScopeDataByIdApi = (params: { projectId: string }) => {
  return http.get<PurposeScope.ResGetPurposeScopeDataById>(API_BASE + `/getPurposeScopeDataById?projectId=${params.projectId}`);
};

// 保存项目范围
export const savePurposeScopeDataApi = (data: string) => {
  return http.post(API_BASE + `/savePurposeScopeDataById`, data);
};