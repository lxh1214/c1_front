<template>
  <div class="data-results">
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">项目信息对比</span>
      </div>
      <el-table :data="projectInfoData" stripe style="width: 100%">
        <el-table-column prop="infoName" label="对比项" width="180" />
        <el-table-column
          v-for="(id, index) in projectIds"
          :key="id"
          :prop="`project${index + 1}Value`"
          :label="`项目${index + 1}`"
        />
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
      <!-- 修改表格，支持多列 -->
      <el-table :data="supplierComparisonData" stripe style="width: 100%">
        <el-table-column prop="materialName" label="材料名称" width="180" />
        <el-table-column
          v-for="(id, index) in projectIds"
          :key="id"
          :prop="`project${index + 1}Supplier`"
          :label="`项目${index + 1}供应商`"
        />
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
const projectIds = computed(() => {
  const idsParam = (route.query.projectIds as string) || "";
  return idsParam.split(",").filter(id => id);
});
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

// 获取所有项目AD消耗数据
const allProjectsADConsumptionData = computed(() => {
  return projectIds.value.map((id, index) => {
    return {
      projectId: id,
      projectName: `项目${index + 1}`,
      adData: getProjectADConsumptionData(id)
    };
  });
});

// 所有AD
const allADTypes = computed(() => {
  const allTypes = new Set();
  allProjectsADConsumptionData.value.forEach(project => {
    project.adData.forEach(item => allTypes.add(item.name));
  });
  return Array.from(allTypes) as string[];
});

// 最高AD类型
const highADTypeByProject = computed(() => {
  return allProjectsADConsumptionData.value.map(project => {
    if (!project.adData || project.adData.length === 0) {
      return { projectName: project.projectName, highType: { name: "未知", value: 0 } };
    }
    const highType = project.adData.reduce((max, current) => (current.value > max.value ? current : max), project.adData[0]);
    return { projectName: project.projectName, highType };
  });
});

// 初始化AD消耗对比分析图表
const initChart_ADConsumption = () => {
  if (!echarts1Ref.value) return;
  const myChart = echarts.init(echarts1Ref.value);

  // 为每个项目动态生成系列数据
  const series = allProjectsADConsumptionData.value.map((project, index) => {
    // 每个项目对应的数据
    const data = allADTypes.value.map(typeName => {
      const item = project.adData.find(d => d.name === typeName);
      return item ? item.value : 0;
    });

    // 生成不同颜色
    const colors = ["#6B9DFE", "#4ECB73", "#FFA600", "#FF6B6B", "#A084E8", "#9AD0F5", "#F8D07A"];
    const color = colors[index % colors.length];

    return {
      name: project.projectName,
      type: "bar",
      barWidth: `${80 / projectIds.value.length}%`, // 根据项目数量调整宽度
      data: data,
      itemStyle: {
        color: color,
        borderRadius: [8, 8, 0, 0]
      },
      label: {
        show: true,
        position: "top",
        formatter: function (params) {
          return params.value.toFixed(2) + " kgCO2eq";
        }
      }
    };
  });

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" }
    },
    legend: {
      data: allProjectsADConsumptionData.value.map(p => p.projectName)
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
    series: series
  };

  useEcharts(myChart, option);
};

// 更新描述文本
const comparisonText = computed(() => {
  let text = "在各项目的活动数据(AD)消耗对比中，";

  highADTypeByProject.value.forEach((item, index) => {
    text += `${item.projectName}的${item.highType.name}消耗最高`;
    if (index < highADTypeByProject.value.length - 1) {
      text += "，";
    } else {
      text += "。";
    }
  });

  return text;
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

// 2. 添加所有项目PCF数据的计算属性
const allProjectsPCFData = computed(() => {
  return projectIds.value.map((id, index) => {
    return {
      projectId: id,
      projectName: `项目${index + 1}`,
      pcfData: getProjectPCFData(id)
    };
  });
});

// 获取所有唯一的材料名称
const allMaterialNames = computed(() => {
  const allNames = new Set();
  allProjectsPCFData.value.forEach(project => {
    project.pcfData.forEach(item => allNames.add(item.name));
  });
  return Array.from(allNames) as string[];
});

// 4. 修改高PCF材料计算逻辑
const highPCFMaterialByProject = computed(() => {
  return allProjectsPCFData.value.map(project => {
    if (!project.pcfData || project.pcfData.length === 0) {
      return { projectName: project.projectName, highMaterial: { name: "未知", value: 0 } };
    }
    const highMaterial = project.pcfData.reduce(
      (max, current) => (current.value > max.value ? current : max),
      project.pcfData[0]
    );
    return { projectName: project.projectName, highMaterial };
  });
});

// 5. 修改PCF对比文本
const pcfComparisonText = computed(() => {
  let text = "在各项目的PCF对比中，";

  highPCFMaterialByProject.value.forEach((item, index) => {
    text += `${item.projectName}的${item.highMaterial.name}PCF值为${item.highMaterial.value}kgCO₂eq`;
    if (index < highPCFMaterialByProject.value.length - 1) {
      text += "，";
    } else {
      text += "。";
    }
  });

  return text;
});

// 7. 修改PCF对比分析图表初始化函数
const initChart_PCFComparison = () => {
  if (!echarts2Ref.value) return;
  const myChart = echarts.init(echarts2Ref.value);

  // 为每个项目动态生成系列数据
  const series = allProjectsPCFData.value.map((project, index) => {
    // 每个项目对应的数据
    const data = allMaterialNames.value.map(materialName => {
      const item = project.pcfData.find(d => d.name === materialName);
      return item ? item.value : 0;
    });

    // 生成不同颜色
    const colors = ["#6B9DFE", "#4ECB73", "#FFA600", "#FF6B6B", "#A084E8", "#9AD0F5", "#F8D07A"];
    const color = colors[index % colors.length];

    return {
      name: project.projectName,
      type: "bar",
      barWidth: `${80 / projectIds.value.length}%`, // 根据项目数量调整宽度
      data: data,
      itemStyle: {
        color: color,
        borderRadius: [8, 8, 0, 0]
      },
      label: {
        show: true,
        position: "top",
        formatter: function (params) {
          return params.value.toFixed(2) + " kgCO2eq";
        }
      }
    };
  });

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" }
    },
    legend: {
      data: allProjectsPCFData.value.map(p => p.projectName)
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
    series: series
  };

  useEcharts(myChart, option);
};

// 6. 修改供应商对比数据
const supplierComparisonData = computed(() => {
  if (!allProjectsPCFData.value.length) return [];

  // 获取所有项目的原始PCF数据
  const allRawPcfData = projectIds.value.map(id => ({
    projectId: id,
    data: getRawProjectPCFData(id)
  }));

  // 找出所有项目中出现的材料名称
  const materialNames = new Set();
  allProjectsPCFData.value.forEach(project => {
    project.pcfData.forEach(item => materialNames.add(item.name));
  });

  // 生成供应商对比数据
  return Array.from(materialNames).map(materialName => {
    const result: { materialName: string; [key: string]: string } = { materialName: materialName as string };

    // 为每个项目添加供应商信息
    allRawPcfData.forEach((rawData, index) => {
      const materialInfo = rawData.data.find(item => item.material_Name === materialName);
      const material = materialInfo?.material_ID
        ? materialList.value.find(m => m.id === materialInfo.material_ID)
        : materialList.value.find(m => m.materialName === materialName);
      const supplier = material?.supplierId
        ? supplierList.value.find(s => s.id === material.supplierId)?.supplierName || "未知供应商"
        : "未知供应商";

      result[`project${index + 1}Supplier`] = supplier;
    });

    return result;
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

// 项目信息对比数据（支持多项目）
const projectInfoData = computed(() => {
  // 获取所有项目的目标与范围数据
  const projectsData = projectIds.value.map(id => getProjectPurposeScope(id)).filter(Boolean);

  // 如果没有有效数据返回空数组
  if (projectsData.length === 0) return [];

  // 定义要显示的信息项
  const infoItems = [
    { key: "productName", label: "产品名称" },
    { key: "systemBoundary", label: "系统边界" },
    { key: "functionalUnit", label: "功能单位" },
    { key: "dataCollectionTime", label: "数据采集时间", isArray: true },
    { key: "dataPrinciple", label: "数据取舍原则" },
    { key: "dataQuality", label: "数据质量要求" },
    { key: "accountingBasis", label: "核算依据" },
    { key: "accountingMethod", label: "核算方法" }
  ];

  // 定义行对象类型，允许动态属性
  interface ProjectInfoRow {
    infoName: string;
    [key: string]: string; // 允许任何字符串键的额外属性
  }

  // 构建表格数据
  return infoItems.map(item => {
    // 创建基本行对象，包含对比项名称
    const row: ProjectInfoRow = { infoName: item.label };

    // 为每个项目添加一列
    projectsData.forEach((data, index) => {
      let value: string;
      if (item.key === "dataCollectionTime" && Array.isArray(data[item.key])) {
        // 处理日期时间区间
        value = data[item.key].length >= 2 ? `${data[item.key][0] || ""}~${data[item.key][1] || ""}` : "未设置";
      } else {
        value = data[item.key] || "未设置";
      }
      row[`project${index + 1}Value`] = value;
    });

    return row;
  });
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

// 创建所有项目工艺PCF数据的计算属性
const allProjectsProcessData = computed(() => {
  return projectIds.value.map((id, index) => {
    return {
      projectId: id,
      projectName: `项目${index + 1}`,
      processData: getProjectProcessData(id)
    };
  });
});

// 2. 修改获取所有工艺名称的计算属性
const allProcessNames = computed(() => {
  const allNames = new Set();
  allProjectsProcessData.value.forEach(project => {
    project.processData.forEach(item => allNames.add(item.name));
  });
  return Array.from(allNames) as string[];
});

// 3. 找出每个项目中PCF值最高的工艺
const highProcessPCFByProject = computed(() => {
  return allProjectsProcessData.value.map(project => {
    if (!project.processData || project.processData.length === 0) {
      return { projectName: project.projectName, highProcess: { name: "未知", value: 0 } };
    }
    const highProcess = project.processData.reduce(
      (max, current) => (current.value > max.value ? current : max),
      project.processData[0]
    );
    return { projectName: project.projectName, highProcess };
  });
});

// 修改工艺PCF对比文本
const processComparisonText = computed(() => {
  let text = "在各项目的工艺PCF对比中，";

  highProcessPCFByProject.value.forEach((item, index) => {
    text += `${item.projectName}的${item.highProcess.name}PCF值为${item.highProcess.value.toFixed(2)}kgCO₂eq`;
    if (index < highProcessPCFByProject.value.length - 1) {
      text += "，";
    } else {
      text += "。";
    }
  });

  return text;
});

// 5. 修改工艺PCF对比分析图表初始化函数
const initChart_ProcessComparison = () => {
  if (!echarts3Ref.value) return;
  const myChart = echarts.init(echarts3Ref.value);

  // 为每个项目动态生成系列数据
  const series = allProjectsProcessData.value.map((project, index) => {
    // 每个项目对应的数据
    const data = allProcessNames.value.map(processName => {
      const item = project.processData.find(d => d.name === processName);
      return item ? parseFloat(item.value.toFixed(2)) : 0;
    });

    // 生成不同颜色
    const colors = ["#6B9DFE", "#4ECB73", "#FFA600", "#FF6B6B", "#A084E8", "#9AD0F5", "#F8D07A"];
    const color = colors[index % colors.length];

    return {
      name: project.projectName,
      type: "bar",
      barWidth: `${80 / projectIds.value.length}%`, // 根据项目数量调整宽度
      data: data,
      itemStyle: {
        color: color,
        borderRadius: [8, 8, 0, 0]
      },
      label: {
        show: true,
        position: "top",
        formatter: function (params) {
          return params.value.toFixed(2) + " kgCO2eq";
        }
      }
    };
  });

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" }
    },
    legend: {
      data: allProjectsProcessData.value.map(p => p.projectName)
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
    series: series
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
  () => allProjectsADConsumptionData.value,
  () => {
    initChart_ADConsumption();
  },
  { deep: true }
);
// 更新监听逻辑
watch(
  () => allProjectsPCFData.value,
  () => {
    initChart_PCFComparison();
  },
  { deep: true }
);
watch(
  () => allProjectsProcessData.value,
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
