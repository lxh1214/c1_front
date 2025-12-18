<template>
  <div class="allocation-container">
    <StepNavigation :steps="steps" :current-step-index="currentStepIndex" @previous="goToPreviousStep" @next="goToNextStep" />

    <div class="tables-wrapper">
      <!-- 分配方案选择 -->
      <div
        class="allocation-select-section"
        style="padding: 0 12px; margin-bottom: 20px; background-color: #fff; padding: 20px; border-radius: 4px"
      >
        <div style="display: flex; align-items: center; margin-bottom: 20px">
          <span style="font-weight: bold; margin-right: 10px">分配方法选择:</span>
          <el-select v-model="selectedAllocationParamId" placeholder="请选择分配方案" style="width: 300px; margin-right: 10px">
            <el-option v-for="item in allocationParams" :key="item.id" :label="item.solutionName" :value="item.id" />
          </el-select>
          <el-button type="primary" @click="handleAllocationParamChange">确定</el-button>
        </div>

        <!-- 分配方案详情展示 -->
        <el-descriptions v-if="currentAllocationParam" title="方案详情" border :column="2">
          <el-descriptions-item label="方案名称">{{ currentAllocationParam.solutionName }}</el-descriptions-item>
          <el-descriptions-item label="起始层级">{{
            getStartLayerLabel(currentAllocationParam.startLayer)
          }}</el-descriptions-item>

          <el-descriptions-item label="组织层分配依据">{{
            getOrgMethodLabel(currentAllocationParam.organizationLayerMethod)
          }}</el-descriptions-item>
          <el-descriptions-item label="组织层直接能耗占比">{{
            currentAllocationParam.organizationLayerMethod === 2 ? currentAllocationParam.organizationLayerProportion : "-"
          }}</el-descriptions-item>

          <el-descriptions-item label="产线层分配依据">{{
            getLineMethodLabel(currentAllocationParam.productionLineLayerMethod)
          }}</el-descriptions-item>
          <el-descriptions-item label="产线层占比">{{
            currentAllocationParam.productionLineLayerProportion
          }}</el-descriptions-item>

          <el-descriptions-item label="设备层分配依据">{{
            getEquipMethodLabel(currentAllocationParam.equipmentLayerMethod)
          }}</el-descriptions-item>
          <el-descriptions-item label="设备层占比">{{
            currentAllocationParam.equipmentLayerMethod === 2 ? currentAllocationParam.equipmentLayerProportion : "-"
          }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 间接碳数据分配表格 -->
      <div class="table-section">
        <ProTable ref="indirectCarbonTable" :columns="indirectCarbonColumns" :data="indirectCarbonList" :pagination="false">
          <template #tableHeader>
            <h3 class="table-title">间接碳数据分配</h3>
          </template>
          <template #operation="scope">
            <el-button type="primary" link :icon="Setting" @click="startIndirectAllocation(scope.row)">开始分配</el-button>
          </template>
        </ProTable>
      </div>

      <!-- 选择分配工序表格 -->
      <div class="table-section">
        <ProTable ref="proTable" :columns="columns" :data="allocationProcessList" :pagination="false">
          <template #tableHeader>
            <h3 class="table-title">直接碳数据分配</h3>
          </template>
          <!-- 表格 header 按钮 -->
          <!-- <template #tableHeader>
            <el-button type="success" :icon="Refresh" @click="refreshProcessList">刷新工序列表</el-button>
          </template> -->
          <!-- Expand -->
          <template #expand="scope">
            {{ scope.row }}
          </template>
          <template #operation="scope">
            <el-button type="primary" link :icon="Setting" @click="handleAllocationLevelSelect(scope.row)">开始分配</el-button>
          </template>
        </ProTable>
      </div>
    </div>
  </div>
</template>

<script setup lang="tsx" name="AllocationIndex">
import { ref, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import ProTable from "@/components/ProTable/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { Setting } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { useTabsStore } from "@/stores/modules/tabs";
import axios from "axios";
import StepNavigation from "@/components/StepNavigation/index.vue";
import { calculateSteps, fetchNavigationConfig, getStepNavigation, ALL_STEPS } from "@/utils/stepNavigation";
import {
  getAllAllocationParamsApi,
  getProjectAllocationRelationApi,
  createOrUpdateProjectAllocationRelationApi
} from "@/api/modules/allocationParam";
const baseUrl = import.meta.env.VITE_BASE_URL;
const tabStore = useTabsStore();

const route = useRoute();
const router = useRouter();
const projectId = route.params.projectId as string;

const navigationConfig = ref({
  projectRange: "",
  hasMultiProcess: false,
  hasAllocation: true,
  hasFirstLevelOutMaterials: false
});

const steps = computed(() => {
  return calculateSteps(navigationConfig.value);
});

const currentStepIndex = computed(() => {
  return steps.value.indexOf(ALL_STEPS.ALLOCATION_CONFIG);
});

const navigation = computed(() => {
  return getStepNavigation(ALL_STEPS.ALLOCATION_CONFIG, navigationConfig.value, projectId);
});

// 分配工序数据列表
const allocationProcessList = ref<any[]>([]);

// 间接碳数据分配列表
const indirectCarbonList = ref<any[]>([]);

// 获取 ProTable 元素
const proTable = ref<ProTableInstance>();
const indirectCarbonTable = ref<ProTableInstance>();

// 定义分配工序数据类型
interface AllocationProcess {
  processId: string;
  processName: string;
  equipmentId: number;
  equipmentName: string;
  dbProcessId: number; // 数据库工序ID
  dbEquipmentId: number; // 数据库设备ID
}

// 定义间接碳数据分配数据类型
interface IndirectCarbonData {
  productId: number;
  productName: string;
}

// 间接碳数据分配表格配置项
const indirectCarbonColumns: ColumnProps<IndirectCarbonData>[] = [
  {
    prop: "productId",
    label: "产品ID"
  },
  {
    prop: "productName",
    label: "产品名称"
  },
  { prop: "operation", label: "操作", fixed: "right", width: 500 }
];

// 表格配置项
const columns: ColumnProps<AllocationProcess>[] = [
  {
    prop: "processId",
    label: "工序ID"
  },
  {
    prop: "processName",
    label: "工序名称"
  },
  {
    prop: "equipmentName",
    label: "设备名称"
  },
  { prop: "operation", label: "操作", fixed: "right", width: 500 }
];

// 设备名称映射
const equipmentNameMap = ref<Record<number, string>>({});

// 分配方案列表
const allocationParams = ref<any[]>([]);
// 选中的分配方案ID
const selectedAllocationParamId = ref<number | undefined>(undefined);

// 当前选中的分配方案详情
const currentAllocationParam = computed(() => {
  return allocationParams.value.find(item => item.id === selectedAllocationParamId.value);
});

// 标签映射函数
const getStartLayerLabel = (val: number) => {
  const map: Record<number, string> = { 1: "组织层", 2: "产线层", 3: "设备层", 4: "产品层" };
  return map[val] || "未知";
};

const getOrgMethodLabel = (val: number) => {
  const map: Record<number, string> = { 1: "已知预估能耗", 2: "专家意见" };
  return map[val] || "未知";
};

const getLineMethodLabel = (val: number) => {
  const map: Record<number, string> = { 1: "产品产量占比", 2: "产线复杂度占比", 3: "专家意见" };
  return map[val] || "未知";
};

const getEquipMethodLabel = (val: number) => {
  const map: Record<number, string> = { 1: "设备预估能耗占比", 2: "专家意见" };
  return map[val] || "未知";
};

// 获取所有分配方案
const fetchAllocationParams = async () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;
  try {
    const res = await getAllAllocationParamsApi({ userId });
    if (Number(res.code) === 200) {
      allocationParams.value = res.data;
    }
  } catch (error) {
    console.error("获取分配方案列表失败:", error);
  }
};

// 获取当前项目的分配方案关系
const fetchProjectAllocationRelation = async () => {
  try {
    const res = await getProjectAllocationRelationApi({ projectId: Number(projectId) });
    if (Number(res.code) === 200) {
      selectedAllocationParamId.value = res.data.solutionId;
    }
  } catch (error) {
    console.error("获取项目分配方案关系失败:", error);
  }
};

// 处理分配方案变更
const handleAllocationParamChange = async () => {
  if (!selectedAllocationParamId.value) {
    ElMessage.warning("请先选择分配方案");
    return;
  }
  try {
    const res = await createOrUpdateProjectAllocationRelationApi({
      projectId: Number(projectId),
      solutionId: selectedAllocationParamId.value
    });
    if (Number(res.code) === 200) {
      ElMessage.success("分配方案设置成功");
    } else {
      ElMessage.error(res.msg || "分配方案设置失败");
    }
  } catch (error) {
    console.error("设置分配方案失败:", error);
    ElMessage.error("设置分配方案失败");
  }
};

const loadNavigationConfig = async () => {
  const config = await fetchNavigationConfig(projectId);
  navigationConfig.value = {
    ...config,
    hasAllocation: true
  };
};

onMounted(async () => {
  await loadNavigationConfig();
  fetchIndirectCarbonData();
  fetchAllocationProcesses();
  fetchAllocationParams();
  fetchProjectAllocationRelation();
});

// 获取间接碳数据分配列表
const fetchIndirectCarbonData = async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;

    // 根据项目ID获取产品列表
    console.log("请求参数:", { projectId: Number(projectId), userId: userId });

    const res = await axios.post(`${baseUrl}/api/carbon/getProductByProjectById?projectId=${projectId}`, {
      userId: userId
    });

    console.log("API响应:", res.data);

    if (res.data?.code === 200) {
      const productData = res.data.data;
      console.log("产品数据:", productData);

      // 转换为表格需要的格式
      const formattedData = [
        {
          productId: productData.productId,
          productName: productData.productName
        }
      ];

      indirectCarbonList.value = formattedData;
      console.log("获取间接碳数据分配列表:", formattedData);
    } else {
      console.log("API错误响应:", res.data);
      ElMessage.error(res.data?.msg || "获取产品列表失败");
      indirectCarbonList.value = [];
    }
  } catch (error) {
    console.error("获取间接碳数据分配列表失败:", error);
    ElMessage.error("获取间接碳数据分配列表失败");
    indirectCarbonList.value = [];
  }
};

// 获取设备映射
const fetchEquipments = async () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;

  try {
    const res = await axios.post(`${baseUrl}/api/carbon/getAllEquipments`, { userId });
    if (res.data?.code === 200) {
      const list = res.data.data || [];
      list.forEach((item: any) => {
        equipmentNameMap.value[item.id] = item.equipmentName;
      });
    }
  } catch (err) {
    console.error("获取设备列表失败", err);
  }
};

// 获取 flowchart 数据并筛选分配工序
const fetchAllocationProcesses = async () => {
  try {
    // 先获取设备映射
    await fetchEquipments();
    // 获取 flowchart 数据
    const res = await axios.get(`${baseUrl}/api/carbon/getAllFlowcharts`, {
      params: { projectId }
    });

    if (res.data?.code === 200) {
      const flowchartData = res.data.data || [];
      console.log("获取到的 flowchart 数据:", flowchartData);
      // 筛选需要分配的工序
      const allocationProcesses = extractAllocationProcesses(flowchartData);
      allocationProcessList.value = allocationProcesses;
      console.log("筛选出的分配工序:", allocationProcesses);
    } else {
      ElMessage.error(res.data.msg || "获取流程图数据失败");
    }
  } catch (error) {
    console.error("获取分配工序失败:", error);
    ElMessage.error("获取分配工序失败");
  }
};

// 从 flowchart 数据中提取需要分配的工序
const extractAllocationProcesses = (flowchartData: any[]): AllocationProcess[] => {
  const processMap = new Map<string, AllocationProcess>();

  flowchartData.forEach((flowchart: any) => {
    if (flowchart.projectId.toString() === projectId) {
      (flowchart.nodes || []).forEach((node: any) => {
        // 检查输入节点
        (node.inputNodes || []).forEach((inputNode: any) => {
          // 检查数据来源是否为分配获取
          if (inputNode.dataSource === "分配获取") {
            const processId = node.process?.processId || node.processId || "";
            const processName = node.process?.processName || node.processName || "";
            const equipmentId = inputNode.equipmentId || node.equipmentId || 0;
            const equipmentName = equipmentNameMap.value[equipmentId] || "未知设备";

            // 获取数据库工序ID和设备ID
            const dbProcessId = node.process?.id || node.id || 0;
            const dbEquipmentId = inputNode.equipmentId || node.equipmentId || 0;

            // 使用数据库 processId 作为唯一标识，避免重复
            if (dbProcessId && !processMap.has(dbProcessId.toString())) {
              processMap.set(dbProcessId.toString(), {
                processId,
                processName,
                equipmentId,
                equipmentName,
                dbProcessId,
                dbEquipmentId
              });
            }
          }
        });
      });
    }
  });

  return Array.from(processMap.values());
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

// 开始间接碳数据分配
const startIndirectAllocation = (row: IndirectCarbonData) => {
  console.log("开始间接碳数据分配:", row);

  // 跳转到间接碳数据分配页面
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/inventory/indirectAllocation/${projectId}`);
};

// 处理分配层次选择
const handleAllocationLevelSelect = (row: any) => {
  if (!selectedAllocationParamId.value) {
    ElMessage.warning("请先选择并确认分配方案");
    return;
  }

  // 跳转到新的分配参数配置页面
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push({
    path: `/lca/inventory/directAllocationParamsFromScheme/${projectId}`,
    query: {
      solutionId: selectedAllocationParamId.value,
      processId: row.dbProcessId
    }
  });
};

// 刷新工序列表
// const refreshProcessList = async () => {
//   await fetchAllocationProcesses();
// };
</script>
<style scoped>
.allocation-container {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 160px);
}
.tables-wrapper {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 20px;
  padding: 0;
}
.table-section {
  width: 100%;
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

/* 为 ProTable 的 card 容器设置固定高度 */
.table-section :deep(.card.table-main) {
  height: 320px;
  min-height: 320px;
  overflow-y: auto;
}
.table-section :deep(.el-table) {
  max-height: calc(400px - 100px);
}
</style>
