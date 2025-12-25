import { Allocation } from "@/api/interface/index";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 分配方案管理模块
 */

// 根据id获取分配方案
export const getAllocationParamByIdApi = (id: number) => {
  return http.get<Allocation.AllocationParamSolution>(API_BASE + `/getAllocationParamById?id=${id}`);
};

// 获取所有分配方案
export const getAllAllocationParamsApi = (params: { userId: number }) => {
  return http.post<Allocation.AllocationParamSolution[]>(API_BASE + "/getAllAllocationParams", params);
};

// 新增分配方案
export const createAllocationParamApi = (params: Allocation.ReqCreateAllocationParam) => {
  return http.post(API_BASE + "/createAllocationParam", params);
};
// 删除分配方案
export const deleteAllocationParamApi = (params: { id: number }) => {
  return http.post(API_BASE + "/deleteAllocationParam", params);
};
// 更新分配方案
export const updateAllocationParamApi = (params: Allocation.ReqUpdateAllocationParam) => {
  return http.post(API_BASE + "/updateAllocationParam", params);
};

// 获取项目分配方案关系
export const getProjectAllocationRelationApi = (params: { projectId: number }) => {
  return http.post<{ id: number; projectId: number; solutionId: number }>(API_BASE + "/getProjectAllocationRelation", params);
};

// 创建或更新项目分配方案关系
export const createOrUpdateProjectAllocationRelationApi = (params: { projectId: number; solutionId: number }) => {
  return http.post(API_BASE + "/createOrUpdateProjectAllocationRelation", params);
};

// 删除项目分配方案关系
export const deleteProjectAllocationRelationApi = (params: { projectId: number }) => {
  return http.post(API_BASE + "/deleteProjectAllocationRelation", params);
};

// 保存分配方案并更新流数据
export const saveAllocationAndFlowApi = (params: any) => {
  return http.post(API_BASE + "/saveAllocationAndFlow", params);
};

// 分配计算
export const allocationCalculateApi = (params: any) => {
  return http.post(API_BASE + "/allocationCalculate", params);
};