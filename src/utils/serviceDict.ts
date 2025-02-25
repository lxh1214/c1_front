// ? 系统全局字典

/**
 * @description：排放因子类型
 */
export const factorType = [
  { label: "电能", value: 1 },
  { label: "水能", value: 2 },
  { label: "天然气", value: 3 },
  { label: "柴油", value: 4 }
];

/**
 * @description：因子单位
 */
export const unitType = [
  { label: "kgCO2eq/kWh", value: 1 },
  { label: "kgCO2eq/Nm³", value: 2 },
  { label: "kgCO2eq/kg", value: 3 },
  { label: "kgCO2eq/L", value: 4 },
  { label: "kgCO2eq/m³", value: 5 }
];

/**
 * @description：所属地域
 */
export const regionType = [
  { label: "北京", value: 1 },
  { label: "上海", value: 2 },
  { label: "广州", value: 3 },
  { label: "深圳", value: 4 },
  { label: "未知", value: 5 },
  { label: "中国", value: 6 },
  { label: "其他", value: 7 }
];

/**
 * @description：部件类型
 */
export const materialType = [
  { label: "零件", value: 1 },
  { label: "部件", value: 2 },
  { label: "原材料", value: 3 }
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
  { label: "柴油", value: 4 }
];

/**
 * @description：输入输出单位类型
 */
export const IOUnitType = [
  { label: "kWh", value: 1 },
  { label: "Nm³", value: 2 },
  { label: "kg", value: 3 },
  { label: "L", value: 4 },
  { label: "m³", value: 5 }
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
