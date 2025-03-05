<template>
  <div class="data-results">
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">AD对比分析</span>
      </div>
      <div ref="echarts1Ref" class="echarts"></div>
      <div class="description-container" style="margin-top: 20px">
        <p>{{ comparisonText }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" name="useProtable">
import { ref, onMounted, computed, watch, nextTick } from "vue";
import * as echarts from "echarts";
import { useEcharts } from "@/hooks/useEcharts";
import { Project } from "@/api/interface";
import { getProjectData } from "@/utils/localStorageHandler";
import { useRoute } from "vue-router";
import { factorType } from "@/utils/serviceDict";

const route = useRoute();
const echarts1Ref = ref<HTMLElement>();
/**实际使用的项目列表 */
const fetchedProjectList = ref<Partial<Project.ResProject>[]>([]);
const projectId1 = computed(() => route.query.projectId1 as string);
const projectId2 = computed(() => route.query.projectId2 as string);

// 获取排放源标签
const getEmissionSourceLabel = (type: number) => {
  const source = factorType.find(f => f.value === type);
  return source ? source.label : type;
};

// 获取项目AD消耗数据的通用函数
function getProjectADConsumptionData(projectId: string) {
  const key = `processCarbonEmission_${projectId}`;
  const savedData = localStorage.getItem(key);

  if (!savedData) {
    console.error(`项目 ${projectId} 的AD消耗数据未找到`);
    return [];
  }

  try {
    const processData = JSON.parse(savedData);
    const adTypeMap = new Map();

    // 遍历所有流程图数据
    if (Array.isArray(processData)) {
      processData.forEach(flowChart => {
        if (flowChart.nodes && Array.isArray(flowChart.nodes)) {
          // 遍历每个节点
          flowChart.nodes.forEach(node => {
            if (node.inputNodes && Array.isArray(node.inputNodes)) {
              // 遍历每个输入节点
              node.inputNodes.forEach(input => {
                if (input.inputType && input.inputPCF) {
                  const typeName = getEmissionSourceLabel(input.inputType);
                  const pcfValue = parseFloat(input.inputPCF) || 0;

                  // 如果已存在该类型，则累加PCF值
                  if (adTypeMap.has(typeName)) {
                    adTypeMap.set(typeName, adTypeMap.get(typeName) + pcfValue);
                  } else {
                    adTypeMap.set(typeName, pcfValue);
                  }
                }
              });
            }
          });
        }
      });
    }

    // 转换为数组形式以便在图表中使用
    return Array.from(adTypeMap).map(([name, value]) => ({ name, value }));
  } catch (error) {
    console.error(`处理项目 ${projectId} 的AD消耗数据出错:`, error);
    return [];
  }
}

// 创建项目1的AD消耗数据计算属性
const adConsumptionData1 = computed(() => {
  return getProjectADConsumptionData(projectId1.value);
});

// 创建项目2的AD消耗数据计算属性
const adConsumptionData2 = computed(() => {
  return getProjectADConsumptionData(projectId2.value);
});

// 获取所有唯一的AD类型名称
const allADTypes = computed(() => {
  const allTypes = new Set();
  adConsumptionData1.value.forEach(item => allTypes.add(item.name));
  adConsumptionData2.value.forEach(item => allTypes.add(item.name));
  return Array.from(allTypes) as string[];
});

// 找出项目1中碳排放最高的AD类型
const highADType1 = computed(() => {
  if (!adConsumptionData1.value || adConsumptionData1.value.length === 0) {
    return { name: "未知", value: 0 };
  }
  return adConsumptionData1.value.reduce(
    (max, current) => (current.value > max.value ? current : max),
    adConsumptionData1.value[0]
  );
});

// 找出项目2中碳排放最高的AD类型
const highADType2 = computed(() => {
  if (!adConsumptionData2.value || adConsumptionData2.value.length === 0) {
    return { name: "未知", value: 0 };
  }
  return adConsumptionData2.value.reduce(
    (max, current) => (current.value > max.value ? current : max),
    adConsumptionData2.value[0]
  );
});

// 获取所有项目中碳排放最高的AD类型
const highADType = computed(() => {
  if (highADType1.value.value >= highADType2.value.value) {
    return highADType1.value;
  } else {
    return highADType2.value;
  }
});

// 提取高AD类型的名称和数值
const highADTypeName = computed(() => highADType.value.name || "未知类型");

// 初始化AD消耗对比分析图表
const initChart_ADConsumption = () => {
  if (!echarts1Ref.value) return;
  const myChart = echarts.init(echarts1Ref.value);

  // 构建项目1的数据
  const project1Data = allADTypes.value.map(typeName => {
    const item = adConsumptionData1.value.find(d => d.name === typeName);
    return item ? item.value : 0;
  });

  // 构建项目2的数据
  const project2Data = allADTypes.value.map(typeName => {
    const item = adConsumptionData2.value.find(d => d.name === typeName);
    return item ? item.value : 0;
  });

  // 获取项目名称
  const project1Name = "项目1";
  const project2Name = "项目2";

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "shadow"
      }
    },
    legend: {
      data: [project1Name, project2Name]
    },
    grid: {
      left: "3%",
      right: "10%",
      bottom: "15%",
      containLabel: true
    },
    xAxis: {
      type: "category",
      data: allADTypes.value,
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
        name: project1Name,
        type: "bar",
        barWidth: "30%",
        data: project1Data,
        itemStyle: {
          color: "#6B9DFE",
          borderRadius: [8, 8, 0, 0]
        },
        label: {
          show: true,
          position: "top",
          formatter: "{c} kgCO2eq"
        }
      },
      {
        name: project2Name,
        type: "bar",
        barWidth: "30%",
        data: project2Data,
        itemStyle: {
          color: "#4ECB73",
          borderRadius: [8, 8, 0, 0]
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

// 更新描述文本
const comparisonText = computed(() => {
  const highType1 = highADType1.value;
  const highType2 = highADType2.value;
  return `在两个项目的活动数据(AD)消耗对比中，项目1的${highType1.name}消耗为${highType1.value}kgCO₂eq，项目2的${highType2.name}消耗为${highType2.value}kgCO₂eq。总体来看，${highADTypeName.value}的碳排放值都较高。`;
});

// 挂载函数
onMounted(async () => {
  // 初始化项目
  fetchedProjectList.value = getProjectData();
  await nextTick(); // 确保数据加载完成
  console.log(111);
  initChart_ADConsumption();
});

// 监听 fetchedProjectList 的变化并更新图表
watch(
  () => fetchedProjectList.value,
  newVal => {
    if (newVal.length > 0) {
      initChart_ADConsumption();
    }
  },
  { immediate: true }
);

// 监听项目数据变化
watch(
  [() => adConsumptionData1.value, () => adConsumptionData2.value],
  () => {
    initChart_ADConsumption();
  },
  { deep: true }
);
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
