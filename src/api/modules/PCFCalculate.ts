import { FactorSelect } from "@/api/interface/index";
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
  return http.get<FactorSelect.CarbonEmissionsSubValue[]>(API_BASE + "/getCarbonEmissionsSubValueById", params);
};

