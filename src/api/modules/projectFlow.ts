import { API_BASE } from "@/api/config/servicePort";
import http from "@/api";

/**
 * @name 碳足迹计算结果模块
 */
export namespace ProjectFlow {
  export interface ResProjectFlow {
    id: number;
    projectId: number;
    ifInput: number;
    inputCategory?: number;
    inputType: number;
    inputConsumption: number;
    inputUnit: number;
    materialId?: number;
    inputDataSource: string;
    outputName: string;
    outputType: number;
    outputConsumption: number;
    outputUnit?: number;
    outputDataSource: string;
  }
}

/**
 * 获取项目的所有流
 */
export const getProjectFlowsApi = (params: { projectId: number }) => {
  return http.get<ProjectFlow.ResProjectFlow[]>(API_BASE + `/getProjectFlows`, params);
};

/**
 * 更新项目流信息
 */
export const updateProjectFlowApi = (params: { id: number; dataSource?: string; consumption?: number; unit?: number }) => {
  return http.post(API_BASE + `/updateProjectFlow`, params);
};
