<template>
  <div class="allocation-container">
    <StepNavigation :steps="steps" :current-step-index="currentStepIndex" @previous="goToPreviousStep" @next="goToNextStep" />

    <div class="tables-wrapper">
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
            <el-button type="primary" link :icon="Setting" @click="startAllocation(scope.row)">开始分配</el-button>
          </template>
        </ProTable>
      </div>
    </div>
  </div>
  <AllocationLevelDialog ref="allocationLevelDialogRef" @select="handleAllocationLevelSelect" />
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
import AllocationLevelDialog from "./components/AllocationLevelDialog.vue";
import { calculateSteps, fetchNavigationConfig, getStepNavigation, getStepIndex, ALL_STEPS } from "@/utils/stepNavigation";
const baseUrl = import.meta.env.VITE_BASE_URL;
const tabStore = useTabsStore();

const route = useRoute();
const router = useRouter();
const projectId = route.params.projectId as string;

// 导航配置
const navigationConfig = ref({
  projectRange: "",
  hasMultiProcess: false,
  hasAllocation: true // 这个页面本身就在分配页面，所以为 true
});

// 动态计算显示的步骤
const steps = computed(() => {
  return calculateSteps({
    projectRange: navigationConfig.value.projectRange,
    hasMultiProcess: navigationConfig.value.hasMultiProcess,
    hasAllocation: navigationConfig.value.hasAllocation
  });
});

// 计算导航信息
const navigation = computed(() => {
  return getStepNavigation(ALL_STEPS.ALLOCATION_CONFIG, navigationConfig.value, projectId);
});

// 计算当前步骤索引
const currentStepIndex = computed(() => {
  return getStepIndex(steps.value, ALL_STEPS.ALLOCATION_CONFIG);
});

// 分配工序数据列表
const allocationProcessList = ref<any[]>([]);

// 间接碳数据分配列表
const indirectCarbonList = ref<any[]>([]);

// 获取 ProTable 元素
const proTable = ref<ProTableInstance>();
const indirectCarbonTable = ref<ProTableInstance>();

// 分配层次对话框
const allocationLevelDialogRef = ref<InstanceType<typeof AllocationLevelDialog>>();
const selectedAllocationLevel = ref("");
const selectedProcess = ref<AllocationProcess | null>(null);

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

// 加载导航配置
const loadNavigationConfig = async () => {
  const config = await fetchNavigationConfig(projectId);
  navigationConfig.value = {
    ...config,
    hasAllocation: true // 这个页面本身就在分配页面，所以为 true
  };
};

onMounted(async () => {
  await loadNavigationConfig(); // 加载导航配置
  fetchIndirectCarbonData();
  fetchAllocationProcesses();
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

// 上一步
const goToPreviousStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  if (navigation.value.previousPath) {
    router.push(navigation.value.previousPath);
  }
};

// 下一步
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

// 开始分配
const startAllocation = (row: AllocationProcess) => {
  // 存储选中的工序信息
  selectedProcess.value = row;
  // 打开分配层次选择对话框
  allocationLevelDialogRef.value?.openDialog();
};

// 处理分配层次选择
const handleAllocationLevelSelect = (level: string) => {
  selectedAllocationLevel.value = level;
  // 跳转到分配页面并传递选择的层次和工序ID
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/inventory/directAllocation/${projectId}?level=${level}&processId=${selectedProcess.value.dbProcessId}`);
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
