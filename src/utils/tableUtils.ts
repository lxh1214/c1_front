import { IOUnitType, inputType } from "./serviceDict";
import type { Product } from "@/api/interface";

/**
 * 表格行类型（与 UnitProcessTable 组件保持一致）
 */
export interface TableRow {
  activity: string; // 生产活动（对象名）
  processName: string; // 单元过程名称（工序名）
  details: any[]; // 子表数据
  // 合并辅助
  activityStart?: boolean;
  activitySpan?: number;
  processStart?: boolean;
  processSpan?: number;
}

/**
 * 子表行类型
 */
export interface DetailRow {
  rowType: "category" | "item" | "empty";
  io: "输入" | "输出" | "——";
  name: string; // 分类名或明细名
  consumption?: string; // 消耗量
  unit?: string;
  equipment?: string;
  sampling?: string;
  source?: string;
  carbonFootprint?: string | number;
  ioNodeId?: string; // 输入输出节点的 nodeId
  id?: number; // 数据库中的 ID (flow_chart_input_node.id 或 flow_chart_output_node.id)
}

/**
 * 类型定义
 */
export type IO = "输入" | "输出";
export type BucketKeyIn = "energy" | "water" | "material";
export type BucketKeyOut = "air" | "liquid" | "solid";

/**
 * 输入分类映射
 */
export const INPUT_CATEGORY_MAP: Record<number, { catKey: BucketKeyIn; catLabel: string }> = {
  1: { catKey: "energy", catLabel: "能源输入" },
  2: { catKey: "water", catLabel: "水资源输入" },
  3: { catKey: "material", catLabel: "原辅材料输入" }
};

/**
 * 输出分类映射
 */
export const OUTPUT_CATEGORY_MAP: Record<number, { catKey: BucketKeyOut; catLabel: string }> = {
  1: { catKey: "air", catLabel: "空气排放（废气）" },
  2: { catKey: "liquid", catLabel: "液体排放（废液）" },
  3: { catKey: "solid", catLabel: "固体排放（废弃物）" }
};

/**
 * 创建字典映射 Map
 * @param dict 字典数组，格式为 { label: string, value: number }[]
 * @returns Map<number, string>
 */
export function createLabelMap(dict: Array<{ label: string; value: number }>): Map<number, string> {
  return new Map(dict.map(i => [i.value, i.label]));
}

/**
 * 获取单位标签 Map（基于 IOUnitType）
 */
export function getUnitLabelMap(): Map<number, string> {
  return createLabelMap(IOUnitType);
}

/**
 * 获取输入类型标签 Map（基于 inputType）
 */
export function getInputTypeLabelMap(): Map<number, string> {
  return createLabelMap(inputType);
}

/**
 * 消耗量显示：0 或空 => ""（表格会显示"——"）
 * @param v 消耗量值
 * @returns 字符串形式的消耗量，空值返回空字符串
 */
export function toDisplay(v: number | string | undefined | null): string {
  if (v === undefined || v === null || v === "") return "";
  const num = Number(v);
  if (isNaN(num) || num === 0) return "";
  return String(num);
}

/**
 * 单位ID转标签：传入单位ID，返回单位名；为 0/空则返回空串（表格会显示"——"）
 * 合并了原来的 getUnitLabel 和 unitIdToLabel 功能
 * @param id 单位ID
 * @param unitLabelMap 单位映射 Map，默认使用 IOUnitType
 * @returns 单位标签
 */
export function unitIdToLabel(id?: number | string, unitLabelMap?: Map<number, string>): string {
  if (id === undefined || id === null || Number(id) === 0) return "";
  const unitValue = typeof id === "string" ? parseInt(id, 10) : id;
  const map = unitLabelMap || getUnitLabelMap();
  return map.get(unitValue) || "";
}

/**
 * 获取单位标签（保留以兼容旧代码，内部调用 unitIdToLabel）
 * @param unitValue 单位值
 * @param unitLabelMap 单位映射 Map，默认使用 IOUnitType
 * @returns 单位标签
 */
export function getUnitLabel(unitValue: number, unitLabelMap?: Map<number, string>): string {
  return unitIdToLabel(unitValue, unitLabelMap);
}

/**
 * 获取输入类型名称
 * @param inputTypeValue 输入类型值
 * @param inputTypeLabelMap 输入类型映射 Map，默认使用 inputType
 * @returns 输入类型名称
 */
export function getInputTypeName(inputTypeValue: number, inputTypeLabelMap?: Map<number, string>): string {
  const map = inputTypeLabelMap || getInputTypeLabelMap();
  return map.get(inputTypeValue) || "未知类型";
}

/**
 * 解析输入项名称：能源/水资源走 inputType 字典，材料走 consumableName
 * @param inp 输入项对象
 * @param inputTypeLabelMap 输入类型映射 Map，默认使用 inputType
 * @returns 输入项名称
 */
export function resolveInputName(inp: any, inputTypeLabelMap?: Map<number, string>): string {
  const inputCategory = inp.inputCategory ?? inp.InputCategory;
  if (inputCategory === 1 || inputCategory === 2) {
    const inputType = inp.inputType ?? inp.InputType;
    return getInputTypeName(inputType, inputTypeLabelMap);
  }
  return inp.consumableName || inp.ConsumableName || "原辅材料";
}

/**
 * 将 buckets 刷到 details
 * @param details 详情数组（会被修改）
 * @param inBuckets 输入 buckets
 * @param outBuckets 输出 buckets
 */
export function flushBucketsToDetails(
  details: DetailRow[],
  inBuckets: Record<BucketKeyIn, DetailRow[]>,
  outBuckets: Record<BucketKeyOut, DetailRow[]>
): void {
  (
    [
      { key: "energy", label: "能源输入" },
      { key: "water", label: "水资源输入" },
      { key: "material", label: "原辅材料输入" }
    ] as const
  ).forEach(({ key, label }) => {
    const items = inBuckets[key];
    if (items.length) {
      details.push({ rowType: "category", io: "输入", name: label }, ...items);
    }
  });

  (
    [
      { key: "air", label: "空气排放（废气）" },
      { key: "liquid", label: "液体排放（废液）" },
      { key: "solid", label: "固体排放（废弃物）" }
    ] as const
  ).forEach(({ key, label }) => {
    const items = outBuckets[key];
    if (items.length) {
      details.push({ rowType: "category", io: "输出", name: label }, ...items);
    }
  });
}

/**
 * 构建一条明细项
 * @param io 输入/输出
 * @param name 名称
 * @param consumption 消耗量
 * @param unitLabel 单位标签
 * @param equipmentId 设备ID
 * @param equipmentNameMap 设备名称映射
 * @param sampling 取样程序表述
 * @param source 数据来源
 * @returns DetailRow
 */
export function makeDetailItem(
  io: IO,
  name: string,
  consumption?: string,
  unitLabel?: string,
  equipmentId?: number,
  equipmentNameMap?: Record<number, string>,
  sampling?: string,
  source?: string,
  id?: number
): DetailRow {
  return {
    rowType: "item",
    io,
    name,
    consumption: consumption || "",
    unit: unitLabel || "",
    equipment: equipmentId && equipmentNameMap ? equipmentNameMap[equipmentId] || "" : "",
    sampling: sampling || "",
    source: source || "",
    id
  };
}

/**
 * 构建单个节点的详细信息（用于 index.vue、selfMadeEmission.vue 和 dataResults.vue）
 * @param node 节点数据
 * @param equipmentNameMap 设备名称映射
 * @param unitLabelMap 单位标签映射
 * @param inputTypeLabelMap 输入类型标签映射
 * @param options 选项配置
 * @returns DetailRow[]
 */
export function buildDetailsForNode(
  node: any,
  equipmentNameMap: Record<number, string>,
  unitLabelMap: Map<number, string>,
  inputTypeLabelMap: Map<number, string>,
  options?: {
    /** 是否兼容大小写字段名（默认 false） */
    caseInsensitive?: boolean;
    /** 是否包含碳足迹字段（默认 false） */
    includeCarbonFootprint?: boolean;
  }
): DetailRow[] {
  const details: DetailRow[] = [];
  const inBuckets: Record<BucketKeyIn, DetailRow[]> = { energy: [], water: [], material: [] };
  const outBuckets: Record<BucketKeyOut, DetailRow[]> = { air: [], liquid: [], solid: [] };

  const caseInsensitive = options?.caseInsensitive ?? false;
  const includePCF = options?.includeCarbonFootprint ?? false;

  // 输入 - 兼容大小写
  const inputNodes = caseInsensitive ? node.inputNodes || node.InputNodes || [] : node.inputNodes || [];

  inputNodes.forEach((inp: any) => {
    const inputCategory = caseInsensitive ? inp.inputCategory ?? inp.InputCategory ?? 1 : inp.inputCategory ?? 1;
    const { catKey } = INPUT_CATEGORY_MAP[inputCategory] || { catKey: "energy" };
    const name = resolveInputName(inp, inputTypeLabelMap);
    const inputConsumption = caseInsensitive ? inp.inputConsumption ?? inp.InputConsumption : inp.inputConsumption;
    const baseStr = toDisplay(inputConsumption);
    const dataSource = caseInsensitive ? inp.dataSource || inp.DataSource || "" : inp.dataSource || "";
    const consumption = baseStr && dataSource === "分配获取" ? `${baseStr}（总消耗量）` : baseStr;
    const inputUnit = caseInsensitive ? inp.inputUnit ?? inp.InputUnit : inp.inputUnit;
    const unitLabel = unitIdToLabel(inputUnit, unitLabelMap);
    const equipmentId = caseInsensitive ? inp.equipmentId || inp.EquipmentId || 0 : inp.equipmentId || 0;
    const samplingNote = caseInsensitive ? inp.samplingNote || inp.SamplingNote || "" : inp.samplingNote || "";
    const id = caseInsensitive ? inp.id || inp.Id : inp.id;

    const detailItem = makeDetailItem("输入", name, consumption, unitLabel, equipmentId, equipmentNameMap, samplingNote, dataSource, id);
    if (inp.ioNodeId) {
      detailItem.ioNodeId = inp.ioNodeId;
    }

    // 如果需要包含碳足迹，从原始节点数据中获取
    if (includePCF) {
      detailItem.carbonFootprint = inp.inputPCF || 0;
    }

    inBuckets[catKey].push(detailItem);
  });

  // 输出 - 兼容大小写
  const outputNodes = caseInsensitive ? node.outputNodes || node.OutputNodes || [] : node.outputNodes || [];

  outputNodes.forEach((out: any) => {
    const outputType = caseInsensitive ? out.outputType || out.OutputType || 1 : out.outputType || 1;
    const { catKey, catLabel } = OUTPUT_CATEGORY_MAP[outputType] || { catKey: "air", catLabel: "空气排放（废气）" };
    const name = caseInsensitive ? out.outputName || out.OutputName || catLabel : out.outputName || catLabel;
    const outputConsumption = caseInsensitive ? out.outputConsumption ?? out.OutputConsumption : out.outputConsumption;
    const consumption = toDisplay(outputConsumption);
    const outputUnit = caseInsensitive ? out.outputUnit ?? out.OutputUnit : out.outputUnit;
    const unitLabel = unitIdToLabel(outputUnit, unitLabelMap);
    const equipmentId = caseInsensitive ? out.equipmentId || out.EquipmentId || 0 : out.equipmentId || 0;
    const samplingNote = caseInsensitive ? out.samplingNote || out.SamplingNote || "" : out.samplingNote || "";
    const dataSource = caseInsensitive ? (out as any).dataSource || (out as any).DataSource || "" : (out as any).dataSource || "";
    const id = caseInsensitive ? out.id || out.Id : out.id;

    const detailItem = makeDetailItem("输出", name, consumption, unitLabel, equipmentId, equipmentNameMap, samplingNote, dataSource, id);
    if (out.ioNodeId) {
      detailItem.ioNodeId = out.ioNodeId;
    }

    // 如果需要包含碳足迹，从原始节点数据中获取
    if (includePCF) {
      detailItem.carbonFootprint = out.outputPCF || 0;
    }

    outBuckets[catKey].push(detailItem);
  });

  flushBucketsToDetails(details, inBuckets, outBuckets);
  return details;
}

/**
 * 用接口返回构建表格行数据
 * @param apiData API 返回的数据数组
 * @param getActivityName 获取活动名称的函数
 * @param buildDetailsForNode 构建节点详情的函数
 * @param equipmentNameMap 设备名称映射
 * @param unitLabelMap 单位标签映射
 * @param inputTypeLabelMap 输入类型标签映射
 * @param options 选项配置
 * @returns TableRow[]
 */
export function buildUnitRows(
  apiData: any[],
  getActivityName: (objectName: string, objectType: string) => string,
  buildDetailsForNodeFn: (node: any) => DetailRow[],
  options?: {
    /** 是否进行空数组检查（默认 false） */
    checkEmpty?: boolean;
    /** 对象名称字段名（默认 "objectName"） */
    objectNameField?: string;
  }
): TableRow[] {
  const allRows: TableRow[] = [];
  const checkEmpty = options?.checkEmpty ?? false;
  const objectNameField = options?.objectNameField ?? "objectName";

  if (checkEmpty && (!Array.isArray(apiData) || apiData.length === 0)) {
    return [];
  }
  apiData.forEach((obj: any) => {
    if (!obj) return;

    const objectName = obj[objectNameField] || obj.objectName || obj.objectId || "";
    const activityName = getActivityName(objectName, obj.objectType);
    const nodes = obj.nodes || [];

    if (checkEmpty && nodes.length === 0) return;

    nodes.forEach((node: any) => {
      const processName = node?.process?.processName || "—";
      const details = buildDetailsForNodeFn(node);
      const row: TableRow = {
        activity: activityName,
        processName,
        details
      };

      allRows.push(row);
    });
  });

  if (checkEmpty && allRows.length === 0) {
    return [];
  }
  // 计算合并信息
  calculateMergeInfo(allRows);
  console.log("构建的表格行数据:", allRows);
  return allRows;
}

/**
 * 计算表格行的合并信息
 * 为相同 activity 和 processName 的行添加合并标记
 * 
 * @param rows 表格行数据，会被原地修改添加合并信息
 */
export function calculateMergeInfo(rows: TableRow[]): void {
  let aStart = 0,
    pStart = 0;
  for (let i = 0; i < rows.length; i++) {
    const prev = rows[i - 1];
    const cur = rows[i];

    if (!prev || prev.activity !== cur.activity) {
      if (i > 0) {
        rows[aStart].activityStart = true;
        rows[aStart].activitySpan = i - aStart;
      }
      aStart = i;
    }
    if (!prev || prev.processName !== cur.processName) {
      if (i > 0) {
        rows[pStart].processStart = true;
        rows[pStart].processSpan = i - pStart;
      }
      pStart = i;
    }
  }
  if (rows.length) {
    rows[aStart].activityStart = true;
    rows[aStart].activitySpan = rows.length - aStart;
    rows[pStart].processStart = true;
    rows[pStart].processSpan = rows.length - pStart;
  }
}

// ==================== 表格显示辅助函数 ====================

/**
 * 按输入/输出分割详情数据
 * @param details 详情数组
 * @returns 分组后的块数组
 */
export function splitByIO(details: DetailRow[]) {
  const inRows = details.filter(d => d.io === "输入");
  const outRows = details.filter(d => d.io === "输出");
  const blocks: Array<{ io: "输入" | "输出"; rows: DetailRow[] }> = [];
  if (inRows.length) blocks.push({ io: "输入", rows: inRows });
  if (outRows.length) blocks.push({ io: "输出", rows: outRows });
  return blocks;
}

/**
 * 表格合并函数：按列返回 rowspan/colspan
 * 用于合并生产活动和单元过程名称列
 * @param row 当前行
 * @param columnIndex 列索引（0=生产活动, 1=单元过程名称, 2=单元过程表述）
 * @returns 合并信息
 */
export function spanMethod({ row, columnIndex }: { row: TableRow; columnIndex: number }) {
  if (columnIndex === 0) {
    if (row.activityStart) return { rowspan: row.activitySpan || 1, colspan: 1 };
    return { rowspan: 0, colspan: 0 };
  }
  if (columnIndex === 1) {
    if (row.processStart) return { rowspan: row.processSpan || 1, colspan: 1 };
    return { rowspan: 0, colspan: 0 };
  }
  return { rowspan: 1, colspan: 1 };
}

/**
 * 获取生产活动名称（通用逻辑）
 * @param objectName 对象名称
 * @param objectType 对象类型（"0"=装配，"1"=物料制造，"2"=多产品分配）
 * @param productInfo 产品信息（可选，用于判断产品类型）
 * @param materialList 物料清单（可选，用于查找物料名称）
 * @returns 生产活动名称
 */
export function getActivityName(
  objectName: string,
  objectType: string,
  options?: {
    productInfo?: Product.ResProduct | null;
    materialList?: any[];
    defaultName?: string;
  }
): string {
  const { productInfo, materialList, defaultName = "—" } = options || {};

  // 如果是原子产品（productType === 2），显示"产品名+制造"
  if (productInfo && productInfo.productType === 2) {
    return `${productInfo.productName}制造`;
  }

  // 装配流程（objectType === "0"）
  if (objectType === "0") {
    return objectName || defaultName || "产品装配";
  }

  // 物料制造流程：查找物料名称
  if (materialList && materialList.length > 0) {
    const material = materialList.find((m: any) => m.id === Number(objectName));
    if (material) {
      return `${material.materialName}制造`;
    }
  }

  // 默认：对象名称 + "制造"
  return objectName ? `${objectName}制造` : defaultName;
}

// ==================== 间接PCF相关功能 ====================

/**
 * 间接PCF数据类型
 */
export interface IndirectPCFData {
  electricityUsage: number;
  waterUsage: number;
  gasUsage: number;
  dieselUsage: number;
  electricityPcf: number;
  waterPcf: number;
  gasPcf: number;
  dieselPcf: number;
}

/**
 * 间接能源单位映射（和 dataResults/index 保持一致）
 */
const INDIRECT_UNIT_MAP: Record<"electricity" | "water" | "gas" | "diesel", number> = {
  electricity: 1, // kWh
  water: 5, // m³
  gas: 2, // Nm³
  diesel: 4 // L
};

/**
 * 构建间接PCF的表格行
 * @param indirectData 间接PCF数据
 * @returns 表格行（如果数据有效）或 null
 */
export function buildIndirectPCFRow(indirectData: IndirectPCFData | null): TableRow | null {
  if (!indirectData) return null;

  // 检查是否全为0
  const sum =
    (indirectData.electricityUsage || 0) +
    (indirectData.waterUsage || 0) +
    (indirectData.gasUsage || 0) +
    (indirectData.dieselUsage || 0) +
    (indirectData.electricityPcf || 0) +
    (indirectData.waterPcf || 0) +
    (indirectData.gasPcf || 0) +
    (indirectData.dieselPcf || 0);

  if (!sum) return null;

  const details: DetailRow[] = [];
  const unitLabelMap = getUnitLabelMap();

  // 辅助函数：添加间接能源项
  const pushItem = (io: "输入", name: string, usage: number, unitId: number, pcf: number) => {
    const unitLabel = unitIdToLabel(unitId, unitLabelMap);
    const categoryName = name.includes("水") ? "水资源输入" : "能源输入";
    details.push(
      { rowType: "category", io, name: categoryName }, // 类目行
      {
        rowType: "item",
        io,
        name,
        consumption: usage ? String(usage) : "",
        unit: usage ? unitLabel : "",
        equipment: "",
        sampling: "",
        source: "分配获取",
        carbonFootprint: pcf ? String(pcf) : "0"
      }
    );
  };

  pushItem("输入", "电力", indirectData.electricityUsage, INDIRECT_UNIT_MAP.electricity, indirectData.electricityPcf);
  pushItem("输入", "水能", indirectData.waterUsage, INDIRECT_UNIT_MAP.water, indirectData.waterPcf);
  pushItem("输入", "天然气", indirectData.gasUsage, INDIRECT_UNIT_MAP.gas, indirectData.gasPcf);
  pushItem("输入", "柴油", indirectData.dieselUsage, INDIRECT_UNIT_MAP.diesel, indirectData.dieselPcf);

  // 去掉空分类：如果该分类的明细 usage/pcf 全 0，则不保留该两行
  const cleaned: DetailRow[] = [];
  for (let i = 0; i < details.length; i += 2) {
    const cat = details[i];
    const item = details[i + 1];
    const hasVal = Number(item.consumption || 0) || Number(item.carbonFootprint || 0);
    if (hasVal) cleaned.push(cat, item);
  }

  if (!cleaned.length) return null;

  return {
    activity: "间接生产过程活动",
    processName: "间接生产过程",
    details: cleaned
  };
}

