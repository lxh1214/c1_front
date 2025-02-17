<template>
  <div class="data-results">
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="(step, index) in steps" :key="index" :class="['step-box', { active: index === 1 }]">
          {{ step }}
        </div>
      </div>
      <button class="nav-button" @click="goToNextStep">下一步</button>
    </div>

    <!-- 添加产品信息和碳足迹容器 -->
    <div class="info-card">
      <div class="info-content-row">
        <div class="product-name">
          <span class="info-label">产品名称：</span>
          <span class="info-value">{{ productName }}</span>
        </div>
        <div class="carbon-footprint">
          <span class="info-label">总碳足迹：</span>
          <span class="footprint-value">{{ totalPcf }}</span>
          <span class="unit">kg/CO₂eq </span>
        </div>
      </div>
    </div>

    <div class="table-container">
      <div class="table-header">
        <span class="table-title">工艺流程清单</span>
      </div>
      <el-table :data="processData" style="width: 100%" border>
        <!-- 单元过程 -->
        <el-table-column prop="process.processName" label="单元过程名称" width="220" fixed="left">
          <template #default="{ row }">
            <div class="process-cell">
              <el-icon><Operation /></el-icon>
              <span>{{ row.process.processName || "-" }}</span>
            </div>
          </template>
        </el-table-column>

        <!-- 所属设备 -->
        <el-table-column prop="equipmentName" label="所属设备" width="220">
          <template #default="{ row }">
            <div class="equipment-cell">
              <el-icon><Monitor /></el-icon>
              <span>{{ row.equipmentName || "-" }}</span>
            </div>
          </template>
        </el-table-column>

        <!-- 输入/输出类型 -->
        <el-table-column label="输入/输出" width="220">
          <template #default="{ row }">
            <div class="io-type">
              <template v-if="row.inputNodes && row.inputNodes.length">
                <div v-for="(input, index) in row.inputNodes" :key="input.inputType" class="io-wrapper">
                  <div class="io-item input">
                    <span>输入</span>
                  </div>
                  <div v-if="index !== row.inputNodes.length - 1 || row.outputNodes.length > 0" class="divider"></div>
                </div>
              </template>
              <template v-if="row.outputNodes && row.outputNodes.length">
                <div v-for="(output, index) in row.outputNodes" :key="output.outputName" class="io-wrapper">
                  <div class="io-item output">
                    <span>输出</span>
                  </div>
                  <div v-if="index !== row.outputNodes.length - 1" class="divider"></div>
                </div>
              </template>
            </div>
          </template>
        </el-table-column>

        <!-- 碳排放源 -->
        <el-table-column label="碳排放源" min-width="220">
          <template #default="{ row }">
            <div class="emission-sources">
              <template v-if="row.inputNodes && row.inputNodes.length">
                <div v-for="(input, index) in row.inputNodes" :key="input.inputType" class="source-wrapper">
                  <span class="source-type">{{ getEmissionSourceLabel(input.inputType) || "-" }}</span>
                  <div v-if="index !== row.inputNodes.length - 1 || row.outputNodes.length > 0" class="divider"></div>
                </div>
              </template>
              <template v-if="row.outputNodes && row.outputNodes.length">
                <div v-for="(output, index) in row.outputNodes" :key="output.outputName" class="source-wrapper">
                  <span class="source-type">{{ output.outputName || "-" }}</span>
                  <div v-if="index !== row.outputNodes.length - 1" class="divider"></div>
                </div>
              </template>
            </div>
          </template>
        </el-table-column>

        <!-- 用量 -->
        <el-table-column label="用量" min-width="220">
          <template #default="{ row }">
            <div class="consumption-wrapper">
              <template v-if="row.inputNodes && row.inputNodes.length">
                <div v-for="(input, index) in row.inputNodes" :key="input.inputType" class="consumption-container">
                  <div class="consumption-item">
                    <span class="amount">{{ input.inputConsumption || "-" }}</span>
                    <span class="unit">{{ getUnitLabel(input.inputUnit) || "-" }}</span>
                  </div>
                  <div v-if="index !== row.inputNodes.length - 1 || row.outputNodes.length > 0" class="divider"></div>
                </div>
              </template>
              <template v-if="row.outputNodes && row.outputNodes.length">
                <div v-for="(output, index) in row.outputNodes" :key="output.outputName" class="consumption-container">
                  <div class="consumption-item">
                    <span class="amount">{{ output.outputConsumption || "-" }}</span>
                    <span class="unit">{{ getUnitLabel(output.outputUnit) || "-" }}</span>
                  </div>
                  <div v-if="index !== row.outputNodes.length - 1" class="divider"></div>
                </div>
              </template>
            </div>
          </template>
        </el-table-column>

        <!-- 碳足迹 -->
        <el-table-column label="碳足迹" min-width="220">
          <template #default="{ row }">
            <div class="consumption-wrapper">
              <template v-if="row.inputNodes && row.inputNodes.length">
                <div v-for="(input, index) in row.inputNodes" :key="input.inputType" class="consumption-container">
                  <div class="consumption-item">
                    <span class="amount">{{ getNodeCF(input.inputType) }}</span>
                    <span class="unit">kgCO2eq</span>
                  </div>
                  <div v-if="index !== row.inputNodes.length - 1 || row.outputNodes.length > 0" class="divider"></div>
                </div>
              </template>
              <template v-if="row.outputNodes && row.outputNodes.length">
                <div v-for="(output, index) in row.outputNodes" :key="output.outputName" class="consumption-container">
                  <div class="consumption-item">
                    <span class="amount">{{ getNodeCF(output.outputName) }}</span>
                    <span class="unit">kgCO2eq</span>
                  </div>
                  <div v-if="index !== row.outputNodes.length - 1" class="divider"></div>
                </div>
              </template>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">单元过程碳排放值</span>
      </div>
      <div ref="echartsRef" class="echarts"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from "vue";
import * as echarts from "echarts";
import { useEcharts } from "@/hooks/useEcharts";
import { flowChartList, productList } from "@/assets/mock/mockData";
import { IOUnitType, factorType } from "@/utils/serviceDict";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();
const processData = ref<any[]>([]);
const steps = ref(["选择碳排放因子", "碳足迹计算结果"]);
const echartsRef = ref<HTMLElement>();

// 存储每个输入节点的碳足迹值
const nodeCFMap = ref(new Map<string, number>());

// 获取或生成节点的碳足迹值
const getNodeCF = (nodeId: string) => {
  if (!nodeCFMap.value.has(nodeId)) {
    nodeCFMap.value.set(nodeId, Number((Math.random() * 100 + 100).toFixed(2)));
  }
  return nodeCFMap.value.get(nodeId);
};

// 获取单位标签
const getUnitLabel = (unitValue: number) => {
  const unit = IOUnitType.find(u => u.value === unitValue);
  return unit ? unit.label : "";
};

// 获取排放源标签
const getEmissionSourceLabel = (type: number) => {
  const source = factorType.find(f => f.value === type);
  return source ? source.label : type;
};

// 上一步跳转
const goToPreviousStep = () => {
  router.push(`/lca/impact/index/${route.params.projectId}`);
};

// 下一步跳转
const goToNextStep = () => {
  router.push("/lca/interpretation");
};

// 获取流程图数据的方法
const getFlowChartData = (projectId: string) => {
  const key = `flowChart_${projectId}_2_${projectId}`;
  const savedFlowChart = localStorage.getItem(key);

  if (savedFlowChart) {
    const flowChartData = JSON.parse(savedFlowChart);
    processData.value = flowChartData.nodes || [];
    return flowChartData;
  }

  const productFlowChart = flowChartList.value.find(flow => flow.projectId === projectId && flow.objectType === "2");

  if (productFlowChart) {
    processData.value = productFlowChart.nodes || [];
    return productFlowChart;
  }

  return null;
};

// 获取产品名称
const productName = computed(() => {
  const flowChartData = getFlowChartData(route.params.projectId as string);
  if (flowChartData) {
    const product = productList.value.find(item => item.id === flowChartData.objectId);
    return product ? product.productName : "未知产品";
  }
  return "未知产品";
});

//获取总碳足迹值
const totalPcf = computed(() => {
  const projectId = route.params.projectId as string;
  const key = `pcfData_${projectId}`;
  const savedPcfData = localStorage.getItem(key) as string;
  const pcfData = JSON.parse(savedPcfData)
  return pcfData.pcfTotal
});

onMounted(() => {
  const projectId = route.params.projectId as string;
  console.log("组件挂载 - 开始加载数据");
  console.log("路由参数 projectId:", projectId);

  getFlowChartData(projectId);

  // 初始化图表
  initChart();
});

// 监听路由变化
watch(
  () => route.params.projectId,
  newProjectId => {
    if (newProjectId) {
      const productFlowChart = flowChartList.value.find(flow => flow.projectId === newProjectId && flow.objectType === "2");
      if (productFlowChart && productFlowChart.nodes) {
        processData.value = productFlowChart.nodes;
      }
    }
  }
);

// 计算每个工艺的总碳足迹
const processTotalCF = computed(() => {
  return processData.value.map((process: { inputNodes: any[]; process: { processName: any } }) => {
    const inputCFs = process.inputNodes.map(input => getNodeCF(input.inputType) || 0);
    const total = inputCFs.reduce((sum: number, cf: number) => sum + cf, 0);
    console.log("name:", process.process.processName, "value:", Number(total.toFixed(2)));
    return {
      name: process.process.processName,
      value: Number(total.toFixed(2))
    };
  });
});

const initChart = () => {
  if (!echartsRef.value) return;
  const myChart = echarts.init(echartsRef.value);
  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "shadow"
      }
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "15%",
      containLabel: true
    },
    xAxis: {
      type: "category",
      data: processTotalCF.value.map((item: { name: any }) => item.name),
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
        data: processTotalCF.value.map((item: { value: any }) => item.value),
        itemStyle: {
          color: "#C5D8FF",
          borderRadius: [12, 12, 0, 0]
        },
        emphasis: {
          itemStyle: {
            color: "#6B9DFE"
          }
        },
        label: {
          show: true,
          position: "top",
          formatter: "{c} kgCO2eq"
        }
      }
    ]
  };
  useEcharts(myChart, option);
};

// 监听数据变化,更新图表
watch(processTotalCF, () => {
  initChart();
});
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
  text-align: center;
  cursor: pointer;
  background-color: #f9f9f9;
  border: 1px solid #dcdcdc;
  border-radius: 5px;
  transition: all 0.3s;
}

/* 默认样式 */
.step-box:nth-child(1) {
  color: #777777;
  background-color: #f9f9f9;
}
.step-box:nth-child(2) {
  font-weight: bold;
  color: #009688;
  background-color: #e6f5f3;
  border-color: #009688;
}

/* 每个步骤框的箭头 */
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
.impact-container {
  height: 100vh;
  padding: 16px;
  background-color: var(--el-bg-color-page);
}
.table-container {
  padding: 20px;
  margin-top: 20px;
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
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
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
  --el-table-row-hover-bg-color: var(--el-color-primary-light-9);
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
.factor-dialog :deep(.el-dialog) {
  display: flex;
  flex-direction: column;
  max-height: 80vh;
}
.factor-dialog :deep(.el-dialog__body) {
  flex: 1;
  overflow-y: auto;
}
.echarts {
  width: 100%;
  height: 400px;
}
.product-info-container {
  display: flex;
  justify-content: center;
  padding: 20px;
  margin: 20px;
  background-color: #f4f6f8;
  border-radius: 8px;
}
.info-card {
  padding: 16px 24px;
  margin: 20px 0;
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgb(0 0 0 / 5%);
}
.info-content-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.product-name {
  display: flex;
  gap: 8px;
  align-items: center;
}
.info-label {
  font-size: 15px;
  color: #606266;
}
.info-value {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}
.carbon-footprint {
  display: flex;
  gap: 12px;
  align-items: center;
}
.footprint-value {
  font-size: 20px;
  font-weight: bold;
  color: #009688;
}
</style>
