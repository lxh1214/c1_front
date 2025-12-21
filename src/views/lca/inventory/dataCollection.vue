<template>
  <div class="impact-container">
    <StepNavigation :steps="steps" :current-step-index="currentStepIndex" @previous="goToPreviousStep" @next="goToNextStep" />

    <div class="unit-process-table-container">
      <div class="table-header">
        <span class="table-title">项目流汇总表</span>
      </div>
      <el-table :data="projectFlowRows" border style="width: 100%">
        <el-table-column prop="category" label="类别" width="150" />
        <el-table-column prop="io" label="流方向" width="150" />
        <el-table-column prop="name" label="名称" />
        <el-table-column label="消耗值" width="120">
          <template #default="scope">
            {{ scope.row.source === "分配获取总值" || scope.row.source === "手工输入总值" ? scope.row.consumption : "-" }}
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="100" />
        <el-table-column prop="source" label="数据来源" />
        <el-table-column label="操作" width="120">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleEditDataSource(scope.row)"> 选择来源 </el-button>
          </template>
        </el-table-column>
        <el-table-column label="数据获取" width="120">
          <template #default="scope">
            <el-button
              link
              type="primary"
              size="small"
              :disabled="scope.row.source === '手工输入过程值'"
              @click="handleDataAcquisition(scope.row)"
            >
              获取数据
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <UnitProcessTable
      :table-data="unitRows"
      title="单元过程数据收集表"
      :show-data-collection="true"
      :only-show-manual-consumption="true"
      @data-collection="handleNodeDataCollection"
    />
    <DataSourceSelectDialog_new v-model:visible="dataSourceDialogVisible" @select="handleDataSourceSelect" />
    <DataAcquisitionDialog ref="dataAcquisitionDialogRef" @submit="handleDataAcquisitionSubmit" />
    <DataAcquisitionDialog ref="nodeDataAcquisitionDialogRef" @submit="handleNodeDataSubmit" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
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
import { getAllFlowchartsApi, updateFlowChartNodeItemApi } from "@/api/modules/flowchart";
import { getProductByProjectByIdApi } from "@/api/modules/product";
import { getProjectFlowsApi, updateProjectFlowApi } from "@/api/modules/projectFlow";
import type { Product, ProcessCarbonEmission } from "@/api/interface";
import type { ProjectFlow } from "@/api/modules/projectFlow";
import { calculateSteps, fetchNavigationConfig, getStepNavigation, ALL_STEPS } from "@/utils/stepNavigation";
import { ElMessage } from "element-plus";
import DataSourceSelectDialog_new from "@/views/lca/inventory/components/DataSourceSelectDialog_new.vue";
import DataAcquisitionDialog from "@/views/lca/impact/components/DataAcquisitionDialog.vue";
const tabStore = useTabsStore();
const route = useRoute();
const router = useRouter();

const navigationConfig = ref({
  projectRange: "",
  hasMultiProcess: false,
  hasAllocation: false,
  hasFirstLevelOutMaterials: false
});

const steps = computed(() => {
  return calculateSteps(navigationConfig.value);
});

const currentStepIndex = computed(() => {
  return steps.value.indexOf(ALL_STEPS.INVENTORY_DATA_COLLECTION);
});

const getProjectId = () => String(route.params.projectId || "");

const navigation = computed(() => {
  return getStepNavigation(ALL_STEPS.INVENTORY_DATA_COLLECTION, navigationConfig.value, getProjectId());
});

const unitLabelMap = getUnitLabelMap();
const inputTypeLabelMap = getInputTypeLabelMap();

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
const projectFlowRows = ref<any[]>([]);
const dataSourceDialogVisible = ref(false);
const currentEditRow = ref<any>(null);
const currentNodeRow = ref<any>(null);
const dataAcquisitionDialogRef = ref<InstanceType<typeof DataAcquisitionDialog> | null>(null);
const nodeDataAcquisitionDialogRef = ref<InstanceType<typeof DataAcquisitionDialog> | null>(null);

const loadNavigationConfig = async () => {
  const config = await fetchNavigationConfig(getProjectId());
  navigationConfig.value = config;
};

const goToPreviousStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  if (navigation.value.previousPath) {
    router.push(navigation.value.previousPath);
  }
};

const goToNextStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  if (navigation.value.nextPath) {
    router.push(navigation.value.nextPath);
  }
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

const fetchProjectFlowsData = async () => {
  const pid = Number(getProjectId());
  if (!pid) return;
  try {
    const res = await getProjectFlowsApi({ projectId: pid });
    const flows = res.data || [];
    processProjectFlows(flows);
  } catch (err) {
    console.error("获取项目流失败", err);
  }
};

const processProjectFlows = (flows: ProjectFlow.ResProjectFlow[]) => {
  const matMap: Record<number, string> = {};
  flowChartData.value.forEach(fc => {
    fc.nodes.forEach(node => {
      node.inputNodes.forEach(input => {
        if (input.materialId && input.consumableName) {
          matMap[input.materialId] = input.consumableName;
        }
      });
    });
  });

  const getUnit = (u: number | undefined) => {
    if (!u) return "-";
    return unitLabelMap.get(u) || "-";
  };

  const getInputTypeName = (t: number) => {
    const map: Record<number, string> = { 1: "电能", 2: "水能", 3: "天然气", 4: "柴油", 5: "煤炭" };
    return map[t] || "未知";
  };

  const rows = flows.map(f => {
    let category = "";
    let name = "";
    let unit = "";
    let source = "";
    let consumption = 0;
    let io = f.ifInput === 1 ? "输入" : "输出";

    if (f.ifInput === 1) {
      source = f.inputDataSource;
      unit = getUnit(f.inputUnit);
      consumption = f.inputConsumption;
      if (f.inputCategory === 1 || f.inputCategory === 2) {
        category = "能源输入";
        name = getInputTypeName(f.inputType);
      } else if (f.inputCategory === 3) {
        category = "原辅材料输入";
        name = f.materialId ? matMap[f.materialId] || `物料${f.materialId}` : "未知物料";
      }
    } else {
      source = f.outputDataSource;
      unit = getUnit(f.outputUnit || 0);
      consumption = f.outputConsumption;
      name = f.outputName;
      if (f.outputType === 1) category = "固体排放";
      else if (f.outputType === 2) category = "液体排放";
      else if (f.outputType === 3) category = "气体排放";
    }

    return {
      id: f.id,
      category,
      io,
      unit,
      name,
      source,
      consumption,
      ifInput: f.ifInput
    };
  });

  const order = ["能源输入", "原辅材料输入", "固体排放", "液体排放", "气体排放"];
  rows.sort((a, b) => {
    const indexA = order.indexOf(a.category);
    const indexB = order.indexOf(b.category);
    const valA = indexA === -1 ? 999 : indexA;
    const valB = indexB === -1 ? 999 : indexB;
    return valA - valB;
  });

  projectFlowRows.value = rows;
};

const handleEditDataSource = (row: any) => {
  currentEditRow.value = row;
  dataSourceDialogVisible.value = true;
};

const handleDataAcquisition = (row: any) => {
  currentEditRow.value = row;
  if (row.source === "手工输入总值") {
    dataAcquisitionDialogRef.value?.openDialog(row.consumption, row.unit);
  } else if (row.source === "分配获取总值") {
    const pid = getProjectId();
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push({
      path: `/lca/inventory/allocationIndex/${pid}`,
      query: { name: row.name, flowId: row.id }
    });
  } else {
    ElMessage.info("功能开发中");
  }
};

const handleDataAcquisitionSubmit = async (data: { value: string }) => {
  if (!currentEditRow.value) return;
  const val = Number(data.value);
  if (isNaN(val)) {
    ElMessage.error("请输入有效的数字");
    return;
  }

  const payload: any = {
    id: currentEditRow.value.id
  };

  if (currentEditRow.value.ifInput === 1) {
    payload.consumption = val;
  } else {
    payload.consumption = val;
  }

  try {
    await updateProjectFlowApi(payload);
    currentEditRow.value.consumption = val;
    await fetchProjectFlowsData();
    ElMessage.success("更新成功");
  } catch (error) {
    console.error("更新失败", error);
    ElMessage.error("更新失败");
  }
};

const handleNodeDataCollection = (row: any) => {
  currentNodeRow.value = row;
  nodeDataAcquisitionDialogRef.value?.openDialog(row.consumption, row.unit, row.sampling);
};

const handleNodeDataSubmit = async (data: { value: string; samplingNote: string }) => {
  if (!currentNodeRow.value) return;
  const val = Number(data.value);
  if (isNaN(val)) {
    ElMessage.error("请输入有效的数字");
    return;
  }

  try {
    await updateFlowChartNodeItemApi({
      id: currentNodeRow.value.id,
      isInput: currentNodeRow.value.io === "输入",
      consumption: val,
      samplingNote: data.samplingNote
    });

    currentNodeRow.value.consumption = String(val);
    currentNodeRow.value.sampling = data.samplingNote;

    flowChartData.value = await fetchFlowChartList();
    buildUnitRowsFromApi(flowChartData.value);

    ElMessage.success("更新成功");
  } catch (error) {
    console.error("更新失败", error);
    ElMessage.error("更新失败");
  }
};

const handleDataSourceSelect = async (sourceType: string) => {
  if (!currentEditRow.value) return;

  let sourceName = "";
  switch (sourceType) {
    case "manual_process":
      sourceName = "手工输入过程值";
      break;
    case "manual_total":
      sourceName = "手工输入总值";
      break;
    case "allocation":
      sourceName = "分配获取总值";
      break;
    default:
      sourceName = sourceType;
  }

  try {
    await updateProjectFlowApi({
      id: currentEditRow.value.id,
      dataSource: sourceName
    });
    currentEditRow.value.source = sourceName;

    flowChartData.value = await fetchFlowChartList();
    buildUnitRowsFromApi(flowChartData.value);

    ElMessage.success("更新成功");
  } catch (error) {
    console.error("更新失败", error);
    ElMessage.error("更新失败");
  }
};

function buildUnitRowsFromApi(apiData: any[]) {
  const rows = buildUnitRows(
    apiData,
    getActivityName,
    (node: any) => buildDetailsForNode(node, equipmentNameMap.value, unitLabelMap, inputTypeLabelMap),
    { objectNameField: "objectName" }
  );

  if (projectFlowRows.value.length > 0) {
    const outputSourceMap = new Map<string, string>();
    projectFlowRows.value.forEach(row => {
      if (row.io === "输出" && row.name) {
        outputSourceMap.set(row.name, row.source);
      }
    });

    rows.forEach(row => {
      if (row.details) {
        row.details.forEach(detail => {
          if (detail.io === "输出" && detail.name && outputSourceMap.has(detail.name)) {
            detail.source = outputSourceMap.get(detail.name);
          }
        });
      }
    });
  }

  unitRows.value = rows;
}

onMounted(async () => {
  await loadNavigationConfig();
  await getProductInfo();
  await fetchEquipments();
  flowChartData.value = await fetchFlowChartList();
  await fetchProjectFlowsData();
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
.unit-process-table-container {
  padding: 20px;
  margin-bottom: 20px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}
.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.table-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
</style>
