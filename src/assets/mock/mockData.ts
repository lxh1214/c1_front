import { ref } from "vue";

import { Process, Equipment, EmissionFactor, Supplier, Product, Material, Product_Tree } from "@/api/interface";

export const processList = ref<Partial<Process.ResProcess>[]>([
  {
    id: "1",
    processId: "GX001",
    processName: "焊接",
    equipmentId: "1",
    description: "这是一个焊接工序",
    createTime: "2023-12-01 10:00:00"
  },
  {
    id: "2",
    processId: "GX002",
    processName: "装配",
    equipmentId: "2",
    description: "这是一个装配工序",
    createTime: "2023-12-02 11:30:00"
  },
  {
    id: "3",
    processId: "GX003",
    processName: "喷涂",
    equipmentId: "3",
    description: "这是一个喷涂工序",
    createTime: "2023-12-03 14:00:00"
  },
  {
    id: "4",
    processId: "GX004",
    processName: "打磨",
    equipmentId: "4",
    description: "这是一个表面打磨工序，用于提高零件表面光滑度。",
    createTime: "2023-12-04 09:00:00"
  },
  {
    id: "5",
    processId: "GX005",
    processName: "检测",
    equipmentId: "5",
    description: "这是一个质量检测工序，用于确保产品符合要求。",
    createTime: "2023-12-05 16:00:00"
  }
]);

// 设备管理模块
export const equipmentList = ref<Partial<Equipment.ResEquipment>[]>([
  {
    id: "1",
    equipmentId: "EQ001",
    equipmentName: "冲孔机",
    ratedPower: 25,
    functionDescription: "冲孔机用于将原材料安装好后，在动力机驱动下完成冲孔的一种机械设备。",
    safetyInstructions:
      "在操作前，确保设备所有部件处于正常状态，检查冲孔机的电气系统、液压系统、气动系统是否工作正常，确保所有防护装置完好无损。",
    createTime: "2023-12-01 09:00:00"
  },
  {
    id: "2",
    equipmentId: "EQ002",
    equipmentName: "焊接机",
    ratedPower: 50,
    functionDescription: "焊接机器人主要用于金属焊接工序，提升焊接效率和焊接精度。",
    safetyInstructions: "在操作前，确保焊接电流、电压设置正确，检查防护罩和焊接头是否完好无损。",
    createTime: "2023-12-02 10:30:00"
  },
  {
    id: "3",
    equipmentId: "EQ003",
    equipmentName: "涂装设备",
    ratedPower: 35,
    functionDescription: "涂装设备用于对零件表面进行喷涂处理，提高零件的抗腐蚀能力和美观性。",
    safetyInstructions: "在操作前，确保涂料符合工艺要求，检查喷枪、涂料输送系统是否工作正常，确保防护措施到位。",
    createTime: "2023-12-03 14:00:00"
  },
  {
    id: "4",
    equipmentId: "EQ004",
    equipmentName: "数控机床",
    ratedPower: 60,
    functionDescription: "数控机床用于精密加工零件，具有高精度、高效率的特点。",
    safetyInstructions: "操作前检查刀具和工件是否安装牢固，启动前确保润滑系统和冷却系统正常工作。",
    createTime: "2023-12-04 15:45:00"
  },
  {
    id: "5",
    equipmentId: "EQ005",
    equipmentName: "激光切割机",
    ratedPower: 100,
    functionDescription: "激光切割机用于高精度金属切割工序，广泛应用于汽车、航空等领域。",
    safetyInstructions: "确保激光器及光路系统无异常，佩戴防护眼镜，避免直接接触激光束。",
    createTime: "2023-12-05 16:00:00"
  }
]);

// 碳排因子
export const emissionFactorList = ref<Partial<EmissionFactor.ResEmissionFactor>[]>([
  {
    id: "1",
    factorId: "EF001",
    factorName: 1,
    factorValue: 0.5568,
    region: 1,
    factorUnit: 1,
    source: "《生态环境部关于商请提供2018年度省级政府控制温室气体排放目标责任落实情况自评估报告的函》",
    createTime: "2023-12-01 09:00:00"
  },
  {
    id: "2",
    factorId: "EF002",
    factorName: 2,
    factorValue: 0.5992,
    region: 2,
    factorUnit: 2,
    source: "文献数据：国家能源研究院2023年度报告",
    createTime: "2023-12-02 10:30:00"
  },
  {
    id: "3",
    factorId: "EF003",
    factorName: 3,
    factorValue: 2.146,
    region: 3,
    factorUnit: 3,
    source: "第三方机构提供：《中国燃气排放因子研究2023》",
    createTime: "2023-12-03 14:00:00"
  },
  {
    id: "4",
    factorId: "EF004",
    factorName: 4,
    factorValue: 2.86,
    region: 4,
    factorUnit: 2,
    source: "《国家煤炭碳排放研究报告2022》",
    createTime: "2023-12-04 15:45:00"
  }
]);
// 供应商1
export const supplierList = ref<Partial<Supplier.ResSupplier>[]>([
  {
    id: "1",
    supplierLicense: "91330000MA2C3XTC23",
    supplierName: "泰山机械制造有限公司",
    contactName: "张明伟",
    contactEmail: "154324212@qq.com",
    contactPhone: "16575424562",
    createTime: "2023-12-01 09:00:00"
  },
  {
    id: "2",
    supplierLicense: "92320000MA1N3XBQX7",
    supplierName: "精工机电制造集团",
    contactName: "李晓红",
    contactEmail: "635123442@qq.com",
    contactPhone: "12136524526",
    createTime: "2023-12-02 10:30:00"
  },
  {
    id: "3",
    supplierLicense: "93110000MA2F3XEWJ2",
    supplierName: "鑫源机械装备制造厂",
    contactName: "王雪松",
    contactEmail: "12712342@qq.com",
    contactPhone: "15536586562",
    createTime: "2023-12-03 14:00:00"
  },
  {
    id: "4",
    supplierLicense: "94440000MA2P3XDM87",
    supplierName: "广博机械工业股份有限公司",
    contactName: "赵丽娜",
    contactEmail: "18812342@qq.com",
    contactPhone: "16759823596",
    createTime: "2023-12-04 15:45:00"
  },
  {
    id: "5",
    supplierLicense: "95500000MA2R3XJKL4",
    supplierName: "德宝机械制造集团",
    contactName: "孙建军",
    contactEmail: "15723412@qq.com",
    contactPhone: "15459823686",
    createTime: "2023-12-05 16:00:00"
  },
  {
    id: "6",
    supplierLicense: "94120000ODZGDNL4",
    supplierName: "永济钢铁回收处理厂",
    contactName: "张明",
    contactEmail: "89227243@qq.com",
    contactPhone: "13478546211",
    createTime: "2023-12-05 16:01:00"
  }
]);

// 产品列表
export const productList = ref<Partial<Product.ResProduct>[]>([
  {
    id: "1",
    productId: "P001",
    productName: "高压开关柜",
    description: "用于电力系统中高压设备的控制和保护。",
    processIds: ["1", "2"], // 关联的工艺流程ID
    createTime: "2023-12-01 10:00:00",
    treeId: "1" // 关联的产品结构树 ID
  },
  {
    id: "2",
    productId: "P002",
    productName: "中压开关柜",
    description: "适用于电力系统中的中压设备，提供安全稳定的运行保障。",
    processIds: ["3", "4"], // 关联的工艺流程ID
    createTime: "2023-12-02 11:30:00",
    treeId: "2" // 关联的产品结构树 ID
  },
  {
    id: "3",
    productId: "P003",
    productName: "低压开关柜",
    description: "广泛应用于配电系统中的低压设备，支持定制化功能。",
    processIds: ["5"], // 关联的工艺流程ID
    createTime: "2023-12-03 14:00:00",
    treeId: "3" // 关联的产品结构树 ID
  }
]);

// 产品结构树
export const productTree = ref<Partial<Product_Tree.ResProduct_Tree>[]>([
  {
    id: "1",
    treeId: "T001",
    treeType: "2", // 产品结构树类型，1为零部件，2为产品
    tree: {
      index: "-1",
      children: [
        {
          index: "1"
        },
        {
          index: "5"
        },
        {
          index: "2"
        }
      ]
    }
  },
  {
    id: "2",
    treeId: "T002",
    treeType: "1", // 产品结构树类型，1为零部件，2为产品
    tree: {
      index: "-1",
      children: [
        {
          index: "4"
        },
        {
          index: "3"
        }
      ]
    }
  },
  {
    id: "3",
    treeId: "T003",
    treeType: "1", // 产品结构树类型，1为零部件，2为产品
    tree: {
      index: "-1",
      children: [
        {
          index: "6"
        }
      ]
    }
  }
]);

//物料，自制物料需要注明原材料，外购物料需要注明供应商
export const materialList = ref<Partial<Material.ResMaterial>[]>([
  {
    id: "1",
    materialId: "M001",
    materialName: "钢板",
    materialType: 3, // 原材料
    sourceType: 1, // 自制
    createTime: "2023-12-01 10:00:00",
    treeId: "3" // 关联的产品结构树 ID
  },
  {
    id: "2",
    materialId: "M004",
    materialName: "铝合金框架",
    materialType: 2, // 部件
    sourceType: 1, // 自制
    createTime: "2023-12-04 15:00:00",
    treeId: "2" // 关联的产品结构树 ID
  },
  {
    id: "3",
    materialId: "M002",
    materialName: "螺钉",
    supplierId: "1",
    materialType: 1, // 零件
    sourceType: 2, // 外购
    createTime: "2023-12-02 11:30:00"
  },
  {
    id: "4",
    materialId: "M003",
    materialName: "支架",
    supplierId: "2",
    materialType: 2, // 部件
    sourceType: 2, // 外购
    createTime: "2023-12-03 14:00:00"
  },
  {
    id: "5",
    materialId: "M005",
    materialName: "绝缘板",
    supplierId: "3",
    materialType: 3, // 原材料
    sourceType: 2, // 外购
    createTime: "2023-12-05 16:00:00"
  },
  {
    id: "6",
    materialId: "M006",
    materialName: "废钢",
    supplierId: "6",
    materialType: 3, // 部件
    sourceType: 2, // 外购
    createTime: "2023-12-03 18:00:00"
  }
]);
