/**
 * @name 供应商管理模块
 */
import { Organization } from "@/api/interface";
import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";

// export const deleteOrganizationRelationApi = (params: Organization.ReqDeleteOrganizationRelation) => {
//   return http.post(API_BASE + "/deleteOrganizationRelation", params);
// };

// export const getAllOrganizationsExceptUserIdApi = (params: Organization.ReqGetAllOrganizationsExceptUserId) => {
//   return http.post(API_BASE + "/getAllOrganizationsExceptUserId", params);
// };

// export const getBoundOrganizationsByUserIdApi = (params: Organization.ReqGetBoundOrganizationsByUserId) => {
//   return http.post(API_BASE + "/getBoundOrganizationsByUserId", params);
// };

// export const getOrganizationsByTypeApi = (params: Organization.ReqGetOrganizationsByType) => {
//   return http.get(APIMAIN_BASE + "/getOrganizationsByType", params);
// };

// 根据组织ID获取组织信息
export const getOrganizationByIdApi = (organizationId: string) => {
  return http.get<Organization.ResOrganization>(API_BASE + `/getOrganizationById?organizationId=${organizationId}`);
};

// 根据用户 ID 查找其所属组织，并返回排除该组织后的所有组织列表
export const getOrganizationsExceptUserOrgApi = (userId: string) => {
  return http.get<Organization.ResOrganization[]>(API_BASE + `/organization/except/${userId}`);
};

// 根据用户 ID 查找其所属组织，并返回尚未与之绑定的所有组织列表
export const getUnboundOrganizationsApi = (userId: string) => {
  return http.get<Organization.ResOrganization[]>(API_BASE + `/organization/unbound/${userId}`);
};

// 根据用户 ID 查找其所属组织，并返回与该组织绑定的所有组织列表
export const getBoundOrganizationsByUserIdApi = (userId: string) => {
  return http.get<Organization.ResOrgRelation[]>(API_BASE + `/organization/bound/${userId}`);
};

// 创建组织关联关系（绑定供应商）
export const bindOrganizationApi = (params: { 
  userId: string; 
  parentOrganizationId: string; 
  parentCategory: number 
}) => {
  return http.post(API_BASE + "/organization/relation", params);
};

// 更新组织关联供应商类型
export const updateOrganizationCategoryApi = (params: { 
  userId: string; 
  parentOrganizationId: string; 
  parentCategory: number 
}) => {
  return http.put(API_BASE + "/organization/relation/category", params);
};

// 删除组织关联关系
export const deleteOrganizationRelationApi = (params: { 
  userId: string; 
  parentOrganizationId: string 
}) => {
  return http.post(API_BASE + "/organization/relation/delete", params);
};

// 更新组织信息
export const editOrganizationApi = (params: { 
  id: number; 
  supplierName?: string;
  organizationAddress?: string;
  organizationIntro?: string;
  contactName?: string; 
  contactEmail?: string; 
  contactPhone?: string 
}) => {
  return http.post(API_BASE + "/editOrganization", params);
};