export namespace Organization {
  // 接收后端来的用户信息
  export interface ResOrganization {
    id: string;
    name: string;
    license: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
  }
  // 组织信息+将该组织定义的类型
  export interface ResOrgRelation extends ResOrganization {
    parentCategory: number;
  }
}