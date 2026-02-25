import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";
import { ProcessRoute } from "@/api/interface/processRoute";

/**
 * @name 工艺路线管理模块
 */

// 根据组织 ID 获取工艺路线基本信息列表
export const getProcessRoutesByOrgApi = (id: string) => {
  return http.get<ProcessRoute.ResProcessRoute[]>(API_BASE + `/process_route/org/${id}`);
};

// 新增工艺路线
export const createProcessRouteApi = (params: ProcessRoute.ReqCreateProcessRoute) => {
  return http.post<string>(API_BASE + "/process_route/", params);
};

// 修改工艺路线基本信息
export const updateProcessRouteApi = (params: ProcessRoute.ReqUpdateProcessRoute) => {
  return http.put(API_BASE + `/process_route/${params.id}`, params);
};

// 删除工艺路线
export const deleteProcessRouteApi = (id: string) => {
  return http.delete(API_BASE + `/process_route/${id}`);
};

// 根据工艺路线 ID 获取详细信息
export const getProcessRouteByIdApi = (id: string) => {
  return http.get<ProcessRoute.ResProcessRoute>(API_BASE + `/process_route/${id}`);
};

// 保存工艺路线详细信息
export const saveProcessRouteDetailsApi = (params: { processRouteId: string; processes: { processId: string; order: number }[] }) => {
  return http.post(API_BASE + "/process_route/save", params);
};
