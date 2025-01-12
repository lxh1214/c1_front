// 请求响应参数（不包含data）
export interface Result {
  code: string;
  msg: string;
}

// 请求响应参数（包含data）
export interface ResultData<T = any> extends Result {
  data: T;
}

// 分页响应参数
export interface ResPage<T> {
  list: T[];
  pageNum: number;
  pageSize: number;
  total: number;
}

// 分页请求参数
export interface ReqPage {
  pageNum: number;
  pageSize: number;
}

// 文件上传模块
export namespace Upload {
  export interface ResFileUrl {
    fileUrl: string;
  }
}

// 登录模块
export namespace Login {
  export interface ReqLoginForm {
    username: string;
    password: string;
  }
  export interface ResLogin {
    access_token: string;
  }
  export interface ResAuthButtons {
    [key: string]: string[];
  }
}

//工艺管理模块
export namespace Process {
  export interface ResProcess {
    id: string; // ID
    processId: string; // 工序ID
    processName: string; // 工序名称
    equipmentId: string; // 设备名称
    description: string; // 描述
    createTime: string; // 创建时间
  }
}

//设备管理模块
export namespace Equipment {
  export interface ResEquipment {
    id: string;
    equipmentId: string; // 设备编号
    equipmentName: string; // 设备名称
    ratedPower: number; // 额定功率
    functionDescription: string; // 功能描述
    safetyInstructions: string; // 操作文本
    createTime?: string; // 创建时间
  }
}

//碳排因子管理模块
export namespace EmissionFactor {
  export interface ResEmissionFactor {
    id: string; // 唯一标识
    factorId: string; // 因子编号
    factorName: number; // 排放因子类型
    factorValue: number; // 因子数值
    factorUnit: number; // 因子单位
    region: number; // 地区
    source: string;
    createTime?: string; // 创建时间
  }
}

// 供应商管理模块
export namespace Supplier {
  export interface ResSupplier {
    id: string; // 唯一标识
    supplierLicense: string; // 供应商营业执照编号
    supplierName: string; // 供应商名称
    contactName: string; // 联系人姓名
    contactEmail: string; // 联系人邮箱
    contactPhone: string; // 联系人电话
    createTime?: string; // 创建时间
  }
}

// 产品管理模块
export namespace Product {
  export interface ResProduct {
    id: string; // 产品唯一标识
    productId: string; // 产品编号
    productName: string; // 产品名称
    description: string; // 产品描述
    processIds: string[]; // 关联的工艺流程ID数组
    createTime?: string; // 创建时间
    treeId: string; //对应的产品结构树id
  }
}

export namespace ProductTree {
  export interface ProductMaterialTree {
    id: string; // 每个树结构的唯一标识
    productId: string; // 对应的产品 ID
    treeNodes: TreeNode[]; // 树形节点数组
  }
  export interface TreeNode {
    id: string; // 节点 ID
    materialId: string; // 物料 ID
    parentId: string | null; // 父节点 ID，根节点为 null
  }
}

// 物料管理模块
export namespace Material {
  export interface ResMaterial {
    id: string; // 物料唯一标识
    materialId: string; // 物料编号
    materialName: string; // 物料名称
    supplierId: string; // 所属供应商
    materialType: number; // 物料类型（零件、部件、原材料）
    sourceType: number; // 来源类型（自制、外购）
    createTime?: string; // 创建时间
  }
}

// 用户管理模块
export namespace User {
  export interface ReqUserParams extends ReqPage {
    username: string;
    gender: number;
    idCard: string;
    email: string;
    address: string;
    createTime: string[];
    status: number;
  }
  export interface ResUserList {
    id: string;
    username: string;
    gender: number;
    user: { detail: { age: number } };
    idCard: string;
    email: string;
    address: string;
    createTime: string;
    status: number;
    avatar: string;
    photo: any[];
    children?: ResUserList[];
  }
  export interface ResStatus {
    userLabel: string;
    userValue: number;
  }
  export interface ResGender {
    genderLabel: string;
    genderValue: number;
  }
  export interface ResDepartment {
    id: string;
    name: string;
    children?: ResDepartment[];
  }
  export interface ResRole {
    id: string;
    name: string;
    children?: ResDepartment[];
  }
}
