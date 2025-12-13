import { API_BASE } from "@/api/config/servicePort";
import http from "@/api/index";
import type { StepNavigation, ProductTree, MultiProcess, Material } from "@/api/interface";

/**
 * @name 步骤导航管理模块
 */

// 注意：getProjectRangeApi 已经在 project.ts 中定义，这里不再重复定义
// 如果需要，可以从 project.ts 中导入

// 获取项目外协工艺详情（用于判断是否有外协工艺）
export const getProjectMultiProcessDetailsApi = (params: StepNavigation.ReqGetProjectMultiProcessDetails) => {
  return http.get<MultiProcess.MultiProcessDetail[]>(API_BASE + "/getProjectMultiProcessDetails", params);
};

// 获取产品树结构（用于判断一级节点是否有外购材料）
export const getTreeByProductIdApi = (params: StepNavigation.ReqGetTreeByProductId) => {
  return http.post<ProductTree.ResProduct_Tree>(
    API_BASE + `/getTreeByProductId?productId=${params.productId}`,
    {
      userId: params.userId
    }
  );
};

// 根据产品ID获取材料列表（用于 structureTree.vue）
export const getMaterialsByProductIdApi = (params: StepNavigation.ReqGetMaterialsByProductId) => {
  return http.post<Material.ResMaterial[]>(
    API_BASE + `/getMaterialsByProductId?productId=${params.productId}&projectId=${params.projectId}`,
    {
      userId: params.userId
    }
  );
};

