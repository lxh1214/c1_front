//工序管理模块
export namespace Process {
  export interface ResProcess {
    id: string; // 工序编码
    processName: string; // 工序名称
    organizationId: string; // 厂家ID
    organizationName?: string; // 厂家名称
    isOutsource: boolean; // 是否外协
    description: string; // 描述
    createTime: string; // 创建时间
  }

  // 新增工序请求参数
  export interface ReqCreateProcess {
    processName: string; // 工序名称
    organizationId: string; // 厂家ID
    isOutsource: boolean; // 是否外协
    description: string; // 描述
  }

  // 编辑工序请求参数
  export interface ReqUpdateProcess {
    id: string; // 唯一标识
    processName: string; // 工序名称
    description: string; // 描述
    isOutsource: boolean; // 是否外协
  }

  // 删除工序请求参数
  export interface ReqDeleteProcess {
    id: string; // 唯一标识
  }

  // 批量删除工序请求参数
  export interface ReqBatchDeleteProcesses {
    ids: string[]; // 唯一标识数组
  }
}