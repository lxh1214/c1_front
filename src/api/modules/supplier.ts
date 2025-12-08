
import { Supplier } from "@/api/interface";
import { API_BASE, APIMAIN_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 供应商管理模块
 */

export const deleteSupplierRelationApi = (params: Supplier.ReqDeleteSupplierRelation) => {
  return http.post(API_BASE + "/deleteSupplierRelation", params);
};

export const getAllSuppliersExceptUserIdApi = (params: Supplier.ReqGetAllSuppliersExceptUserId) => {
  return http.post(API_BASE + "/getAllSuppliersExceptUserId", params);
};

export const getBoundSuppliersByUserIdApi = (params: Supplier.ReqGetBoundSuppliersByUserId) => {
  return http.post(API_BASE + "/getBoundSuppliersByUserId", params);
};

export const getSuppliersByTypeApi = (params: Supplier.ReqGetSuppliersByType) => {
  return http.get(APIMAIN_BASE + "/getSuppliersByType", params);
};