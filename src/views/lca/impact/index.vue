<template>
  <div class="impact-container">
    <StepNavigation :steps="steps" :current-step-index="0" @previous="goToPreviousStep" @next="goToNextStep" />

    <UnitProcessTable :table-data="unitRows" title="单元过程数据收集表" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useTabsStore } from "@/stores/modules/tabs";
import StepNavigation from "@/components/StepNavigation/index.vue";
import UnitProcessTable from "@/components/UnitProcessTable/index.vue";
import type { TableRow } from "@/utils/tableUtils";
import {
  buildDetailsForNode,
  buildUnitRows,
  getUnitLabelMap,
  getInputTypeLabelMap,
  getActivityName as getActivityNameUtil
} from "@/utils/tableUtils";
import { getAllEquipmentsApi } from "@/api/modules/equipment";
import { getAllFlowchartsApi } from "@/api/modules/flowchart";
import { getProductByProjectByIdApi } from "@/api/modules/product";
import type { Product, ProcessCarbonEmission } from "@/api/interface";
import { fetchNavigationConfig, getInventoryDataCollectionPreviousPath } from "@/utils/stepNavigation";
const tabStore = useTabsStore();
const route = useRoute();
const router = useRouter();
const steps = ref(["生命周期清单数据收集表", "碳排放因子选择", "碳足迹计算结果"]);

const unitLabelMap = getUnitLabelMap();
const inputTypeLabelMap = getInputTypeLabelMap();

/** —— 数据来源"分配获取"且有量时，追加标记 —— */
// const decorateConsumption = (raw: any) => {
//   const base = raw.inputConsumption ? String(raw.inputConsumption) : "";
//   return raw.dataSource === "分配获取" && Number(raw.inputConsumption) > 0 ? `${base}（总消耗量）` : base;
// };

// 工具函数：localStorage key 管理
const getProjectId = () => String(route.params.projectId || "");
const equipmentNameMap = ref<Record<number, string>>({});
// 产品信息
const productInfo = ref<Product.ResProduct | null>(null);
// 拉取所有设备并建立映射（id -> name）
const fetchEquipments = async () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;

  try {
    const res = await getAllEquipmentsApi({ userId });
    const list = res.data || [];
    list.forEach((item: any) => {
      equipmentNameMap.value[item.id] = item.equipmentName;
    });
  } catch (err) {
    console.error("获取设备列表失败", err);
  }
};

// 获取产品信息
const getProductInfo = async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;
    const res = await getProductByProjectByIdApi({
      projectId: getProjectId(),
      userId
    });
    productInfo.value = res.data || null;
  } catch (error) {
    console.error("获取产品信息失败:", error);
  }
};

// 使用从组件导入的类型
type Row = TableRow;

// 表格数据
const unitRows = ref<Row[]>([]);

// 导航配置（用于计算上一步）
const navigationConfig = ref({
  projectRange: "",
  hasMultiProcess: false,
  hasAllocation: false
});

// 加载导航配置
const loadNavigationConfig = async () => {
  const pid = getProjectId();
  const config = await fetchNavigationConfig(pid);
  navigationConfig.value = config;
};

// 上一步
const goToPreviousStep = async () => {
  const pid = getProjectId();
  await loadNavigationConfig(); // 确保配置已加载

  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);

  const previousPath = getInventoryDataCollectionPreviousPath(navigationConfig.value, pid);
  if (previousPath) {
    router.push(previousPath);
  }
};

// 下一步跳转
const goToNextStep = () => {
  const pid = getProjectId();
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/impact/factorSelect/${pid}`);
};

const fetchFlowChartList = async () => {
  try {
    const projectId = route.params.projectId;
    const res = await getAllFlowchartsApi({ projectId });
    const allData = res.data || [];
    // 如果是原子产品（productType === 2），只读取装配表（objectType === "0"）
    if (productInfo.value && productInfo.value.productType === 2) {
      const assemblyData = allData.filter((item: { objectType: string }) => item.objectType === "0");
      return assemblyData;
    }
    // 装配产品
    const manufacturingData = allData.filter((item: { objectType: string }) => item.objectType !== "0");
    const assemblyData = allData.filter((item: { objectType: string }) => item.objectType === "0");
    const result = [...manufacturingData, ...assemblyData];

    return result;
  } catch (error) {
    console.error("获取流程图出错:", error);
    return [];
  }
};

const flowChartData = ref<ProcessCarbonEmission.FlowChartListItem[]>([]);

/** —— 用接口返回构建表格 —— */
function buildUnitRowsFromApi(apiData: any[]) {
  unitRows.value = buildUnitRows(
    apiData,
    getActivityName,
    (node: any) => buildDetailsForNode(node, equipmentNameMap.value, unitLabelMap, inputTypeLabelMap),
    { objectNameField: "objectName" }
  );
}
onMounted(async () => {
  // 先获取产品信息
  await getProductInfo();
  // 拉取设备映射
  await fetchEquipments();
  // 加载导航配置（用于上一步导航）
  await loadNavigationConfig();
  // 获取流程图数据并构建主表（现在会根据产品类型过滤）
  flowChartData.value = await fetchFlowChartList();
  buildUnitRowsFromApi(flowChartData.value);
});

// 获取生产活动名称（使用通用函数）
const getActivityName = (objectName: string, objectType: string) => {
  return getActivityNameUtil(objectName, objectType, { productInfo: productInfo.value });
};
</script>
<style scoped>
.impact-container {
  display: flex;
  flex-direction: column;
  height: auto !important;
  min-height: auto !important;
  padding: 0 !important;
  margin: 0;
}
</style>
