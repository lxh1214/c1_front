import { FactorSelect, PcfReport } from "@/api/interface/index";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 碳排因子选择模块
 */

// 计算直接PCF
export const calculateNodePCFApi = (params: FactorSelect.FlowFactorSelection) => {
  return http.post(API_BASE + "/calculateNodePCF", params);
};

// 获取外购件PCF值
export const getCarbonEmissionsSubValueByIdApi = (params: { projectId: string | number }) => {
  return http.get<PcfReport.CarbonEmissionsSubValue[]>(API_BASE + "/getCarbonEmissionsSubValueById", params);
};

// 获取项目输入节点的因子信息
export const getInputNodeFactorsApi = (params: { projectId: string }) => {
  return http.get<FactorSelect.FlowFactorInfo[]>(API_BASE + "/getInputNodeFactors", params);
};

// 批量更新输入节点的因子
export const updateInputNodeFactorsApi = (params: FactorSelect.ReqUpdateInputNodeFactors) => {
  return http.post(API_BASE + "/updateInputNodeFactors", params);
};

