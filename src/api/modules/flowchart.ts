import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 流程图管理模块
 */

// 获取所有流程图
export const getAllFlowchartsApi = (params: { projectId: string | number }) => {
  return http.get<any[]>(API_BASE + "/getAllFlowcharts", params);
};

