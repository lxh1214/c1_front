// 工艺路线模块
export namespace ProcessRoute {
  export interface ProcessRouteDetail {
    processId: string;
    processName: string;
    sortOrder: number;
    isOutsource: boolean;
  }

  export interface ResProcessRoute {
    id: string;
    name: string;
    description: string;
    organizationId: string;
    details?: ProcessRouteDetail[];
  }

  export interface ReqCreateProcessRoute {
    name: string;
    description: string;
    organizationId: string;
  }

  export interface ReqUpdateProcessRoute {
    id: string;
    name?: string;
    description?: string;
  }
}
