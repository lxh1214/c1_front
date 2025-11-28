import { EmissionFactor } from "@/api/interface/index";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 碳排因子管理模块
 */

// 获取所有碳排因子列表
export const getAllFactorsApi = () => {
  return http.get<EmissionFactor.ResEmissionFactor[]>(API_BASE + "/getAllFactors");
};

// 获取上游碳排因子列表
export const getUpstreamEmissionFactorsApi = () => {
  return http.get<EmissionFactor.ResEmissionFactor[]>(API_BASE + "/getupstreamEmissionFactors");
};

// 获取使用阶段碳排因子列表
export const getUseEmissionFactorsApi = () => {
  return http.get<EmissionFactor.ResEmissionFactor[]>(API_BASE + "/getuseEmissionFactors");
};

// 新增碳排因子
export const createFactorApi = (params: EmissionFactor.ReqCreateFactor) => {
  return http.post(API_BASE + "/createFactor", params);
};

// 编辑碳排因子
export const updateFactorApi = (params: EmissionFactor.ReqUpdateFactor) => {
  return http.post(API_BASE + "/updateFactor", params);
};

// 删除碳排因子
export const deleteFactorApi = (params: EmissionFactor.ReqDeleteFactor) => {
  return http.post(API_BASE + "/deleteFactor", params);
};

