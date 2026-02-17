export namespace Material {
  // 接收后端来的材料信息
  export interface ResMaterial {
    id: string;
    materialName: string;
    organizationId: string;
    organizationName: string;
    isSelfmade: boolean;
    description: string;
    createTime: string;
  }

  export interface ReqCreateMaterial {
    materialName: string;
    organizationId: string;
    isSelfmade: boolean;
    description?: string;
  }
}