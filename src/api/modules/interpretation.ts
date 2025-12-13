import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";
import type { PcfReport } from "@/api/interface";

/**
 * @name 解释说明模块
 */

// MaxKB 返回的分析结果结构
export interface AgentSections {
  integrity: string;
  consistency: string;
  uncertainty: string;
  conclusion: string;
}

// 发送MaxKB聊天消息
export const sendMaxKBChatApi = (params: Omit<PcfReport.ReportData, "isCradleToGrave" | "isAtomicProduct" | "showComponentColumn">) => {
  return http.post<AgentSections>(API_BASE + "/maxkb/chat", params);
};

