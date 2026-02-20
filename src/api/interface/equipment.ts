export namespace Equipment {
  export interface ResEquipment {
    id: string; // 设备编码
    equipmentName: string; // 设备名称
    organizationId: string; // 设备所属组织ID
    organizationName: string; // 设备所属组织名称
    manufacturer: string; // 设备制造商名称
    ratedPower: number; // 额定功率
    workingPower: number; // 工作功率
    idlePower: number; // 待机功率
    capacity: number; // 设备容量
    functionDescription: string; // 功能描述
    createTime: string; // 创建时间
  }
    export interface ReqCreateEquipment {
    equipmentName: string; // 设备名称
    organizationId: string; // 设备所属组织ID
    manufacturer: string; // 设备制造商名称
    ratedPower: number; // 额定功率
    workingPower: number; // 工作功率
    idlePower: number; // 待机功率
    capacity: number; // 设备容量
    functionDescription: string; // 功能描述
  }

  export interface ReqUpdateEquipment {
    id: string; // 唯一标识
    equipmentName: string; // 设备名称
    organizationId: string; // 设备所属组织ID
    manufacturer: string; // 设备制造商名称
    ratedPower: number; // 额定功率
    workingPower: number; // 工作功率
    idlePower: number; // 待机功率
    capacity: number; // 设备容量
    functionDescription: string; // 功能描述
  }

  export interface ReqDeleteEquipment {
    id: string; // 唯一标识
  }

  export interface ReqGetEquipmentsByOrg {
    organizationId: string;
  }
}