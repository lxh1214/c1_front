import { Product } from "@/api/interface";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 产品管理模块
 */

// 获取产品列表
export const getAllProductsApi = (params: Product.ReqGetAllProducts) => {
  return http.post<Product.ResProduct[]>(API_BASE + "/getAllProducts", params);
};

// 删除产品
export const deleteProductApi = (params: Product.ReqDeleteProduct) => {
  return http.post(API_BASE + "/deleteProduct", params);
};

// 根据项目ID获取产品信息
export const getProductByProjectByIdApi = (params: { projectId: string | number; userId: number }) => {
  return http.post<Product.ResProduct>(API_BASE + `/getProductByProjectById?projectId=${params.projectId}`, {
    userId: params.userId
  });
};

// 获取目标公司所有产品，排除掉当前用户所属公司已使用的产品
export const getTargetCompanyProductsExceptCurrentUserApi = (params: Product.ReqGetTargetCompanyProductsExceptCurrentUser) => {
  return http.post<Product.ResProduct>(API_BASE + "/getTargetCompanyProductsExceptCurrentUser", params);
}

