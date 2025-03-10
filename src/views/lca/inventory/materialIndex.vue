<template>
  <div class="table-box">
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="(step, index) in steps" :key="index" :class="['step-box', { active: index === 2 }]">
          {{ step }}
        </div>
      </div>
      <button class="nav-button" @click="handleNext">下一步</button>
    </div>
    <ProTable ref="proTable" title="生产活动列表" :columns="columns" :data="projectActivities">
      <!-- 表格 header 按钮 -->
      <!-- <template #tableHeader>
        <div class="header-container">
          <SelectFilter :data="filterData" @change="changeFilter" :default-values="filterResult" />
        </div>
      </template> -->
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="EditPen" @click="goToModal(scope.row)">碳排放数值收集</el-button>
      </template>
    </ProTable>
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="tsx" name="useProTable">
import { ref, onMounted } from "vue";
import { FlowChart, SelfMadeEmission } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { EditPen } from "@element-plus/icons-vue";
// import { materialType } from "@/utils/serviceDict";
import { useRouter, useRoute } from "vue-router";
import { flowChartList, selfMadeEmissionList } from "@/assets/mock/mockData"; // 引入mock数据

const router = useRouter();
const route = useRoute();

// 从路由参数中获取 projectId
const projectId = route.params.projectId;

// const filterResult = ref({ state: "1" });
// const changeFilter = (val: typeof filterResult.value) => {
//   filterResult.value = val;
//   if (val.state === "2") {
//     router.push({
//       path: `/lca/inventory/productIndex/${projectId}`
//     });
//   }
// };

const steps = ["产品碳排放源分析", "外购零部件碳排放值收集", "产品生产装配碳排放值收集"];

// 上一步
const goToPreviousStep = () => {
  router.push(`/lca/inventory/structureTree/${projectId}`);
};

// 修改下一步按钮的处理函数
const handleNext = () => {
  // 获取当前项目的所有流程图数据
  const materialFlowCharts = flowChartList.value.filter(item => item.projectId === projectId && item.objectType === "1");
  const assemblyFlowChart = flowChartList.value.find(item => item.projectId === projectId && item.objectType === "0");

  // 创建合并后的节点数组
  const allFlowCharts: FlowChart.ResFlowChart[] = [];

  // 添加物料工艺节点
  materialFlowCharts.forEach(flowChart => {
    if (flowChart.nodes) {
      allFlowCharts.push({
        projectId: projectId as string,
        objectId: flowChart.objectId || "",
        objectType: flowChart.objectType || "",
        nodes: flowChart.nodes
      });
    }
  });

  // 添加装配工艺节点
  if (assemblyFlowChart?.nodes) {
    allFlowCharts.push({
      projectId: projectId as string,
      objectId: assemblyFlowChart.objectId || "",
      objectType: assemblyFlowChart.objectType || "",
      nodes: assemblyFlowChart.nodes
    });
  }

  // 检查是否有分配获取的数据源
  const hasAllocationDataSource = allFlowCharts.some(flowChart =>
    flowChart.nodes.some(node => node.inputNodes.some(input => input.dataSource === "分配获取"))
  );

  // 处理 localStorage
  const storageKey = `needAllocation_${projectId}`;
  if (hasAllocationDataSource) {
    localStorage.setItem(storageKey, "true");
  } else {
    // 如果没有分配节点，删除对应的 localStorage
    localStorage.removeItem(storageKey);
  }

  // 将数据存入 localStorage
  const carbonEmissionStorageKey = `processCarbonEmission_${projectId}`;
  localStorage.setItem(carbonEmissionStorageKey, JSON.stringify(allFlowCharts));
  console.log("将流程图节点数据存入 localStorage:", carbonEmissionStorageKey);

  // 根据是否有分配获取的数据源决定跳转路径
  if (hasAllocationDataSource) {
    router.push(`/lca/impact/allocation/${projectId}`);
  } else {
    router.push(`/lca/impact/index/${projectId}`);
  }
};

// 获取 ProTable 元素，调用其获取刷新数据方法（还能获取到当前查询参数，方便导出携带参数）
const proTable = ref<ProTableInstance>();

const goToModal = (row: any) => {
  // 如果是产品装配（processId为0），使用特殊的路由参数
  if (row.processId === "0") {
    router.push({
      path: `/lca/inventory/processFlow/${projectId}/0/0`
    });
  } else {
    // 其他情况保持原有逻辑
    router.push({
      path: `/lca/inventory/processFlow/${projectId}/1/${row.processId}`
    });
  }
};

const projectActivities = ref<SelfMadeEmission.ResSelfMadeEmission[]>([]);

// 修改表格配置项以匹配新的数据结构
const columns: ColumnProps<SelfMadeEmission.ResSelfMadeEmission>[] = [
  {
    prop: "processName",
    label: "生产活动"
  },
  {
    prop: "emissions",
    label: "碳排放源"
  },
  { prop: "operation", label: "操作", fixed: "right", width: 400 }
];

// 获取当前项目的所有生产活动
const getCurrentProjectActivities = () => {
  const currentProjectId = route.params.projectId;
  const activities = selfMadeEmissionList.value.filter(item => item.projectId === currentProjectId.toString());

  return activities.map(activity => ({
    projectId: activity.projectId || currentProjectId.toString(),
    processId: activity.processId || "0",
    processName: activity.processName === "产品装配" ? "产品装配" : activity.processName + "制造",
    emissions: activity.emissions || "暂未定义"
  }));
};

onMounted(() => {
  // 获取当前项目的生产活动
  projectActivities.value = getCurrentProjectActivities();
});
</script>

<style>
/* 确保 ElMessage 显示在最上层 */
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  margin-bottom: 20px; /* 添加底部间距 */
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

/* 添加新的样式 */
.header-container {
  display: flex;
  align-items: center;
}

/* 数据来源选择对话框样式 */
.data-source-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
}
.data-source-option {
  display: flex;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  background: #ffffff;
  border: 1px solid #e6f5f3;
  border-radius: 8px;
  transition: all 0.3s;
}
.data-source-option:hover {
  border-color: #009688;
  box-shadow: 0 2px 12px rgb(0 0 0 / 10%);
  transform: translateY(-2px);
}
.source-icon {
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
.source-info {
  flex: 1;
}
.source-info h4 {
  margin: 0 0 4px;
  font-size: 16px;
  color: #303133;
}
.source-info p {
  margin: 0;
  font-size: 13px;
  color: #909399;
}
</style>
