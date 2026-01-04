import { PcfReport } from "@/api/interface/index";
import { inputType, IOUnitType, unitType, referenceFlowUnitType } from "@/utils/serviceDict";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
// @ts-expect-error - docxtemplater-image-module-free 
import ImageModule from "docxtemplater-image-module-free";
import * as echarts from "echarts";

/** 格式化后的 purchDataCollection 项 */
export type FormattedPurchDataCollectionItem = Omit<
  PcfReport.PurchDataCollectionItem,
  "sourceName" | "unit"
> & {
  sourceName: string;
  unit: string;
};

/** 格式化后的 emissionFactorList 项 */
export type FormattedEmissionFactorItem = Omit<
  PcfReport.EmissionFactorItem,
  "factorUnit"
> & {
  factorUnit: string;
};

/** 格式化后的 purchasedEmissionList 项 */
export type FormattedPurchasedEmissionItem = Omit<
  PcfReport.PurchasedEmissionItem,
  "unit"
> & {
  unit: string;
};

export interface PcfReportImages {
  purchasedEmissionBar?: string; // 原材料获取阶段柱状图（ECharts base64）
  purchEmissionBar?: string; // 产品制造阶段柱状图（ECharts base64）
  emissionPie?: string; // 阶段对比饼图（ECharts base64）
  assemblyProcessPic?: string; // 装配流程图（流程工序图，base64）
}

export const formatEmissionFactorList = (
  data: PcfReport.EmissionFactorItem[]
): FormattedEmissionFactorItem[] => {
  const unitTypeMap = new Map(unitType.map(item => [item.value, item.label]));
  
  return data.map(item => ({
    factorName: item.factorName,
    factorValue: item.factorValue,
    factorUnit: unitTypeMap.get(item.factorUnit) || String(item.factorUnit),
    dataSource: item.dataSource
  }));
};

export const formatPurchasedEmissionList = (
  data: PcfReport.PurchasedEmissionItem[]
): FormattedPurchasedEmissionItem[] => {
  const referenceFlowUnitTypeMap = new Map(referenceFlowUnitType.map(item => [item.value, item.label]));
  const ioUnitTypeMap = new Map(IOUnitType.map(item => [item.value, item.label]));
  
  return data.map(item => {
    // 优先使用 referenceFlowUnitType（用于 outmaterial），如果找不到则使用 IOUnitType（用于 inputnode）
    let unitStr = referenceFlowUnitTypeMap.get(item.unit);
    if (!unitStr) {
      unitStr = ioUnitTypeMap.get(item.unit) || String(item.unit);
    }
    
    return {
      materialName: item.materialName,
      dataSource: item.dataSource,
      carbonFootprint: item.carbonFootprint,
      amount: item.amount,
      unit: unitStr,
      ratio: Number(item.ratio.toFixed(2))
    };
  });
};

/** 格式化后的 purchEmissionList 项 */
export type FormattedPurchEmissionItem = Omit<
  PcfReport.PurchEmissionItem,
  "emissionSourceName"
> & {
  emissionSourceName: string;
};

export const formatPurchEmissionList = (
  data: PcfReport.PurchEmissionItem[]
): FormattedPurchEmissionItem[] => {
  return data.map(item => {
    // 将 emissionSourceName 从 number 转换为 string（使用 inputType 字典映射）
    const sourceType = inputType.find(type => type.value === item.emissionSourceName);
    const emissionSourceNameStr = sourceType ? sourceType.label : String(item.emissionSourceName);
    
    return {
      emissionSourceName: emissionSourceNameStr,
      carbonFootprint: item.carbonFootprint,
      emissionValue: item.emissionValue,
      ratio: Number(item.ratio.toFixed(2))
    };
  });
};

export const formatPurchDataCollection = (
  data: PcfReport.PurchDataCollectionItem[]
): FormattedPurchDataCollectionItem[] => {
  return data.map(item => {
    const sourceType = inputType.find(type => type.value === item.sourceName);
    const sourceNameStr = sourceType ? sourceType.label : "";

    const unitType = IOUnitType.find(type => type.value === item.unit);
    const unitStr = unitType ? unitType.label : "";

    return {
      sourceName: sourceNameStr,
      materialName: item.materialName,
      processName: item.processName,
      amount: item.amount,
      unit: unitStr,
      dataSource: item.dataSource
    };
  });
};

/** 把 0/1 转成 boolean */
function toBool(flag: 0 | 1 | boolean | undefined | null): boolean {
  return flag === 1 || flag === true;
}

function createHiddenContainer(width: number, height: number): HTMLDivElement {
  const container = document.createElement("div");
  container.style.width = `${width}px`;
  container.style.height = `${height}px`;
  container.style.position = "absolute";
  container.style.left = "-9999px";
  container.style.top = "-9999px";
  document.body.appendChild(container);
  return container;
}

/** 销毁图表和容器 */
function destroyChart(chart: echarts.ECharts | null, container: HTMLDivElement) {
  if (chart) chart.dispose();
  if (container.parentNode) {
    container.parentNode.removeChild(container);
  }
}

/** 工艺流程图的统一布局常量（生成图与 getSize 共用） */
const FLOW_CHART_WIDTH = 400;
const FLOW_NODE_WIDTH = 180;
const FLOW_NODE_HEIGHT = 34;
const FLOW_TOP_MARGIN = 40;
const FLOW_BOTTOM_MARGIN = 40;
const FLOW_NODE_GAP = 70;

/** 柱状图通用数据结构约束 */
type BarItemLike = { materialName: string; carbonFootprint: any };

async function generateEmissionBarChart<T extends BarItemLike>(
  list: T[],
  width?: number,
  height?: number
): Promise<string> {
  if (!list || list.length === 0) return "";

  const container = createHiddenContainer(width || 1200, height || 400);
  let chart: echarts.ECharts | null = null;

  try {
    chart = echarts.init(container);

    const option: echarts.EChartsOption = {
      animation: false,
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" }
      },
      grid: {
        left: "3%",
        right: "10%",
        bottom: "15%",
        containLabel: true
      },
      xAxis: {
        type: "category",
        data: list.map(item => item.materialName),
        axisLabel: {
          interval: 0,
          rotate: 45,
          fontSize: 12
        }
      },
      yAxis: {
        type: "value",
        name: "kgCO2eq",
        nameLocation: "middle",
        nameGap: 40
      },
      series: [
        {
          type: "bar",
          barWidth: "45px",
          data: list.map(item => item.carbonFootprint),
          itemStyle: {
            color: "#C5D8FF",
            borderRadius: [12, 12, 0, 0]
          },
          emphasis: {
            itemStyle: { color: "#6B9DFE" }
          },
          label: {
            show: true,
            position: "top",
            formatter: "{c} kgCO2eq"
          }
        }
      ]
    };

    chart.setOption(option);

    return chart.getDataURL({
      type: "png",
      pixelRatio: 2,
      backgroundColor: "#fff"
    });
  } catch (error) {
    console.error("生成柱状图失败:", error);
    return "";
  } finally {
    destroyChart(chart, container);
  }
}

/** 原材料获取阶段柱状图 */
async function generatePurchasedEmissionBarChart(
  purchasedEmissionList: PcfReport.PurchasedEmissionItem[]
): Promise<string> {
  return generateEmissionBarChart(purchasedEmissionList);
}

/** 产品制造阶段柱状图 */
async function generatePurchEmissionBarChart(
  purchEmissionList: PcfReport.PurchEmissionItem[]
): Promise<string> {
  const chartData = purchEmissionList.map(item => {
    const sourceType = inputType.find(type => type.value === item.emissionSourceName);
    const materialName = sourceType ? sourceType.label : String(item.emissionSourceName);
    
    return {
      materialName: materialName,
      carbonFootprint: item.carbonFootprint
    };
  });
  
  if (chartData.length === 0) return "";
  return generateEmissionBarChart(chartData, 1450, 400);
}

/** 生成排放饼图（原材料获取阶段与产品制造阶段） */
async function generateEmissionPieChart(
  purchasedEmissionList: PcfReport.PurchasedEmissionItem[],
  purchEmissionList: PcfReport.PurchEmissionItem[]
): Promise<string> {
  let purchasedPCF = 0;
  if (Array.isArray(purchasedEmissionList)) {
    purchasedEmissionList.forEach(item => {
      purchasedPCF += parseFloat(String(item.carbonFootprint || 0));
    });
  }

  let manufacturingPCF = 0;
  if (Array.isArray(purchEmissionList)) {
    purchEmissionList.forEach(item => {
      manufacturingPCF += parseFloat(String(item.carbonFootprint || 0));
    });
  }

  if (purchasedPCF === 0 && manufacturingPCF === 0) return "";

  const container = createHiddenContainer(800, 400);
  let chart: echarts.ECharts | null = null;

  try {
    chart = echarts.init(container);

    const pieData = [
      { name: "原材料获取阶段", value: purchasedPCF },
      { name: "产品制造阶段", value: manufacturingPCF }
    ];

    const option: echarts.EChartsOption = {
      animation: false,
      tooltip: {
        trigger: "item",
        formatter: "{b}: {c} kgCO₂eq ({d}%)"
      },
      legend: {
        orient: "horizontal",
        bottom: "5%"
      },
      series: [
        {
          type: "pie",
          radius: ["40%", "70%"],
          center: ["50%", "50%"],
          label: {
            show: true,
            position: "outside",
            formatter: "{b}: {c} kgCO₂eq ({d}%)"
          },
          data: pieData,
          emphasis: {
            itemStyle: { color: "#6B9DFE" }
          }
        }
      ]
    };

    chart.setOption(option);

    const base64 = chart.getDataURL({
      type: "png",
      pixelRatio: 2,
      backgroundColor: "#fff"
    });

    return base64;
  } catch (error) {
    console.error("生成饼图失败:", error);
    return "";
  } finally {
    destroyChart(chart, container);
  }
}

/** 根据工序串生成自上而下的竖直流程图（矩形节点+箭头） */
export async function generateProcessFlowChart(
  processName: string
): Promise<string> {
  if (!processName || !processName.trim()) return "";

  const steps = processName
    .split("→")
    .map(s => s.trim())
    .filter(Boolean);

  if (!steps.length) return "";

  const CHART_HEIGHT =
    FLOW_TOP_MARGIN +
    FLOW_BOTTOM_MARGIN +
    steps.length * FLOW_NODE_HEIGHT +
    (steps.length - 1) * FLOW_NODE_GAP;

  const container = createHiddenContainer(FLOW_CHART_WIDTH, CHART_HEIGHT);

  let chart: echarts.ECharts | null = null;

  try {
    chart = echarts.init(container);

    const centerX = FLOW_CHART_WIDTH / 2;

    const mainNodes = steps.map((name, index) => {
      const y =
        FLOW_TOP_MARGIN +
        FLOW_NODE_HEIGHT / 2 +
        index * (FLOW_NODE_HEIGHT + FLOW_NODE_GAP);
      return {
        id: `node-${index}`,
        name,
        x: centerX,
        y,
        symbol: "roundRect",
        symbolSize: [FLOW_NODE_WIDTH, FLOW_NODE_HEIGHT],
        label: {
          show: true,
          color: "#00695c",
          fontSize: 12
        },
        itemStyle: {
          borderColor: "#26a69a",
          borderWidth: 1,
          color: "#e0f2f1"
        }
      };
    });

    const links = steps.slice(0, -1).map((_, index) => ({
      source: `node-${index}`,
      target: `node-${index + 1}`
    }));

    const arrowNodes: any[] = [];
    const ARROW_SIZE = 12; // 箭头大小
    const GAP_TO_NODE = 2; // 箭头尖端距离下面节点的间隙

    for (let i = 0; i < steps.length - 1; i++) {
      const downNode = mainNodes[i + 1];

      const yBottom = downNode.y - FLOW_NODE_HEIGHT / 2;
      const arrowY = yBottom - ARROW_SIZE / 2 - GAP_TO_NODE;

      arrowNodes.push({
        id: `arrow-${i}`,
        name: "",
        x: centerX,
        y: arrowY,
        symbol: "triangle",
        symbolSize: ARROW_SIZE,
        symbolRotate: 180,
        itemStyle: {
          color: "#26a69a",
          borderWidth: 0
        },
        label: { show: false },
        z: 10
      });
    }

    const option = {
      animation: false,
      tooltip: { show: false },
      series: [
        {
          type: "graph",
          layout: "none",
          data: [...mainNodes, ...arrowNodes],
          links,
          roam: false,
          label: { position: "inside" },
          lineStyle: {
            color: "#26a69a",
            width: 2,
            curveness: 0
          }
        }
      ]
    };

    chart.setOption(option);

    const base64 = chart.getDataURL({
      type: "png",
      pixelRatio: 2,
      backgroundColor: "#ffffff"
    });

    return base64;
  } catch (error) {
    console.error("生成流程图失败:", error);
    return "";
  } finally {
    destroyChart(chart, container);
  }
}

/**
 * 传入后端返回的 PCF 报告数据，套用 ProjectReport.docx 模板并触发下载
 * @param report PCF 报告数据
 * @param images 可选的图片数据（如果不提供，将根据 report 数据自动生成图表）
 */
export async function exportPcfWord(
  report: PcfReport.ReportData,
  images?: PcfReportImages
) {
  try {
    // 1. 拉取模板文件
    const templateUrl = new URL(
      "../assets/docx/ProjectReport.docx",
      import.meta.url
    ).href;
    const resp = await fetch(templateUrl);
    if (!resp.ok) {
      throw new Error(`无法加载模板文件: ${resp.status} ${resp.statusText}`);
    }
    const arrayBuffer = await resp.arrayBuffer();

    // 2. 生成图表（如果 images 中提供了，优先使用；否则自动生成）
    let purchasedEmissionBarBase64 = images?.purchasedEmissionBar || "";
    if (
      !purchasedEmissionBarBase64 &&
      report.purchasedEmissionList &&
      report.purchasedEmissionList.length > 0
    ) {
      purchasedEmissionBarBase64 = await generatePurchasedEmissionBarChart(
        report.purchasedEmissionList
      );
    }

    let purchEmissionBarBase64 = images?.purchEmissionBar || "";
    if (!purchEmissionBarBase64 && report.purchEmissionList && report.purchEmissionList.length > 0) {
      purchEmissionBarBase64 = await generatePurchEmissionBarChart(report.purchEmissionList);
    }

    let emissionPieBase64 = images?.emissionPie || "";
    if (!emissionPieBase64) {
      emissionPieBase64 = await generateEmissionPieChart(
        report.purchasedEmissionList || [],
        report.purchEmissionList || []
      );
    }

    // 装配流程图：只能由外部传入（已经在 index.vue 生成）
    const assemblyProcessPicBase64 = images?.assemblyProcessPic || "";

    // 3. 配置 ImageModule
    const imageModule = new ImageModule({
      getImage(tagValue: string) {
        const base64 = tagValue.replace(/^data:image\/\w+;base64,/, "");
        const binaryStr = atob(base64);
        const len = binaryStr.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }
        return bytes;
      },
      // 根据占位符名称动态计算尺寸，保持原始比例
      getSize(img: unknown, tagValue: string, tagName: string) {
        if (tagName === "assemblyProcessPic") {
          // 由于 processName 已被删除，使用默认尺寸
          // 如果需要从其他地方获取工序信息，可以后续修改
          const DEFAULT_WIDTH = 260;
          const DEFAULT_HEIGHT = 300;
          return [DEFAULT_WIDTH, DEFAULT_HEIGHT];
        }
     
        // emissionPie 
        if (tagName === "emissionPie") {
          return [600, 300]; 
        }
        return [640, 280];
      }
    });

    // 4. 创建 Docxtemplater 实例
    const zip = new PizZip(arrayBuffer);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      modules: [imageModule]
    });

    // 格式化 purchDataCollection 数据
    const formattedPurchDataCollection = formatPurchDataCollection(
      report.purchDataCollection || []
    );

    // 格式化 emissionFactorList 数据
    const formattedEmissionFactorList = formatEmissionFactorList(
      report.emissionFactorList || []
    );

    // 格式化 purchasedEmissionList 数据
    const formattedPurchasedEmissionList = formatPurchasedEmissionList(
      report.purchasedEmissionList || []
    );

    // 格式化 purchEmissionList 数据
    const formattedPurchEmissionList = formatPurchEmissionList(
      report.purchEmissionList || []
    );

    const docData = {
      // ==== 基本信息 ====
      productName: report.productName,
      organizationName: report.organizationName,
      organizationIntro: report.organizationIntro,
      date: report.date,
      systemBoundary: report.systemBoundary,
      startDate: report.startDate,
      endDate: report.endDate,
      batchNo: report.batchNo,
      address: report.address || "",
      legalRepresentative: report.legalRepresentative || "",
      authorizedContact: report.authorizedContact || "",
      contactPhone: report.contactPhone || "",
      productModel: report.productModel || "",
      purpose: report.purpose,
      functionalUnit: report.functionalUnit,
      dataPrinciple: report.dataPrinciple,
      dataQuality: report.dataQuality,
      productDescription: report.productDescription,

      // ==== 结果摘要 ====
      totalPCF: report.totalPCF,
      topProcessName: report.topProcessName,
      topProcessRate: Number(report.topProcessRate.toFixed(2)),
      purchasedTopName: report.purchasedTopName,
      purchasedTopRate: Number(report.purchasedTopRate.toFixed(2)),
      topStageName: report.topStageName,
      topStageRate: Number(report.topStageRate.toFixed(2)),
      topStageCarbon: report.topStageCarbon,

      rawMaterialCarbonFootprint: report.rawMaterialCarbonFootprint,
      rawMaterialPercentage: Number(report.rawMaterialPercentage.toFixed(2)),
      manufacturingCarbonFootprint: report.manufacturingCarbonFootprint,
      manufacturingPercentage: Number(report.manufacturingPercentage.toFixed(2)),

      // ==== 列表 ====
      purchasedEmissionList: formattedPurchasedEmissionList,
      purchEmissionList: formattedPurchEmissionList,
      purchDataCollection: formattedPurchDataCollection,
      emissionFactorList: formattedEmissionFactorList,

      // 判断字段
      isCradleToGrave: toBool(report.isCradleToGrave),
      showComponentColumn: toBool(report.showComponentColumn),

      // ==== 图片 ====
      purchasedEmissionBar: purchasedEmissionBarBase64,
      purchEmissionBar: purchEmissionBarBase64,
      emissionPie: emissionPieBase64,
      assemblyProcessPic: assemblyProcessPicBase64
    };
    console.log("docData", docData);
    // 渲染
    doc.render(docData);

    // 生成 blob 并触发下载
    const out = doc.getZip().generate({
      type: "blob",
      mimeType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    });

    const blobUrl = URL.createObjectURL(out);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `${
      report.date || "报告"
    }_${report.productName || "产品"}_碳足迹报告.docx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error("导出 Word 文档失败:", error);
    throw error;
  }
}
