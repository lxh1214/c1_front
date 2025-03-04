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
        <span class="table-title">内部工序与外部材料PCF比较</span>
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

<script setup lang="ts" name="useProtable">
import { ref, onMounted, computed, watch, nextTick } from "vue";
import * as echarts from "echarts";
import { useEcharts } from "@/hooks/useEcharts";
import { materialList } from "@/assets/mock/mockData";
import { Project } from "@/api/interface";
import { getProjectData } from "@/utils/localStorageHandler";
import { useRoute } from "vue-router";

const route = useRoute();
const projectId = route.params.projectId;
const echarts1Ref = ref<HTMLElement>();
const echarts2Ref = ref<HTMLElement>();
const echarts3Ref = ref<HTMLElement>();
/**实际使用的项目列表 */
const fetchedProjectList = ref<Partial<Project.ResProject>[]>([]);
const project = computed(() => fetchedProjectList.value.find(item => item.id === projectId));

// 计算 `processTotalCF`
const processTotalCF = computed(() => {
  const key = `processData_${projectId}`;
  // 尝试从缓存中获取数据
  const savedData = localStorage.getItem(key);
  if (savedData) {
    // 如果缓存中有数据，直接返回
    return JSON.parse(savedData);
  } else {
    console.error("工序数据未找到");
    return [];
  }
});

// 计算外购材料的碳足迹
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

// 挂载函数
onMounted(async () => {
  // 初始化项目
  fetchedProjectList.value = getProjectData();
  await nextTick(); // 确保数据加载完成
  initChart_outMaterial();
  initChart_inAndOut();
  initChart_Process();
});

// 监听 fetchedProjectList 的变化并更新图表
watch(
  () => fetchedProjectList.value,
  newVal => {
    if (newVal.length > 0) {
      initChart_outMaterial();
      initChart_inAndOut();
      initChart_Process();
    }
  },
  { immediate: true }
);

// 计算PCF最高的材料名称
const highPCFMaterial = computed(() => {
  if (PCFs_outMaterial.value.length === 0) return { materialName: "未知", PCF: 0 };
  return PCFs_outMaterial.value.reduce((max, current) => (current.PCF > max.PCF ? current : max), PCFs_outMaterial.value[0]);
});

// 提取高PCF的材料名称和数值
const highPCFMaterialName = computed(() => highPCFMaterial.value.materialName);
const highPCFValue = computed(() => highPCFMaterial.value.PCF);

// 计算所有外购材料PCF的总和
const totalPCFValue = computed(() => {
  return PCFs_outMaterial.value.reduce((sum, current) => sum + current.PCF, 0);
});

// 计算所有内部流程PCF的总和
const totalProcessValue = computed(() => {
  return processTotalCF.value.reduce((sum, current) => sum + current.value, 0);
});

/**内部工序与外部材料PCF比较 */
const comparePCF = computed(() => {
  if (totalPCFValue.value > totalProcessValue.value) {
    return "外购材料的碳排放更大";
  } else if (totalPCFValue.value < totalProcessValue.value) {
    return "内部工序的碳排放更大";
  } else {
    return "外购材料和内部工序的碳排放相等";
  }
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
      right: "10%",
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
    { name: "内部工序", value: totalProcessValue.value }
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
      right: "10%",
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
