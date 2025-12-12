import { PcfReport } from "@/api/interface/index";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name PCF 报告模块
 */

// 获取 PCF 报告
export const getPcfReportApi = (params: { projectId: string | number }) => {
  return http.get<PcfReport.ReportData>(API_BASE + "/getPcfReport", params);
};

