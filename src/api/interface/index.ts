// 用户响应参数
export namespace User {
  // 接收后端来的用户信息
  export interface ResUser {
    id: string;
    userName: string;
    password: string;
    /**所属企业编号 */
    companyID: string;
    /**用户端类型 main(总厂)/sub(分厂)/admin/guest 等 */
    clientType: string;
  }
  // 获取用户activeProjectId响应
  export interface ResActiveProjectId {
    activeProjectId: number | null;
  }
}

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

//工序管理模块
export namespace Process {
  export interface ResProcess {
    id: string; // ID
    processId: string; // 工序ID
    processName: string; // 工序名称
    equipmentId?: string; // 设备名称
    description: string; // 描述
    isTransport?: number; // 工序类型 0=非运输 1=运输
    createTime: string; // 创建时间
  }

  // 新增工序请求参数
  export interface ReqCreateProcess {
    processId: string; // 工序编号
    processName: string; // 工序名称
    description: string; // 描述
    isTransport?: number; // 工序类型 0=非运输 1=运输
    createTime?: string; // 创建时间
  }

  // 编辑工序请求参数
  export interface ReqUpdateProcess {
    id: string; // 唯一标识
    processId: string; // 工序编号
    processName: string; // 工序名称
    description: string; // 描述
    isTransport?: number; // 工序类型 0=非运输 1=运输
    createTime?: string; // 创建时间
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

//设备管理模块
export namespace Equipment {
  export interface ResEquipment {
    id: string; // 唯一标识
    equipmentId: string; // 设备编号
    equipmentName: string; // 设备名称
    ratedPower: number; // 额定功率
    functionDescription: string; // 功能描述
    safetyInstructions: string; // 操作文本
    createTime?: string; // 创建时间
    owner?: string;
  }

  // 获取所有设备列表请求参数
  export interface ReqGetAllEquipments {
    userId: number; // 用户ID
  }

  // 新增设备请求参数
  export interface ReqCreateEquipment {
    userId: number; // 用户ID
    equipmentId: string; // 设备序列号
    equipmentName: string; // 设备名称
    ratedPower: number; // 额定功率
    functionDescription: string; // 功能描述
    safetyInstructions: string; // 操作文本
  }

  // 编辑设备请求参数
  export interface ReqUpdateEquipment {
    id: string; // 唯一标识
    equipmentId?: string; // 设备序列号（可选）
    equipmentName: string; // 设备名称
    ratedPower: number; // 额定功率
    functionDescription: string; // 功能描述
    safetyInstructions: string; // 操作文本
  }

  // 删除设备请求参数
  export interface ReqDeleteEquipment {
    id: string; // 唯一标识
  }
}

//碳排因子管理模块
export namespace EmissionFactor {
  export interface ResEmissionFactor {
    id?: number; // 唯一标识
    factorCode: string; // 因子编号
    factorLabel: string; // 因子名称
    emissionStage: number; // 排放阶段
    factorValue: number; // 因子数值
    factorUnit: number; // 因子单位
    region: number; // 地区
    source: string; // 数据来源
    dataYear: string; // 数据时间(年份)
    createTime?: string; // 创建时间
  }

  // 新增碳排因子请求参数
  export interface ReqCreateFactor {
    factorLabel: string; // 因子名称
    emissionStage: number; // 排放阶段
    factorValue: number; // 因子数值
    region: number; // 地区
    factorUnit: number; // 因子单位
    source: string; // 数据来源
    dataYear: string; // 数据时间(年份)
    createTime?: string; // 创建时间
  }

  // 编辑碳排因子请求参数
  export interface ReqUpdateFactor {
    // id: string; // 唯一标识
    factorCode: string; // 因子编号
    factorLabel: string; // 因子名称
    emissionStage: number; // 排放阶段
    factorValue: number; // 因子数值
    region: number; // 地区
    factorUnit: number; // 因子单位
    source: string; // 数据来源
  }

  // 删除碳排因子请求参数
  export interface ReqDeleteFactor {
    factorCode: string; // 因子编号
  }
}

//碳排因子选择模块
export namespace FactorSelect {
  // 从后端读取的因子信息
  export interface FlowFactorInfo {
    inputType: number; 
    materialId: number | null; 
    materialName: string | null; 
    // 上游因子信息
    upstreamFactorId: number | null; // 上游因子ID
    upstreamFactorValue: number | null; // 上游因子数值
    upstreamFactorUnit: number | null; // 上游因子单位
    upstreamFactorLabel: string | null; // 上游因子名称
    // 使用阶段因子信息
    usePhaseFactorId: number | null; // 使用阶段因子ID
    usePhaseFactorValue: number | null; // 使用阶段因子数值
    usePhaseFactorUnit: number | null; // 使用阶段因子单位
    usePhaseFactorLabel: string | null; // 使用阶段因子名称
  }
  // 流因子数据结构
  export interface FlowFactor {
    inputType?: number; 
    materialId?: number | null;
    materialName?: string | null;
    upstreamFactor: number | null; 
    usePhaseFactor: number | null; 
  }

  // 因子信息（用于后端）
  export interface FactorInfo {
    factorCode: string; // 因子编号
    factorValue: number; // 因子数值
    factorUnitCode: number; // 因子单位代码
  }

  // 流因子选择数据（保存到本地存储）
  export interface FlowFactorSelection {
    projectCode: string; // 项目编号
    flows: Array<{
      inputType?: number; 
      materialId?: number | null; 
      upstreamFactor: FactorInfo | null; // 上游因子信息
      usePhaseFactor: FactorInfo | null; // 使用阶段因子信息
    }>;
  }

  // 批量更新输入节点因子请求参数
  export interface ReqUpdateInputNodeFactors {
    projectId: number;
    inputType?: number | null; 
    materialId?: number | null; 
    emissionFactorId: number | null; 
    factorType: "upstream" | "usePhase"; 
  }
}

// 供应商管理模块
export namespace Supplier {
  // 后端供应商完整参数
  export interface ResSupplier {
    id: string; // 唯一标识
    supplierLicense: string; // 供应商营业执照编号
    supplierName: string; // 供应商名称
    organizationAddress?: string; // 组织地址
    organizationIntro?: string; // 组织介绍
    contactName: string; // 联系人姓名
    contactEmail: string; // 联系人邮箱
    contactPhone: string; // 联系人电话
    createTime?: string; // 创建时间
    clientType?: string; // 客户端类型
    supplierCategory?: number; // 供应商类别：1=零部件供应商，2=原材料供应商，3=服务供应商
    publicKey?: string; // 公钥信息
  }
  // 删除供应商链接请求参数
  export interface ReqDeleteSupplierRelation {
    parentCompanyID: number;
    companyID: number;
  }
  // 获取除自身外所有供应商请求参数
  export interface ReqGetAllSuppliersExceptUserId {
    userId: number;
    ifSubCompany: boolean;
  }
  // 获取该用户所属的，还未与自己绑定父子关系的sub/externel类型供应商请求参数
  export interface ReqGetBoundSuppliersByUserId {
    userId: number;
  }
  export interface ReqGetSuppliersByType {
    parentCompanyId: number | null;
  }
}

// 产品管理模块
export namespace Product {
  export interface ResProduct {
    id: string; // 产品唯一标识
    productId: string; // 产品编号
    productType:number; //产品类型
    productName: string; // 产品名称
    description: string; // 产品描述
    createTime?: string; // 创建时间
    treeId: string; //对应的产品结构树id
    owner?: string;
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

// 产品管理模块
export namespace MultiProcess {
  export interface ResMultiProcess {
    id: number; // 复合工艺唯一标识
    multiName: string; // 复合工艺名称
    description: string; // 复合工艺描述
    owner?: number;
  }

  // 外协工艺PCF请求项（new）
  export interface MultiProcessItem {
    multiProcessId: string;
    multiProcessName: string;
    status: number;
    PCF?: number;
  }

  // 项目外协工艺详情（new）
  export interface MultiProcessDetail {
    multiProcessId: string;
    multiProcessName: string;
    sources: Array<{
      source: string; // "product" 或 "material"
      materialId?: number;
      materialName?: string;
    }>;
  }
}

//产品结构树
export namespace ProductTree {
  // 定义边的接口
  export interface Edge {
    source: number; // 边的起点节点号
    target: number; // 边的终点节点号
    quantityValue?: number; // 每个零部件的数量值
    quantityUnit?: number; // 数量单位编号
  }
  export interface Node {
    id: number; // 物料ID
    materialName: string; // 物料名称
    sourceType: number; // 来源类型，1自制，2外购
  }
  export interface NodeLocation {
    index: number;
    x: number;
    y: number;
  }

  // 定义响应数据的接口，其中包含树的标识符和根节点
  export interface ResProduct_Tree {
    productName: string; // 产品名称
    edge: Edge[]; // 边数组
    node: Node[]; // 节点详细数据
  }
}

//材料结构树
export namespace MaterialTree {
  // 定义边的接口
  export interface Edge {
    source: number; // 边的起点节点号
    target: number; // 边的终点节点号
    quantityValue?: number; // 每个零部件的数量值
    quantityUnit?: number; // 数量单位编号
  }
  export interface Node {
    id: number; // 物料ID
    materialName: string; // 物料名称
    sourceType: number; // 来源类型，1自制，2外购
  }
  export interface NodeLocation {
    index: number;
    x: number;
    y: number;
  }

  // 定义响应数据的接口，其中包含树的标识符和根节点
  export interface ResMaterial_Tree {
    rootName: string; // 产品名称
    edge: Edge[]; // 边数组
    node: Node[]; // 节点详细数据
  }
}

/**物料管理模块接口 */
export namespace Material {
  export interface ResMaterial {
    id: number; // 物料唯一标识
    materialName: string; // 物料名称
    owner: number;
    /**1零件，2部件，3原材料 */
    materialType: number;
    /**1自制，2外购 */
    sourceType: number;
    processIds?: string[]; // 关联的工艺流程ID数组
    createTime?: string; // 创建时间+
    pcfValue?: number; // 物料对应的PCF值
    /**0：未申请，1：正在审核，2：审核通过，3：审核失败 */
    status?: number;
  }

  export interface ReqGetAllMaterials {
    userId: number;
    sourceType: string | number;
  }
}

/**物料管理模块接口 */
export namespace Project {
  export interface outPCF {
    /**project中涉及到的外购物料id（material编号） */
    outMaterialID: string;
    PCF: number;
    /**0：未申请，1：正在审核，2：审核通过，3：审核失败 */
    status: number;
  }
  export interface ResProject {
    /**项目唯一标识 */
    id: string;
    /**用户编号 */
    userName: string;
    /**产品编号 */
    productId: string;
    /**项目批次号 */
    batchNo: string;
    /**项目开始时间 */
    projectStart: string;
    /**项目结束时间 */
    projectEnd: string;
    /**项目总碳足迹 */
    totalPCF?: number;
    /**外购产品对应PCF序列 */
    outPCFs: outPCF[];
    /**项目状态：1待核算 2核算中 3已完成 */
    status?: number;
  }
  export interface ReqGetProjectsList {
    userId: number;
  }
  // 新建项目请求参数
  export interface ReqCreateProject {
    productId: number;
    projectStart: string | undefined;
    projectEnd: string | undefined;
    batchNo: string | undefined;
    userId: number;
  }
}

/**数据请求记录接口 */
export namespace PCFrequest {
  export interface ResPCFrequest {
    /**请求唯一标识 */
    id: string;
    /**请求发起方编号 */
    startUser: string;
    /**请求接收方编号 */
    endUser: string;
    /**该数据请求对应的项目编号 */
    projectId: string;
    /**申请获取PCF的外购产品MPpair编号 */
    MPpairId: string;
    /**申请时间 */
    requestTime: string;
    /**1代表接受，2代表拒绝 */
    status?: number;
  }
}

/**材料与产品的对应关系 */
export namespace MPpair {
  export interface ResMPpair {
    /**请求唯一标识 */
    id: string;
    /**材料id */
    materialId: string;
    /**产品id */
    productId: string;
  }
}

// 分配数据模块
export namespace Allocation {
  export interface AllocationRequest {
    totalEnergy: TotalEnergy; // 总能耗
    organizationLayer: OrganizationLayer;
    productionLineLayer: ProductionLineLayer;
    productLayer: ProductLayer;
    equipmentLayer: EquipmentLayer;
  }

  export interface TotalEnergy {
    waterUsage?: string | null;
    electricityUsage?: string | null;
    gasUsage?: string | null;
    oilUsage?: string | null;
  }

  export interface OrganizationLayer {
    method: "预估能耗" | "专家意见" | null;
    parameters: {
      productionEnergy?: string | null;
      officeEnergy?: string | null;
      expertPercentage: number;
    };
  }

  export interface ProductionLineLayer {
    method: "产品产量" | "专家意见" | null;
    parameters: {
      productQuantity?: string | null;
      totalProductQuantity?: string | null;
      expertPercentage: number;
    };
  }

  export interface ProductLayer {
    method: "产品产量" | "产品生产时长" | null; // 选择的分配方法
    parameters: {
      // 产量相关参数
      productQuantity?: string | null; // 产品产量
      totalProductQuantity?: string | null; // 所有产品产量
      // 生产时长相关参数
      productProcessingTime?: string | null; // 产品加工时长
      totalProcessingTime?: string | null; // 产品总加工时长
    };
  }

  // 修改设备层的数据结构
  export interface EquipmentData {
    equipmentId: number | string; // 设备ID
    equipmentName: string | null; // 设备名称
    estimatedEnergy: string | null; // 设备预计能耗
    totalEstimatedEnergy: string | null; // 所有设备预计能耗
  }

  export interface EquipmentLayer {
    method: "预估能耗" | null; // 选择的分配方法
    equipmentList: EquipmentData[]; // 设备列表
  }

  // 分配数据主结构
  export interface AllocationList {
    projectId: string; // 碳足迹项目ID
    processNames: string[]; // 存储所有需要分配的工艺名称
    totalEnergy: TotalEnergy; // 整体项目的总能耗
    organizationLayer: OrganizationLayer; // 组织层数据
    productionLineLayer: ProductionLineLayer; // 产线层数据
    productLayer: ProductLayer; // 产品层数据
    equipmentLayer: EquipmentLayer; // 设备层数据
  }

  // 分配方案数据结构
  export interface AllocationParamSolution {
    id: number;
    solutionName: string;
    organizationId: number;
    startLayer: number;
    organizationLayerMethod: number;
    organizationLayerProportion: number;
    directLayerMethod: number;
    directLayerProportion: number;
    productionLineLayerMethod: number;
    productionLineLayerProportion: number;
    equipmentLayerMethod: number;
    equipmentLayerProportion: number;
  }

  export interface ReqCreateAllocationParam {
    userId: number;
    solutionName: string;
    startLayer: number;
    organizationLayerMethod: number;
    organizationLayerProportion: number;
    directLayerMethod: number;
    directLayerProportion: number;
    productionLineLayerMethod: number;
    productionLineLayerProportion: number;
    equipmentLayerMethod: number;
    equipmentLayerProportion: number;
  }

  export interface ReqUpdateAllocationParam {
    id: number;
    solutionName: string;
    startLayer: number;
    organizationLayerMethod: number;
    organizationLayerProportion: number;
    directLayerMethod: number;
    directLayerProportion: number;
    productionLineLayerMethod: number;
    productionLineLayerProportion: number;
    equipmentLayerMethod: number;
    equipmentLayerProportion: number;
  }
}

//清单分析工艺流程建模
export namespace FlowChart {
  // 主流程图数据结构
  export interface ResFlowChart {
    projectId: string; // 项目ID
    objectId: string; // 对象ID
    objectType: string; // 1物料 2产品
    nodes: FlowChartNode[]; // 流程图节点数组
  }
  export interface FlowChartNode {
    nodeId: string; // 流程图节点ID
    process: Process.ResProcess; // 工艺流程数据
    equipmentName: string; // 设备名称
    inputNodes: InputNode[]; // 输入类型的节点信息
    outputNodes: OutputNode[]; // 输出类型的节点信息
  }

  // 输入类型的节点
  export interface InputNode {
    inputConsumption?: number; // 输入消耗量
    inputUnit?: number; // 输入单位
    inputType: number; // 输入类型（水电气油）
    inputCategory?: number; // 输入大类（1=能耗、2=水耗、3=原辅材料消耗）
    consumableName?: string; // 原辅材料名称
    dataSource: string; // 数据来源
    inputPCF?: number;
  }

  // 输出类型的节点
  export interface OutputNode {
    outputName: string; // 输出名称
    outputType: number; // 输出类型（固液气）
    outputConsumption?: number; // 输出消耗量
    outputUnit?: number; // 输出单位
    outputPCF?: number;
  }
}

//基础数据管理产品工艺流程节点返回格式
export namespace ProcessNode {
  export interface ProcessNode {
    productId: string; // 流程图对应的产品id
    productName: string; // 流程图对应的产品名称
    nodes: Node[]; // 工艺节点列表
  }

  export interface Node {
    nodeId: string; // 工艺节点ID
    order?: number; // 节点顺序
    process: Process.ResProcess; // 工艺信息
    equipment?: Equipment.ResEquipment; // 设备信息
    materials: Material.ResMaterial[]; // 物料信息
  }
}

// 能耗分配模块
export namespace EnergyAllocation {
  export interface EnergyAllocationRequest {
    // 能耗分配请求
    projectId: string; // 项目ID
    processName: string; // 工艺名称
  }
  export interface AllocationInput {
    inputType: number; // 输入类型
    inputConsumption: string; // 能耗值
    inputUnit: number; // 单位
  }

  export interface EnergyAllocationResponse {
    // 能耗分配响应
    processName: string; // 工艺名称
    allocationInput: AllocationInput[]; // 输入能耗分配
  }
}

//目标与范围模块
export namespace PurposeScope {
  export interface PurposeScopeData {
    /** 项目唯一标识 */
    projectId: string;
    /** 项目名称 */
    projectName: string;
    /** 项目目的 */
    purpose: string;
    /** 产品编号 */
    productId: string;
    /** 产品标识 */
    id: string;
    /** 产品名称 */
    productName: string;
    /** 系统边界 */
    systemBoundary: string;
    /** 功能单元 */
    functionalUnit: string;
    /** 数据采集时间 */
    dataCollectionTime: string[];
    /** 碳足迹核算依据 */
    accountingBasis: string;
    /** 碳足迹核算方法 */
    accountingMethod: string;
    /** 数据采集原则 */
    dataPrinciple: string;
    /** 数据质量 */
    dataQuality: string;
  }
  export interface ResGetPurposeScopeDataById {
    /** 项目唯一标识 */
    projectId: string;
    /** 项目名称 */
    projectName: string;
    /** 项目目的 */
    purpose: string;
    /** 产品编号 */
    productId: string;
    /** 产品标识 */
    id: string;
    /** 产品名称 */
    productName: string;
    /** 系统边界 */
    systemBoundary: string;
    /** 功能单元 */
    functionalUnit: string;
    /** 数据采集时间 */
    dataCollectionTime: string;
    /** 碳足迹核算依据 */
    accountingBasis: string;
    /** 碳足迹核算方法 */
    accountingMethod: string;
    /** 数据采集原则 */
    dataPrinciple: string;
    /** 数据质量 */
    dataQuality: string;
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

// 步骤导航配置模块（new）
export namespace StepNavigation {
  // 导航配置接口
  export interface NavigationConfig {
    projectRange: string; // 项目范围，如 "从大门到大门"
    hasMultiProcess: boolean; // 是否有外协工艺
    hasAllocation: boolean; // 是否有分配节点
    hasFirstLevelOutMaterials: boolean; // 一级节点是否有外购材料
  }

  // 获取项目外协工艺详情请求参数
  export interface ReqGetProjectMultiProcessDetails {
    projectId: string | number;
  }

  // 获取产品树结构请求参数
  export interface ReqGetTreeByProductId {
    productId: number;
    userId: number;
  }

  // 根据产品ID获取材料列表请求参数
  export interface ReqGetMaterialsByProductId {
    productId: number;
    projectId: string | number;
    userId: number;
  }
}

// 工艺碳排放清单模块
export namespace ProcessCarbonEmission {
  // 输入节点的碳排放数据
  // export interface FlowChartNode {
  //   nodeId: string; // 流程图节点ID
  //   process: Process.ResProcess; // 工艺流程数据
  //   equipmentName: string; // 设备名称
  //   inputNodes: InputNode[]; // 输入类型的节点信息
  //   outputNodes: OutputNode[]; // 输出类型的节点信息
  // }

  // // 输入类型的节点
  // export interface InputNode {
  //   inputConsumption: number; // 输入消耗量
  //   inputUnit: number; // 输入单位
  //   inputType: number; // 输入类型（水电气油）
  //   inputCategory?: number; // 输入大类（1=能耗、2=水耗、3=原辅材料消耗）
  //   consumableName?: string; // 原辅材料名称
  //   dataSource: string; // 数据来源
  //   inputPCF?: number;
  // }

  // // 输出类型的节点
  // export interface OutputNode {
  //   outputName: string; // 输出名称
  //   outputType: number; // 输出类型（固液气）
  //   outputConsumption: number; // 输出消耗量
  //   outputUnit: number; // 输出单位
  //   outputPCF?: number;
  // }
  // // 工艺碳排放清单主结构
  // export interface ProcessCarbonEmission {
  //   projectId: string; // 项目ID
  //   objectId: string; // 对象ID
  //   nodes: FlowChartNode[]; // 节点列表
  // }
  // 流程图列表项（new）
  export interface FlowChartListItem {
    projectId: number;
    objectId: string;
    objectType: string;
    objectName: string;
    nodes: Array<{
      nodeId: string;
      process: {
        processName: string;
      };
      equipments?: Array<{ equipmentId: number; ratio?: number }>;
      equipmentName: string;
      inputNodes?: Array<{
        inputType: number;
        inputConsumption: number;
        inputUnit: number;
        dataSource: string;
        equipmentId?: number;
      }>;
      outputNodes?: Array<{
        outputName: string;
        outputConsumption: number;
        outputUnit: number;
        equipmentId?: number;
      }>;
    }>;
  }
}

// 自制碳排放源分析模块
export namespace SelfMadeEmission {
  export interface ResSelfMadeEmission {
    projectId: string; // 项目ID
    processId: string; // 工序编号
    processName: string; // 工序名称
    emissions: string; // 碳排放源描述
  }
}

// 装配流程模块
export namespace AssemblyProcess {
  export interface ResAssemblyProcess {
    id: string;
    productId: string;
    processIds?: string[]; // 关联的工艺流程ID数组
  }
}

// PCF 报告接口：后端真实返回结构
export namespace PcfReport {
  // 外购件PCF值返回结构
  export interface CarbonEmissionsSubValue {
    PCFvalue: string;
  }
  /**
   * 原材料获取阶段碳排放源列表（从摇篮到大门）
   * purchasedEmissionList
   */
  export interface PurchasedEmissionItem {
    materialName: string;     // 原材料名称
    dataSource: string;       // 数据来源
    carbonFootprint: number;  // 碳排放（kg CO2 eq）
    amount: number;           // 原材料数量
    unit: number;             // 原材料单位（代码）
    ratio: number;            // 百分比
  }

  /**
   * 产品制造阶段碳排放识别列表
   * purchEmissionList
   */
  export interface PurchEmissionItem {
    emissionSourceName: number;  // 碳排放源名称（input_type，前端映射）
    carbonFootprint: number;     // 总碳足迹
    emissionValue: number;       // 碳排因子用量
    ratio: number;               // 排放占比
  }

  /**
   * 产品制造阶段数据采集表
   * purchDataCollection
   */
  export interface PurchDataCollectionItem {
    sourceName: number;       // 碳排放源 code（前端字典映射成名称）
    materialName: string;     // 所属零部件 / 物料名称
    processName: string;      // 所属工序
    amount: number;           // 数量
    unit: number;             // 单位 code（前端字典映射）
    dataSource: string;       // 数据来源
  }

  // 碳排因子列表项
  export interface EmissionFactorItem {
    factorName: string;   // 因子名称
    factorValue: number;  // 因子数值
    factorUnit: number;   // 单位
    dataSource: string;   // 数据来源
  }

  /**
   * 后端返回的整份 PCF 报告数据结构
   */
  export interface ReportData {
    // 基本信息
    productName: string;
    organizationName: string;
    organizationIntro?: string; // 组织介绍
    date: string;             // 日期
    systemBoundary: string;   // 系统边界（从摇篮到大门 / 从摇篮到坟墓）

    startDate: string;        // 起始日期
    endDate: string;          // 结束日期
    batchNo: string;          // 批次号

    address: string;                    // 地址
    legalRepresentative: string;        // 法定联系人
    authorizedContact: string;          // 授权人(联系人)
    contactPhone: string;               // 联系电话
    productModel: string;               // 产品编号

    // 目的 & 范围
    purpose: string;          // 项目目的
    functionalUnit: string;   // 功能单位
    dataPrinciple: string;    // 数据取舍原则
    dataQuality: string;      // 数据质量要求
    productDescription: string; // 产品描述

    // 结果摘要
    totalPCF: number;         // 总碳足迹（kg CO2 eq）

    topProcessName: string;   // 所有工艺中碳排最高的过程名称
    topProcessRate: number;   // 最大贡献工艺占比（建议用 number，前端格式化成 %）

    purchasedTopName: string; // 原材料阶段最大贡献过程名称
    purchasedTopRate: number; // 原材料阶段最大贡献过程占比

    topStageName: string;   // 碳排最高的阶段名称"原材料获取或产品制造"
    topStageRate: number;   // 最大贡献阶段占比（建议用 number，前端格式化成 %）
    topStageCarbon: number; // 最大贡献阶段碳排（kg CO2 eq）

    rawMaterialCarbonFootprint: number; // 原材料阶段碳足迹
    rawMaterialPercentage: number;      // 原材料阶段占比
    manufacturingCarbonFootprint: number; // 生产制造阶段碳足迹
    manufacturingPercentage: number;      // 生产制造阶段占比

    // 列表数据
    purchasedEmissionList?: PurchasedEmissionItem[]; // 原材料碳排放源列表
    purchEmissionList?: PurchEmissionItem[];         // 制造阶段碳排放识别列表
    purchDataCollection?: PurchDataCollectionItem[]; // 制造阶段数据采集表
    emissionFactorList?: EmissionFactorItem[];       // 碳排因子列表

    // 判断字段
    isCradleToGrave: 0 | 1;       // 是否从摇篮到坟墓
    showComponentColumn: 0 | 1;   // 是否显示"所属零部件"列

  }
}

export namespace ProductLayer {
  export interface ResProductLayer {
    id: number;
    productLayerName: string;
    organizationId: number;
    description: string;
  }

  export interface ResProduct {
    id: number;
    productId: string;
    productName: string;
    productType: number;
    description: string;
  }
}
