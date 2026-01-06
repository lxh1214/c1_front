// ? 系统全局字典

/**
 * @description：排放因子类型（已废弃，请使用 emissionStageType）
 * @deprecated
 */
export const factorType = [
  { label: "电能", value: 1 },
  { label: "水能", value: 2 },
  { label: "天然气", value: 3 },
  { label: "柴油", value: 4 },
  { label: "煤炭", value: 5 },
  { label: "乙炔", value: 6 }
];

/**
 * @description：排放阶段
 */
export const emissionStageType = [
  { label: "上游排放", value: 1 },
  { label: "使用阶段排放", value: 2 }
];

/**
 * @description：因子单位
 */
export const unitType = [
  { label: "kgCO2eq/kWh", value: 1 },
  { label: "kgCO2eq/Nm³", value: 2 },
  { label: "kgCO2eq/kg", value: 3 },
  { label: "kgCO2eq/L", value: 4 },
  { label: "kgCO2eq/m³", value: 5 },
  { label: "kgCO2eq/km", value: 6 },
  { label: "kgCO2eq/t", value: 7 }
];

/**
 * @description：所属地域
 */
export const regionType = [
  { label: "北京", value: 1 },
  { label: "天津", value: 2 },
  { label: "河北", value: 3 },
  { label: "山西", value: 4 },
  { label: "内蒙古", value: 5 },
  { label: "辽宁", value: 6 },
  { label: "吉林", value: 7 },
  { label: "黑龙江", value: 8 },
  { label: "上海", value: 9 },
  { label: "江苏", value: 10 },
  { label: "浙江", value: 11 },
  { label: "安徽", value: 12 },
  { label: "福建", value: 13 },
  { label: "江西", value: 14 },
  { label: "山东", value: 15 },
  { label: "河南", value: 16 },
  { label: "湖北", value: 17 },
  { label: "湖南", value: 18 },
  { label: "广东", value: 19 },
  { label: "广西", value: 20 },
  { label: "海南", value: 21 },
  { label: "重庆", value: 22 },
  { label: "四川", value: 23 },
  { label: "贵州", value: 24 },
  { label: "云南", value: 25 },
  { label: "陕西", value: 26 },
  { label: "甘肃", value: 27 },
  { label: "青海", value: 28 },
  { label: "宁夏", value: 29 },
  { label: "新疆", value: 30 },
  { label: "未知", value: 31 },
  { label: "中国", value: 32 },
  { label: "其他", value: 33 }
];

/**
 * @description：部件类型
 */
export const materialType = [
  { label: "零件", value: "1" },
  { label: "部件", value: "2" },
  { label: "原材料", value: "3" }
];

/**
 * @description：来源类型
 */
export const sourceType = [
  { label: "自制", value: 1 },
  { label: "外购", value: 2 }
];

/**
 * @description：输出类型
 */
export const outputType = [
  { label: "废气", value: 1 },
  { label: "废水", value: 2 },
  { label: "固废", value: 3 }
];

/**
 * @description：输入类型
 */
export const inputType = [
  { label: "电能", value: 1 },
  { label: "水能", value: 2 },
  { label: "天然气", value: 3 },
  { label: "柴油", value: 4 },
  { label: "煤炭", value: 5 },
  { label: "乙炔", value: 6 }
];

/**
 * @description：输入输出单位类型
 */
export const IOUnitType = [
  { label: "kWh", value: 1 },
  { label: "Nm³", value: 2 },
  { label: "kg", value: 3 },
  { label: "L", value: 4 },
  { label: "m³", value: 5 },
  { label: "km", value: 6 },
  { label: "t", value: 7 }
];
/**
 * @description：用户性别
 */
export const genderType = [
  { label: "男", value: 1 },
  { label: "女", value: 2 }
];

/**
 * @description：用户状态
 */
export const userStatus = [
  { label: "启用", value: 1, tagType: "success" },
  { label: "禁用", value: 0, tagType: "danger" }
];

/**
 * @description：产品类型
 */
export const productType = [
  { label: "装配产品", value: 1 },
  { label: "原子产品", value: 2 }
];

/**
 * @description：单位类型
 */
export const referenceFlowUnitType = [
  { label: "件", value: 1 },
  { label: "台", value: 2 },
  { label: "g", value: 3 },
  { label: "kg", value: 4 },
  { label: "t", value: 5 },
  { label: "mm²", value: 6 },
  { label: "cm²", value: 7 },
  { label: "m²", value: 8 },
  { label: "m³", value: 9 },
  { label: "L", value: 10 }
];

/**
 * @description：项目状态
 */
export const projectStatus = [
  { label: "待核算", value: 1, tagType: "info" },
  { label: "核算中", value: 2, tagType: "warning" },
  { label: "已完成", value: 3, tagType: "success" }
];

/**
 * @description：供应商类别
 */
export const supplierCategory = [
  { label: "零部件供应商", value: 1 },
  { label: "原材料供应商", value: 2 },
  { label: "服务供应商", value: 3 }
];