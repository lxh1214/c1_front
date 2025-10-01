<template>
  <div class="table-box">
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="(step, index) in steps" :key="step" :class="['step-box', { active: index === 0 }]">
          {{ step }}
        </div>
      </div>
      <button class="nav-button" @click="goToNextStep">下一步</button>
    </div>

    <!-- 间接碳数据分配表格 -->
    <div class="indirect-carbon-section">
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
    <div class="allocation-process-section">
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
  <el-dialog v-model="allocationLevelDialogVisible" title="选择分配层次" width="500px" append-to-body>
    <div class="allocation-level-options">
      <div
        v-for="level in allocationLevels"
        :key="level.value"
        class="allocation-level-option"
        @click="handleAllocationLevelSelect(level.value)"
      >
        <div class="level-icon">
          <el-icon :size="24">
            <component :is="level.icon" />
          </el-icon>
        </div>
        <div class="level-info">
          <h4>{{ level.label }}</h4>
          <p>{{ level.description }}</p>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="tsx" name="AllocationIndex">
import { ref, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import ProTable from "@/components/ProTable/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { Setting, Document, Connection, Platform } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { useTabsStore } from "@/stores/modules/tabs";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASE_URL;
const tabStore = useTabsStore();

const route = useRoute();
const router = useRouter();
const projectId = route.params.projectId as string;

// 分配工序数据列表
const allocationProcessList = ref<any[]>([]);

// 间接碳数据分配列表
const indirectCarbonList = ref<any[]>([]);

// 获取 ProTable 元素
const proTable = ref<ProTableInstance>();
const indirectCarbonTable = ref<ProTableInstance>();

// 分配层次对话框
const allocationLevelDialogVisible = ref(false);
const selectedAllocationLevel = ref("");
const selectedProcess = ref<AllocationProcess | null>(null);

// 定义步骤
const steps = ["分配参数配置", "选择碳排放因子", "碳足迹计算结果"];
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

const allocationLevels = computed(() => [
  {
    label: "组织层",
    value: "组织层",
    icon: Document,
    description: "从组织进行分配"
  },
  {
    label: "产线层",
    value: "产线层",
    icon: Connection,
    description: "按产线进行分配"
  },
  {
    label: "设备层",
    value: "设备层",
    icon: Platform,
    description: "按设备进行分配"
  }
]);
// 设备名称映射
const equipmentNameMap = ref<Record<number, string>>({});

onMounted(() => {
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
  router.push(`/lca/inventory/materialIndex/${projectId}`);
};

// 下一步
const goToNextStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/impact/index/${projectId}`);
};

// 开始间接碳数据分配
const startIndirectAllocation = (row: IndirectCarbonData) => {
  console.log("开始间接碳数据分配:", row);

  // 跳转到间接碳数据分配页面
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/impact/indirectAllocation/${projectId}`);
};

// 开始分配
const startAllocation = (row: AllocationProcess) => {
  // 存储选中的工序信息
  selectedProcess.value = row;
  // 打开分配层次选择对话框
  allocationLevelDialogVisible.value = true;
};

// 处理分配层次选择
const handleAllocationLevelSelect = (level: string) => {
  selectedAllocationLevel.value = level;
  allocationLevelDialogVisible.value = false;
  // 跳转到分配页面并传递选择的层次和工序ID
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/impact/directAllocation/${projectId}?level=${level}&processId=${selectedProcess.value.dbProcessId}`);
};

// 刷新工序列表
// const refreshProcessList = async () => {
//   await fetchAllocationProcesses();
// };
</script>
<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  margin-bottom: 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #dddddd;
  border-radius: 8px;
}
.nav-button {
  padding: 10px 20px;
  font-size: 16px;
  color: white;
  cursor: pointer;
  background-color: #009688;
  border: none;
  border-radius: 5px;
  transition: background-color 0.3s;
}
.nav-button:hover {
  background-color: #007d6a;
}
.steps-container {
  display: flex;
  justify-content: space-between;
  width: 80%;
  padding: 0 20px;
}
.step-box {
  position: relative;
  flex: 1;
  padding: 15px 10px;
  margin: 0 10px;
  color: #777777;
  text-align: center;
  cursor: pointer;
  background-color: #f9f9f9;
  border: 1px solid #dcdcdc;
  border-radius: 5px;
  transition: all 0.3s;
}
.step-box.active {
  font-weight: bold;
  color: #009688;
  background-color: #e6f5f3;
  border-color: #009688;
}
.step-box::after {
  position: absolute;
  top: 50%;
  right: -20px;
  font-size: 20px;
  color: #009688;
  content: "→";
  transform: translateY(-50%);
}
.step-box:last-child::after {
  visibility: hidden;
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
.allocation-process-section {
  margin-top: 20px;
}

/* 分配层次对话框样式 - 复用processFlow.vue的样式 */
.allocation-level-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
}
.allocation-level-option {
  display: flex;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  background: #ffffff;
  border: 1px solid #e6f5f3;
  border-radius: 8px;
  transition: all 0.3s;
}
.allocation-level-option:hover {
  border-color: #009688;
  box-shadow: 0 2px 12px rgb(0 0 0 / 10%);
  transform: translateY(-2px);
}
.level-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin-right: 16px;
  color: #009688;
  background: #e6f5f3;
  border-radius: 8px;
}
.level-info {
  flex: 1;
}
.level-info h4 {
  margin: 0 0 4px;
  font-size: 16px;
  color: #303133;
}
.level-info p {
  margin: 0;
  font-size: 13px;
  color: #909399;
}
</style>
