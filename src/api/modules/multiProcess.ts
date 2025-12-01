import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";
import type { MultiProcess } from "@/api/interface";

/**
 * @name 外协工艺管理模块
 */

// 获取外协工艺PCF请求情况
export const getMultiProcessPCFApi = (params: { projectId: string | number }) => {
  return http.get<MultiProcess.MultiProcessItem[]>(API_BASE + "/getMultiProcessPCF", params);
};

