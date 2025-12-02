import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 项目管理模块
 */

// 获取项目范围
export const getProjectRangeApi = (params: { projectId: string | number }) => {
  return http.get<{ systemBoundary: string }>(API_BASE + "/getProjectRange", params);
};

