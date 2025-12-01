<template>
  <div class="app-container" style="display: flex; flex-direction: column">
    <!-- Header 区域 -->
    <StepNavigation
      :steps="stepsToShow"
      :current-step-index="currentStepIndex"
      @previous="goToPreviousStep"
      @next="goToNextStep"
    />
    <!-- 表格部分 -->
    <div class="table-container" v-if="projectRange !== '从大门到大门'">
      <div class="table-header">
        <span class="table-title">外购原材料碳排放源分析</span>
      </div>
      <el-table :data="activityList" style="width: 100%" border>
        <!-- 单元过程 -->
        <el-table-column prop="activity.type" label="生产阶段" fixed="left">
          <template #default="{ row }">
            <div class="process-cell">
              <span>{{ row.type || "——" }}</span>
            </div>
          </template>
        </el-table-column>
        <!-- 生产活动 -->
        <el-table-column prop="activity.activityName" label="生产活动" fixed="left">
          <template #default="{ row }">
            <div class="process-cell">
              <span>{{ row.activityName || "——" }}</span>
            </div>
          </template>
        </el-table-column>
        <!-- 碳排放源 -->
        <el-table-column label="碳排放源">
          <template #default="{ row }">
            <div class="process-cell">
              <span>{{ row.emissions || "——" }}</span>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="table-container" style="margin-top: 20px" v-if="projectRange !== '从大门到大门'">
      <div class="table-header">
        <span class="table-title">外协工艺碳排放源分析</span>
      </div>
      <el-table :data="multiProcessInfo" style="width: 100%" border>
        <!-- 生产活动 -->
        <el-table-column prop="multiProcessId" label="外协工艺id" fixed="left">
          <template #default="{ row }">
            <div class="process-cell">
              <span>{{ row.multiProcessId || "——" }}</span>
            </div>
          </template>
        </el-table-column>
        <!-- 外协工艺 -->
        <el-table-column prop="multiProcessName" label="外协工艺名称" fixed="left">
          <template #default="{ row }">
            <div class="process-cell">
              <span>{{ row.multiProcessName || "——" }}</span>
            </div>
          </template>
        </el-table-column>
        <!-- 委托厂家 -->
        <el-table-column label="对应生产制造步骤">
          <template #default="{ row }">
            <div class="process-cell">
              <span>{{ row.sources[0].materialName || "——" }}</span>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 表格部分 -->
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">生产制造碳排放源分析</span>
      </div>
      <el-table :data="finalList" style="width: 100%" :key="tableKey" border>
        <!-- 单元过程 -->
        <el-table-column prop="materialName" label="生产活动" fixed="left">
          <template #default="{ row }">
            <div class="process-cell">
              <span>
                {{ row.materialName ? (row.materialName === "产品装配" ? "产品装配" : row.materialName + "制造") : "——" }}
              </span>
            </div>
          </template>
        </el-table-column>
        <!-- 碳排放源 -->
        <el-table-column label="碳排放源">
          <template #default="{ row }">
            <div class="process-cell">
              <span>{{ row.emissions || "暂未定义" }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="{ row }">
            <div class="process-cell">
              <el-button type="primary" link :icon="EditPen" @click="goToModal(row)">内部工序碳排放清单</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script lang="tsx" setup>
import { ref, onMounted, watch, defineOptions } from "vue";

defineOptions({
  name: "UseProtable"
});
import { useRouter, useRoute } from "vue-router";
import { EditPen } from "@element-plus/icons-vue";
import axios from "axios";
import { ElMessage } from "element-plus";
import { useTabsStore } from "@/stores/modules/tabs";
import { computed } from "vue";
import { getProductByProjectByIdApi } from "@/api/modules/product";
import type { Product } from "@/api/interface";
import StepNavigation from "@/components/StepNavigation/index.vue";
import { calculateSteps, checkHasAllocation, fetchNavigationConfig, getStepNavigation, ALL_STEPS } from "@/utils/stepNavigation";
const tabStore = useTabsStore();

// 判断是否有外协工艺
const hasMultiProcess = computed(() => {
  return multiProcessInfo.value && multiProcessInfo.value.length > 0;
});

// 判断是否有分配节点（需要从流程图数据中获取）
const hasAllocation = ref(false);

// 导航配置
const navigationConfig = ref({
  projectRange: "",
  hasMultiProcess: false,
  hasAllocation: false
});

// 动态计算显示的步骤
const stepsToShow = computed(() => {
  return calculateSteps({
    projectRange: navigationConfig.value.projectRange,
    hasMultiProcess: hasMultiProcess.value,
    hasAllocation: hasAllocation.value
  });
});

// 计算导航信息
const navigation = computed(() => {
  return getStepNavigation(
    ALL_STEPS.ACTIVITY_ANALYSIS,
    {
      projectRange: navigationConfig.value.projectRange,
      hasMultiProcess: hasMultiProcess.value,
      hasAllocation: hasAllocation.value
    },
    currentProjectId
  );
});
const router = useRouter();
const route = useRoute();
const baseUrl = import.meta.env.VITE_BASE_URL;
/**当前指定的project编号 */
const currentProjectId = route.params.projectId as string;
// 自制物料列表
const activityList = ref([
  {
    type: "原材料",
    activityName: "灯罩垫块",
    emissions: "灯罩垫块的生产、运输排放"
  },
  {
    type: "原材料",
    activityName: "灯单盖板",
    emissions: "灯单盖板的生产、运输排放"
  },
  {
    type: "原材料",
    activityName: "环氧树脂",
    emissions: "环氧树脂的生产、运输排放"
  },
  {
    type: "原材料",
    activityName: "塑料",
    emissions: "塑料的生产、运输排放"
  },
  {
    type: "原材料",
    activityName: "不锈钢板",
    emissions: "不锈钢板的生产、运输排放"
  },
  {
    type: "原材料",
    activityName: "铝合金",
    emissions: "铝合金的生产、运输排放"
  }
]);

interface SelfMadeMaterialRow {
  projectId: number;
  materialId: number;
  materialName: string;
  emissions: string;
}

// 装配排放数据接口
interface AssemblyEmissionRow {
  projectId: number;
  emissions: string;
}

// 定义装配排放数据
const assemblyEmission = ref<AssemblyEmissionRow | null>(null);
const multiProcessInfo = ref<any[]>([]);
const projectRange = ref("");
// 产品信息
const productInfo = ref<Product.ResProduct | null>(null);

// 合并后的最终展示数据
interface CombinedRow {
  materialId: number;
  materialName: string;
  emissions: string;
}
const finalList = ref<CombinedRow[]>([]);

// 构建合并后的表格数据
const buildTableData = () => {
  if (productInfo.value && productInfo.value.productType === 2) {
    finalList.value = [
      {
        materialId: 0,
        materialName: productInfo.value.productName,
        emissions: "暂未定义"
      }
    ];
    tableKey.value += 1;
    return;
  }

  // 装配产品的逻辑
  const base: CombinedRow[] = selfEmissionList.value.map(item => ({
    materialId: item.materialId,
    materialName: item.materialName,
    emissions: item.emissions
  }));
  if (assemblyEmission.value) {
    base.push({
      materialId: 0,
      materialName: "产品装配",
      emissions: assemblyEmission.value.emissions || ""
    });
  }
  finalList.value = base;
  tableKey.value += 1;
};

const selfEmissionList = ref<SelfMadeMaterialRow[]>([]);
// 产品装配碳排放源列表

// 添加表格 key 用于强制重新渲染
const tableKey = ref(0);

// 当前步骤索引
const currentStepIndex = ref(0);

const getSelfEmissionList = async () => {
  try {
    console.log("currentProjectId:", currentProjectId);
    const res = await axios.get(`${baseUrl}/api/carbon/getSelfMadeMaterial?projectId=${currentProjectId}`);
    selfEmissionList.value = res.data.data ?? [];
    buildTableData();
  } catch (error) {
    console.error(error);
    // ElMessage.warning("获取自制物料失败");
  }
};

const getAssemblyEmission = async () => {
  try {
    const res = await axios.get(`${baseUrl}/api/carbon/initAssemblyEmission?projectId=${currentProjectId}`);
    assemblyEmission.value = res.data.data;
    buildTableData();
  } catch (error) {
    console.error(error);
    // ElMessage.warning("获取产品装配碳排放源失败");
  }
};

const getMultiProcessList = async () => {
  try {
    const res = await axios.get(`${baseUrl}/api/carbon/getProjectMultiProcessDetails?projectId=${currentProjectId}`);
    multiProcessInfo.value = res.data.data;
  } catch (error) {
    console.error(error);
    // ElMessage.warning("获取复合工序信息失败");
  }
};

// 获取产品信息
const getProductInfo = async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;
    const res = await getProductByProjectByIdApi({
      projectId: currentProjectId,
      userId
    });
    productInfo.value = res.data || null;
  } catch (error) {}
};

// 获取流程图数据并检查分配节点
const fetchFlowChartList = async () => {
  try {
    const res = await axios.get(`${baseUrl}/api/carbon/getAllFlowcharts`, {
      params: { projectId: currentProjectId }
    });
    if (res.data?.code === 200) {
      const flowChartData = res.data.data || [];
      hasAllocation.value = checkHasAllocation(flowChartData, currentProjectId);
    }
  } catch (error) {
    console.error("获取流程图数据失败:", error);
  }
};

// 加载导航配置
const loadNavigationConfig = async () => {
  const config = await fetchNavigationConfig(currentProjectId);
  navigationConfig.value = config;
  projectRange.value = config.projectRange;
  hasAllocation.value = config.hasAllocation;
};

onMounted(async () => {
  await fetchActivityList();
  await loadNavigationConfig(); // 加载导航配置
  await getProductInfo();
  await getMultiProcessList();
  await fetchFlowChartList(); // 检查分配节点（更新 hasAllocation）

  if (productInfo.value && productInfo.value.productType === 2) {
    buildTableData();
  } else {
    // 装配产品，正常调用接口
    await getSelfEmissionList();
    await getAssemblyEmission();
  }
});

const fetchActivityList = async () => {
  try {
    const res = await axios.get(baseUrl + `/api/carbon/getCarbonEmissionsSubById?projectId=${currentProjectId}`);
    console.log("res!:", res);
    activityList.value = res.data.data;
  } catch (error) {
    console.error("Error:", error);
    ElMessage.warning("获取外购物料失败");
    return;
  }
};
// 监听路由变化
watch(
  () => route.path,
  async () => {
    await getProductInfo(); // 重新获取产品信息
    // 如果是原子产品，不调用自制物料和装配产品接口
    if (productInfo.value && productInfo.value.productType === 2) {
      buildTableData(); // 直接构建表格数据
    } else {
      await getSelfEmissionList();
      await getAssemblyEmission();
    }
  }
);

const goToPreviousStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/purposeScope/${currentProjectId}`);
};
/**下一步跳转 */
const goToNextStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  if (navigation.value.nextPath) {
    router.push(navigation.value.nextPath);
  }
};
const goToModal = (row: any) => {
  // 跳转到工艺流程图页面
  // 如果是原子产品，走产品装配的跳转（typeId=0）
  if (productInfo.value && productInfo.value.productType === 2) {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push({
      path: `/lca/inventory/selfMadeEmission/${currentProjectId}/0/${row.materialId}`
    });
  } else if (row.materialName === "产品装配") {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push({
      path: `/lca/inventory/selfMadeEmission/${currentProjectId}/0/${row.materialId}`
    });
  } else {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push({
      path: `/lca/inventory/selfMadeEmission/${currentProjectId}/1/${row.materialId}`
    });
  }
  console.log("row!:", row);
};
</script>
<style>
.app-container {
  display: flex;
  flex-direction: column;
}
.table-container {
  min-height: 600px;
  padding: 20px;
  margin-top: 0 !important;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}
.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--el-border-color-light);
}
.table-title {
  padding-left: 12px;
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.5;
  color: #303133;
  border-left: 4px solid #009688;
}
.process-cell,
.equipment-cell {
  display: flex;
  gap: 8px;
  align-items: center;
}
.emission-sources {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.source-item {
  padding: 4px 8px;
  font-size: 13px;
  border-radius: 4px;
}
.source-item.input {
  color: var(--el-color-primary);
  background-color: var(--el-color-primary-light-9);
  border: 1px solid var(--el-color-primary-light-5);
}
.source-item.output {
  color: var(--el-color-success);
  background-color: var(--el-color-success-light-9);
  border: 1px solid var(--el-color-success-light-5);
}
.consumption-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.consumption-item {
  display: flex;
  gap: 8px;
  align-items: center;
}
.amount {
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.unit {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}
.divider {
  height: 1px;
  margin: 8px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
}
.source-type {
  padding: 8px;
  color: var(--el-text-color-regular);
}
:deep(.el-table) {
  --el-table-border-color: var(--el-border-color-lighter);
  --el-table-header-bg-color: var(--el-color-primary-light-9);
  --el-table-row-hover-bg-color: var(#f5f7fa);
  --el-table-row-height: auto;
  --el-table-padding: 12px;
}
:deep(.el-table__cell) {
  padding: 12px !important;
}
:deep(.el-table th) {
  font-weight: 600;
  color: var(--el-color-primary);
  background-color: var(--el-color-primary-light-9);
}
:deep(.el-table--striped .el-table__body tr.el-table__row--striped td) {
  background-color: var(--el-color-primary-light-9);
}
.io-type {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.io-item {
  padding: 4px 8px;
  font-size: 13px;
  text-align: center;
  border-radius: 4px;
}
.io-item.input {
  color: var(--el-color-primary);
  background-color: var(--el-color-primary-light-9);
  border: 1px solid var(--el-color-primary-light-5);
}
.io-item.output {
  color: var(--el-color-success);
  background-color: var(--el-color-success-light-9);
  border: 1px solid var(--el-color-success-light-5);
}
.header-buttons {
  display: flex;
  gap: 10px;
}
.calc-params-dialog :deep(.el-dialog) {
  display: flex;
  flex-direction: column;
  max-height: 80vh;
}
.calc-params-dialog :deep(.el-dialog__body) {
  flex: 1;
  overflow-y: auto;
}
.method-select {
  padding: 20px;
}
.dialog-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
.el-descriptions {
  margin: 0;
}
:deep(.el-descriptions__cell) {
  padding: 8px 12px;
}
.factor-details {
  padding: 8px;
}
.factor-title {
  margin-bottom: 16px;
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.factor-select {
  display: flex;
  gap: 8px;
  align-items: center;
}
.selected-factor {
  font-weight: 600;
  color: var(--el-color-primary);
}
.no-factor {
  color: var(--el-text-color-secondary);
}
</style>
