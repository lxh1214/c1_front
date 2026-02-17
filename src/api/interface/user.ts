export namespace User {
  // 接收后端来的用户信息
  export interface ResUser {
    id: string;
    userName: string;
    telephone: string;
    organizationId: string;
    organizationName: string;
    isSupplychainManager: boolean;
  }
  // 获取用户activeProjectId响应
  export interface ResActiveProjectId {
    activeProjectId: number | null;
  }
}