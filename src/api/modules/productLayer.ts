import { ProductLayer } from "@/api/interface/index";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api";

/**
 * @name 产线管理模块
 */

// 获取用户所属组织的所有产线
export const getProductLayersApi = (params: { userId: number }) => {
  return http.post<ProductLayer.ResProductLayer[]>(API_BASE + `/getProductLayers`, params);
};

// 添加产线
export const addProductLayerApi = (params: { userId: number; productLayerName: string; description: string }) => {
  return http.post(API_BASE + `/addProductLayer`, params);
};

// 删除产线及其关联
export const deleteProductLayerApi = (params: { id: number }) => {
  return http.post(API_BASE + `/deleteProductLayer`, params);
};

// 添加产品到产线
export const addProductToLayerApi = (params: { layerId: number; productId: number }) => {
  return http.post(API_BASE + `/addProductToLayer`, params);
};

// 从产线移除产品
export const removeProductFromLayerApi = (params: { layerId: number; productId: number }) => {
  return http.post(API_BASE + `/removeProductFromLayer`, params);
};

// 获取可以添加到该产线的产品
export const getAvailableProductsForLayerApi = (params: { userId: number; layerId: number }) => {
  return http.post<ProductLayer.ResProduct[]>(API_BASE + `/getAvailableProductsForLayer`, params);
};

// 获取包含指定产品的产线
export const getProductLayersByProductIdApi = (params: { productId: number }) => {
  return http.post<ProductLayer.ResProductLayer[]>(API_BASE + `/getProductLayersByProductId`, params);
};

// 获取产线绑定的产品
export const getLayerProductsApi = (params: { layerId: number }) => {
  return http.post<any[]>(API_BASE + `/getLayerProducts`, params);
};

// —————— 产线设备关联接口 ——————

// 获取产线绑定的设备
export const getProductLayerEquipmentsApi = (params: { productLayerId: number }) => {
  return http.post(API_BASE + "/getProductLayerEquipments", params);
};

// 获取产线可绑定的设备
export const getAvailableEquipmentsForProductLayerApi = (params: { productLayerId: number }) => {
  return http.post(API_BASE + "/getAvailableEquipmentsForProductLayer", params);
};

// 产线绑定设备
export const addProductLayerEquipmentApi = (params: { productLayerId: number; equipmentId: number }) => {
  return http.post(API_BASE + "/addProductLayerEquipment", params);
};

// 产线解绑设备
export const deleteProductLayerEquipmentApi = (params: { id: number }) => {
  return http.post(API_BASE + "/deleteProductLayerEquipment", params);
};
