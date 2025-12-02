
import { Supplier } from "@/api/interface";
import { API_BASE } from "@/api/config/servicePort";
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