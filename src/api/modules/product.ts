import { Product } from "@/api/interface";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

/**
 * @name 产品管理模块
 */

// 获取产品列表 (按组织)
export const getAllProductsApi = (params: { organizationId: string }) => {
  return http.get<Product.ResProduct[]>(API_BASE + "/product/getByOrg", params);
};

// 新增产品
export const createProductApi = (params: {
  productName: string;
  organizationId: string;
  description: string;
  productType: number;
}) => {
  return http.post(API_BASE + "/product/", params);
};

// 修改产品
export const updateProductApi = (params: {
  id: string;
  productName: string;
  description: string;
  productType: number;
}) => {
  return http.put(API_BASE + `/product/${params.id}`, params);
};

// 删除产品
export const deleteProductApi = (params: { id: string }) => {
  return http.delete(API_BASE + `/product/${params.id}`);
};

// 根据项目ID获取产品信息
export const getProductByProjectByIdApi = (params: { projectId: string | number; userId: number }) => {
  return http.get<Product.ResProduct>(API_BASE + `/product/byProject/${params.projectId}`);
};

// 获取目标公司所有产品，排除掉当前用户所属公司已使用的产品
export const getTargetCompanyProductsExceptCurrentUserApi = (params: Product.ReqGetTargetCompanyProductsExceptCurrentUser) => {
  return http.post<Product.ResProduct>(API_BASE + "/getTargetCompanyProductsExceptCurrentUser", params);
}

