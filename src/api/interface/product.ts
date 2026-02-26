// 产品管理模块
export namespace Product {
  export interface ResProduct {
    id: string; // 产品唯一标识
    productName: string; // 产品名称
    organizationId: string; // 组织ID
    productType: number; // 产品类型：1.装配产品 2.原子产品
    description: string; // 产品描述
    createTime: string; // 创建时间
  }

  // 获取产品列表请求参数
  export interface ReqGetAllProducts {
    userId: number;
  }

  // 删除产品请求参数
  export interface ReqDeleteProduct {
    id: string | number;
  }

  // 根据项目ID获取产品信息请求参数
  export interface ReqGetProductByProjectId {
    userId: number;
  }

    // 获取目标公司所有产品，排除掉当前用户所属公司已使用的产品请求参数
  export interface ReqGetTargetCompanyProductsExceptCurrentUser {
    currentUserId: number;
    targetCompanyId: number;
  }
}