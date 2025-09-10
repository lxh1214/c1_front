import { PORT1 } from "@/api/config/servicePort";
import http from "@/api";

/**
 * @name 碳足迹溯源模块
 */

// 碳足迹存证数据结构
export interface CarbonFootprintData {
  // 基本信息
  projectId: string;
  productId: string;
  productName: string;
  specificationModel: string;
  declaredUnit: string;
  systemBoundary: string;
  accountingPeriod:外购物料信息
 string;
  carbonFootprint: string;

  // 企业信息
  enterpriseName: string;
  socialCreditCode: string;

  // 认证信息
  certificationName: string;
  certificationBody: string;
  certificationNumber: string;
  certificationDate: string;

  // 上游供应商信息（仅zongchang用户使用）
  supplierData?: SupplierData[];

  // 其他数据
  sourceAnalysis: string;
  productionEmissions: string;
  allocationParams: string;
  emissionFactors: string;
  calculationResult: string;

  // 用户信息
  userName: string;
  userType: string;
}

// 上游供应商数据结构
export interface SupplierData {
  supplierId: string;
  supplierName: string;
  materialId: string;
  materialName: string;
  fabric2TxId: string;
  pcfValue: string;
  pcfUnit: string;
  certificationInfo: string;
}

// 区块链溯源记录
export interface BlockchainTraceabilityRecord {
  txId: string;
  blockHash: string;
  blockHeight: number;
  onChainTime: string;
  transactionType: string;
  transactionStatus: string;
  contractMethod: string;
  readWriteSetHash: string;
  data: CarbonFootprintData;
}

// 保存碳足迹数据到区块链
export const saveCarbonFootprintToBlockchain = (params: CarbonFootprintData) => {
  return http.post(PORT1 + `/carbon/saveCarbonFootprintToBlockchain`, params);
};

// 从区块链查询碳足迹数据
export const queryCarbonFootprintFromBlockchain = (params: { txId: string; userType: string }) => {
  return http.get<BlockchainTraceabilityRecord>(PORT1 + `/carbon/queryCarbonFootprintFromBlockchain`, params);
};

// 查询fabric2上的供应商数据
export const querySupplierDataFromFabric2 = (params: { txId: string }) => {
  return http.get<BlockchainTraceabilityRecord>(PORT1 + `/carbon/querySupplierDataFromFabric2`, params);
};

// 获取用户的溯源记录列表
export const getUserTraceabilityList = (params: { userName: string; userType: string }) => {
  return http.get(PORT1 + `/carbon/getUserTraceabilityList`, params);
};