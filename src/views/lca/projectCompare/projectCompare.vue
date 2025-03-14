<template>
  <div class="data-results">
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">项目信息对比</span>
      </div>
      <el-table :data="projectInfoData" stripe style="width: 100%">
        <el-table-column prop="infoName" label="对比项" width="180" />
        <el-table-column prop="project1Value" label="项目1" />
        <el-table-column prop="project2Value" label="项目2" />
      </el-table>
    </div>
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">AD对比分析</span>
      </div>
      <div ref="echarts1Ref" class="echarts"></div>
      <div class="description-container" style="margin-top: 20px">
        <p>{{ comparisonText }}</p>
      </div>
    </div>
    <!-- 新增PCF对比分析部分 -->
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">外购产品PCF对比分析</span>
      </div>
      <el-table :data="supplierComparisonData" stripe style="width: 100%">
        <el-table-column prop="materialName" label="材料名称" width="180" />
        <el-table-column prop="project1Supplier" label="项目1供应商" />
        <el-table-column prop="project2Supplier" label="项目2供应商" />
      </el-table>
      <div ref="echarts2Ref" class="echarts"></div>
      <div class="description-container" style="margin-top: 20px">
        <p>{{ pcfComparisonText }}</p>
      </div>
    </div>
    <!-- 工艺PCF对比分析部分 -->
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">工艺PCF对比分析</span>
      </div>
      <div ref="echarts3Ref" class="echarts"></div>
      <div class="description-container" style="margin-top: 20px">
        <p>{{ processComparisonText }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" name="useProtable">
import { ref, onMounted, computed, watch, nextTick } from "vue";
import * as echarts from "echarts";
import { useEcharts } from "@/hooks/useEcharts";
import { Project } from "@/api/interface";
import { getProjectData, getMaterialListData } from "@/utils/localStorageHandler";
import { useRoute } from "vue-router";
import { factorType } from "@/utils/serviceDict";
import { supplierList } from "@/assets/mock/mockData";

const route = useRoute();
const echarts1Ref = ref<HTMLElement>();
const echarts2Ref = ref<HTMLElement>(); // 新增PCF图表的引用
const echarts3Ref = ref<HTMLElement>(); // 新增工艺PCF图表的引用
/**实际使用的项目列表 */
const fetchedProjectList = ref<Partial<Project.ResProject>[]>([]);
const projectId1 = computed(() => route.query.projectId1 as string);
const projectId2 = computed(() => route.query.projectId2 as string);
// 添加 materialList 本地引用
const materialList = ref(getMaterialListData());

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
      },
      formatter: function (params) {
        return (
          params[0].name +
          "<br/>" +
          params[0].seriesName +
          ": " +
          params[0].value.toFixed(2) +
          " kgCO2eq<br/>" +
          params[1].seriesName +
          ": " +
          params[1].value.toFixed(2) +
          " kgCO2eq"
        );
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
          formatter: function (params) {
            return params.value.toFixed(2) + " kgCO2eq";
          }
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
          formatter: function (params) {
            return params.value.toFixed(2) + " kgCO2eq";
          }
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
  return `在两个项目的活动数据(AD)消耗对比中，项目1的${highType1.name}消耗最高，项目2的${highType2.name}消耗最高`;
});

// 获取项目PCF数据的通用函数
function getProjectPCFData(projectId: string) {
  const key = `PCF_values_${projectId}`;
  const savedData = localStorage.getItem(key);

  if (!savedData) {
    console.error(`项目 ${projectId} 的PCF数据未找到`);
    return [];
  }

  try {
    const pcfData = JSON.parse(savedData);

    if (Array.isArray(pcfData)) {
      return pcfData.map(item => ({
        name: item.material_Name || "未知材料",
        value: parseFloat(item.PCFvalue) || 0
      }));
    }

    return [];
  } catch (error) {
    console.error(`处理项目 ${projectId} 的PCF数据出错:`, error);
    return [];
  }
}

// 创建项目1的PCF数据计算属性
const pcfData1 = computed(() => {
  return getProjectPCFData(projectId1.value);
});

// 创建项目2的PCF数据计算属性
const pcfData2 = computed(() => {
  return getProjectPCFData(projectId2.value);
});
// 获取所有唯一的材料名称
const allMaterialNames = computed(() => {
  const allNames = new Set();
  pcfData1.value.forEach(item => allNames.add(item.name));
  pcfData2.value.forEach(item => allNames.add(item.name));
  return Array.from(allNames) as string[];
});

// 找出项目1中PCF值最高的材料
const highPCFMaterial1 = computed(() => {
  if (!pcfData1.value || pcfData1.value.length === 0) {
    return { name: "未知", value: 0 };
  }
  return pcfData1.value.reduce((max, current) => (current.value > max.value ? current : max), pcfData1.value[0]);
});

// 找出项目2中PCF值最高的材料
const highPCFMaterial2 = computed(() => {
  if (!pcfData2.value || pcfData2.value.length === 0) {
    return { name: "未知", value: 0 };
  }
  return pcfData2.value.reduce((max, current) => (current.value > max.value ? current : max), pcfData2.value[0]);
});

// 生成PCF对比文本
const pcfComparisonText = computed(() => {
  const highMaterial1 = highPCFMaterial1.value;
  const highMaterial2 = highPCFMaterial2.value;
  return `在两个项目的PCF对比中，项目1的${highMaterial1.name}PCF值为${highMaterial1.value}kgCO₂eq，项目2的${highMaterial2.name}PCF值为${highMaterial2.value}kgCO₂eq。`;
});

// 初始化PCF对比分析图表
const initChart_PCFComparison = () => {
  if (!echarts2Ref.value) return;
  const myChart = echarts.init(echarts2Ref.value);

  // 构建项目1的数据
  const project1Data = allMaterialNames.value.map(materialName => {
    const item = pcfData1.value.find(d => d.name === materialName);
    return item ? item.value : 0;
  });

  // 构建项目2的数据
  const project2Data = allMaterialNames.value.map(materialName => {
    const item = pcfData2.value.find(d => d.name === materialName);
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
      data: allMaterialNames.value,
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

// 供应商对比数据
const supplierComparisonData = computed(() => {
  // 如果PCF数据为空，返回空数组
  if (!pcfData1.value.length || !pcfData2.value.length) return [];

  // 获取原始PCF数据，包含材料ID
  const rawPcfData1 = getRawProjectPCFData(projectId1.value);
  const rawPcfData2 = getRawProjectPCFData(projectId2.value);

  // 找出两个项目中共同的材料名称
  const commonMaterials = new Set();
  pcfData1.value.forEach(item1 => {
    pcfData2.value.forEach(item2 => {
      if (item1.name === item2.name) {
        commonMaterials.add(item1.name);
      }
    });
  });

  // 生成供应商对比数据
  return Array.from(commonMaterials).map(materialName => {
    // 获取两个项目中该材料的实际ID
    const materialInfo1 = rawPcfData1.find(item => item.material_Name === materialName);
    const materialInfo2 = rawPcfData2.find(item => item.material_Name === materialName);

    // 使用材料ID查找材料
    const material1 = materialInfo1?.material_ID
      ? materialList.value.find(m => m.id === materialInfo1.material_ID)
      : materialList.value.find(m => m.materialName === materialName);

    const material2 = materialInfo2?.material_ID
      ? materialList.value.find(m => m.id === materialInfo2.material_ID)
      : materialList.value.find(m => m.materialName === materialName);

    // 查找供应商
    const supplier1 = material1?.supplierId
      ? supplierList.value.find(s => s.id === material1.supplierId)?.supplierName || "未知供应商"
      : "未知供应商";

    const supplier2 = material2?.supplierId
      ? supplierList.value.find(s => s.id === material2.supplierId)?.supplierName || "未知供应商"
      : "未知供应商";

    return {
      materialName,
      project1Supplier: supplier1,
      project2Supplier: supplier2
    };
  });
});

// 新增：获取原始PCF数据（包含材料ID）
function getRawProjectPCFData(projectId: string) {
  const key = `PCF_values_${projectId}`;
  const savedData = localStorage.getItem(key);

  if (!savedData) {
    console.error(`项目 ${projectId} 的PCF数据未找到`);
    return [];
  }

  try {
    return JSON.parse(savedData) || [];
  } catch (error) {
    console.error(`处理项目 ${projectId} 的PCF数据出错:`, error);
    return [];
  }
}

// 获取项目的目标与范围数据
function getProjectPurposeScope(projectId: string) {
  const key = `purposeScopeData_${projectId}`;
  const savedData = localStorage.getItem(key);

  if (!savedData) {
    console.error(`项目 ${projectId} 的目标与范围数据未找到`);
    return null;
  }

  try {
    return JSON.parse(savedData);
  } catch (error) {
    console.error(`处理项目 ${projectId} 的目标与范围数据出错:`, error);
    return null;
  }
}

// 项目信息对比数据
const projectInfoData = computed(() => {
  const project1Data = getProjectPurposeScope(projectId1.value);
  const project2Data = getProjectPurposeScope(projectId2.value);

  // 如果任一项目数据为空，返回空数组
  if (!project1Data || !project2Data) return [];

  // 构建对比数据
  return [
    {
      infoName: "产品名称",
      project1Value: project1Data.productName || "未设置",
      project2Value: project2Data.productName || "未设置"
    },
    {
      infoName: "系统边界",
      project1Value: project1Data.systemBoundary || "未设置",
      project2Value: project2Data.systemBoundary || "未设置"
    },
    {
      infoName: "功能单位",
      project1Value: project1Data.functionalUnit || "未设置",
      project2Value: project2Data.functionalUnit || "未设置"
    },
    {
      infoName: "数据采集开始时间",
      project1Value: project1Data.dataCollectionTime?.[0] || "未设置",
      project2Value: project2Data.dataCollectionTime?.[0] || "未设置"
    },
    {
      infoName: "数据采集结束时间",
      project1Value: project1Data.dataCollectionTime?.[1] || "未设置",
      project2Value: project2Data.dataCollectionTime?.[1] || "未设置"
    },
    {
      infoName: "数据取舍原则",
      project1Value: project1Data.dataPrinciple || "未设置",
      project2Value: project2Data.dataPrinciple || "未设置"
    },
    {
      infoName: "数据质量要求",
      project1Value: project1Data.dataQuality || "未设置",
      project2Value: project2Data.dataQuality || "未设置"
    },
    {
      infoName: "核算依据",
      project1Value: project1Data.accountingBasis || "未设置",
      project2Value: project2Data.accountingBasis || "未设置"
    }
  ];
});

// 获取项目工艺PCF数据的通用函数
function getProjectProcessData(projectId: string) {
  const key = `processData_${projectId}`;
  const savedData = localStorage.getItem(key);

  if (!savedData) {
    console.error(`项目 ${projectId} 的工艺PCF数据未找到`);
    return [];
  }

  try {
    const processData = JSON.parse(savedData);

    if (Array.isArray(processData)) {
      // 合并相同name的项，value相加
      const processMap = new Map();

      processData.forEach(item => {
        const name = item.name || "未知工艺";
        const value = parseFloat(item.value) || 0;

        if (processMap.has(name)) {
          processMap.set(name, processMap.get(name) + value);
        } else {
          processMap.set(name, value);
        }
      });

      return Array.from(processMap).map(([name, value]) => ({ name, value }));
    }

    return [];
  } catch (error) {
    console.error(`处理项目 ${projectId} 的工艺PCF数据出错:`, error);
    return [];
  }
}

// 创建项目1的工艺PCF数据计算属性
const processData1 = computed(() => {
  return getProjectProcessData(projectId1.value);
});

// 创建项目2的工艺PCF数据计算属性
const processData2 = computed(() => {
  return getProjectProcessData(projectId2.value);
});

// 获取所有唯一的工艺名称
const allProcessNames = computed(() => {
  const allNames = new Set();
  processData1.value.forEach(item => allNames.add(item.name));
  processData2.value.forEach(item => allNames.add(item.name));
  return Array.from(allNames) as string[];
});

// 找出项目1中PCF值最高的工艺
const highProcessPCF1 = computed(() => {
  if (!processData1.value || processData1.value.length === 0) {
    return { name: "未知", value: 0 };
  }
  return processData1.value.reduce((max, current) => (current.value > max.value ? current : max), processData1.value[0]);
});

// 找出项目2中PCF值最高的工艺
const highProcessPCF2 = computed(() => {
  if (!processData2.value || processData2.value.length === 0) {
    return { name: "未知", value: 0 };
  }
  return processData2.value.reduce((max, current) => (current.value > max.value ? current : max), processData2.value[0]);
});

// 生成工艺PCF对比文本
const processComparisonText = computed(() => {
  const highProcess1 = highProcessPCF1.value;
  const highProcess2 = highProcessPCF2.value;
  return `在两个项目的工艺PCF对比中，项目1的${highProcess1.name}PCF值为${highProcess1.value.toFixed(2)}kgCO₂eq，项目2的${
    highProcess2.name
  }PCF值为${highProcess2.value.toFixed(2)}kgCO₂eq。`;
});

// 初始化工艺PCF对比分析图表
const initChart_ProcessComparison = () => {
  if (!echarts3Ref.value) return;
  const myChart = echarts.init(echarts3Ref.value);

  // 构建项目1的数据
  const project1Data = allProcessNames.value.map(processName => {
    const item = processData1.value.find(d => d.name === processName);
    return item ? parseFloat(item.value.toFixed(2)) : 0;
  });

  // 构建项目2的数据
  const project2Data = allProcessNames.value.map(processName => {
    const item = processData2.value.find(d => d.name === processName);
    return item ? parseFloat(item.value.toFixed(2)) : 0;
  });

  // 获取项目名称
  const project1Name = "项目1";
  const project2Name = "项目2";

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "shadow"
      },
      formatter: function (params) {
        return (
          params[0].name +
          "<br/>" +
          params[0].seriesName +
          ": " +
          params[0].value.toFixed(2) +
          " kgCO2eq<br/>" +
          params[1].seriesName +
          ": " +
          params[1].value.toFixed(2) +
          " kgCO2eq"
        );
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
      data: allProcessNames.value,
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
          formatter: function (params) {
            return params.value.toFixed(2) + " kgCO2eq";
          }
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
          formatter: function (params) {
            return params.value.toFixed(2) + " kgCO2eq";
          }
        }
      }
    ]
  };
  useEcharts(myChart, option);
};

// 挂载函数
onMounted(async () => {
  // 初始化项目
  fetchedProjectList.value = getProjectData();
  await nextTick(); // 确保数据加载完成
  console.log(111);
  initChart_ADConsumption();
  initChart_PCFComparison();
  initChart_ProcessComparison();
});

// 监听 fetchedProjectList 的变化并更新图表
watch(
  () => fetchedProjectList.value,
  newVal => {
    if (newVal.length > 0) {
      initChart_ADConsumption();
      initChart_PCFComparison();
      initChart_ProcessComparison();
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
watch(
  [() => pcfData1.value, () => pcfData2.value],
  () => {
    initChart_PCFComparison();
  },
  { deep: true }
);
watch(
  [() => processData1.value, () => processData2.value],
  () => {
    initChart_ProcessComparison();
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
