<template>
  <div class="data-results">
    <div class="table-container">
      <div class="table-header">
        <span class="table-title">外购材料碳排放分析</span>
      </div>
      <div ref="echarts1Ref" class="echarts"></div>
      <div class="description-container" style="margin-top: 20px">
        <p>
          <span>某些材料的PCF值相对较高，需要引起注意。具体来说，</span>
          <span>{{ highPCFMaterialName }}</span>
          <span>的PCF值为</span>
          <span>{{ highPCFValue }}</span>
          <span>kgCO₂eq，显著高于其他材料。</span>
        </p>
      </div>
    </div>
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">内部工艺与外部材料PCF比较</span>
      </div>
      <div ref="echarts2Ref" class="echarts"></div>
      <div class="description-container" style="margin-top: 20px">
        <p>
          <span>{{ comparePCF }}</span>
        </p>
      </div>
    </div>
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">单元过程碳排放值</span>
      </div>
      <div ref="echarts3Ref" class="echarts"></div>
      <div class="description-container" style="margin-top: 20px"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import * as echarts from "echarts";
import { useEcharts } from "@/hooks/useEcharts";
import { materialList, flowChartList } from "@/assets/mock/mockData";
import { FlowChart, Project } from "@/api/interface";
import { getProjectData } from "@/utils/localStorageHandler";
const echarts1Ref = ref<HTMLElement>();
const echarts2Ref = ref<HTMLElement>();
const echarts3Ref = ref<HTMLElement>();
const currentProjectId = "1";
// 挂载函数
onMounted(() => {
  // 初始化项目
  fetchedProjectList.value = getProjectData();
  // 初始化图表
  initChart_outMaterial();
  initChart_inAndOut();
  initChart_Process();
});
/**实际使用的项目列表 */
const fetchedProjectList = ref<Partial<Project.ResProject>[]>([]);
const project = computed(() => fetchedProjectList.value.find(item => item.id === currentProjectId));
const processData = ref<FlowChart.FlowChartNode[]>([]);
// 存储每个输入节点的碳足迹值
const nodeCFMap = ref(new Map<string, number>());
// 计算每个工艺的总碳足迹
const PCFs_outMaterial = computed(() => {
  if (project.value && project.value.outPCFs) {
    return project.value.outPCFs.map(out => {
      const material = materialList.value.find(m => m.id === out.outMaterialID);
      return {
        materialName: material ? material.materialName : "未知材料",
        PCF: Number(out.PCF) // 保留两位小数
      };
    });
  } else {
    console.error("项目未找到");
    return [];
  }
});

// 计算PCF最高的材料名称
const highPCFMaterial = computed(() => {
  if (PCFs_outMaterial.value.length === 0) return { materialName: "未知", PCF: 0 };

  return PCFs_outMaterial.value.reduce((max, current) => (current.PCF > max.PCF ? current : max), PCFs_outMaterial.value[0]);
});

// 提取高PCF的材料名称和数值
const highPCFMaterialName = computed(() => highPCFMaterial.value.materialName);
const highPCFValue = computed(() => highPCFMaterial.value.PCF);

// 计算所有材料PCF的总和
const totalPCFValue = computed(() => {
  return PCFs_outMaterial.value.reduce((sum, current) => sum + current.PCF, 0);
});
const tempData = 133.2;
/**内部工艺与外部材料PCF比较 */
const comparePCF = computed(() => {
  if (totalPCFValue.value > tempData) {
    return "外购材料的碳排放更大";
  } else if (totalPCFValue.value < tempData) {
    return "内部工艺的碳排放更大";
  } else {
    return "外购材料和内部工艺的碳排放相等";
  }
});

/**单位流程数据 */
// 先从 localStorage 中查找流程图数据
const key = `flowChart_${project.value?.id}_2_1`;
const savedFlowChart = localStorage.getItem(key);

if (savedFlowChart) {
  // 如果找到本地存储的数据，直接使用
  const flowChartData = JSON.parse(savedFlowChart);
  processData.value = flowChartData.nodes;
  console.log("从 localStorage 加载流程图数据:", processData.value);
} else {
  // 如果没有找到本地存储的数据，从 flowChartList 中查找
  const productFlowChart = flowChartList.value.find(flow => flow.projectId === project.value?.id && flow.objectType === "2");

  if (productFlowChart && productFlowChart.nodes) {
    processData.value = productFlowChart.nodes;
    console.log("从 flowChartList 加载节点数据:", processData.value);
  } else {
    console.warn("未找到匹配的流程图数据");
  }
}

// 获取或生成节点的碳足迹值
const getNodeCF = (nodeId: string) => {
  if (!nodeCFMap.value.has(nodeId)) {
    nodeCFMap.value.set(nodeId, Number((Math.random() * 100 + 100).toFixed(2)));
  }
  return nodeCFMap.value.get(nodeId);
};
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

/**初始化图表_外购材料 */
const initChart_outMaterial = () => {
  if (!echarts1Ref.value) return;
  const myChart = echarts.init(echarts1Ref.value);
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
      data: PCFs_outMaterial.value.map(item => item.materialName),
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
        data: PCFs_outMaterial.value.map(item => item.PCF),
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

/**初始化图表_外购材料 */
const initChart_inAndOut = () => {
  if (!echarts2Ref.value) return;
  const myChart = echarts.init(echarts2Ref.value);

  // 数据来源
  const pieData = [
    { name: "外购材料", value: totalPCFValue.value },
    { name: "内部工艺", value: tempData }
  ];

  const option = {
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
        radius: ["40%", "70%"], // 形成环形饼图
        label: {
          show: true,
          position: "outside",
          formatter: "{b}: {c} kgCO₂eq ({d}%)"
        },
        data: pieData,
        emphasis: {
          itemStyle: {
            color: "#6B9DFE"
          }
        }
      }
    ]
  };

  useEcharts(myChart, option);
};
const initChart_Process = () => {
  if (!echarts3Ref.value) return;
  const myChart = echarts.init(echarts3Ref.value);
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
</script>
<style>
.table-container {
  padding: 20px;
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
.echarts {
  width: 100%;
  height: 400px;
}
</style>
