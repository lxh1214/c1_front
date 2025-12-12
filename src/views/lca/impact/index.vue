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

const getProjectId = () => String(route.params.projectId || "");
const equipmentNameMap = ref<Record<number, string>>({});
const productInfo = ref<Product.ResProduct | null>(null);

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

type Row = TableRow;

const unitRows = ref<Row[]>([]);

const goToPreviousStep = async () => {
  const pid = getProjectId();
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  const config = await fetchNavigationConfig(pid);
  const previousPath = getInventoryDataCollectionPreviousPath(config, pid);
  if (previousPath) {
    router.push(previousPath);
  }
};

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

function buildUnitRowsFromApi(apiData: any[]) {
  unitRows.value = buildUnitRows(
    apiData,
    getActivityName,
    (node: any) => buildDetailsForNode(node, equipmentNameMap.value, unitLabelMap, inputTypeLabelMap),
    { objectNameField: "objectName" }
  );
}
onMounted(async () => {
  await getProductInfo();
  await fetchEquipments();
  flowChartData.value = await fetchFlowChartList();
  buildUnitRowsFromApi(flowChartData.value);
});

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
