<template>
  <div class="data-results">
    <div class="table-container">
      <div class="table-header">
        <span class="table-title">项目基本信息</span>
      </div>
      <el-descriptions :column="1" border class="custom-descriptions">
        <el-descriptions-item label="项目名称">{{ purposeScopeData.projectName || "未知项目" }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ purposeScopeData.productName || "未知产品" }}</el-descriptions-item>
        <el-descriptions-item label="项目目的">{{ purposeScopeData.purpose || "未设定" }}</el-descriptions-item>
        <el-descriptions-item label="系统边界">{{ purposeScopeData.systemBoundary || "未设定" }}</el-descriptions-item>
        <el-descriptions-item label="功能单位">{{ purposeScopeData.functionalUnit || "未设定" }}</el-descriptions-item>
        <el-descriptions-item label="核算依据">{{ purposeScopeData.accountingBasis || "未设定" }}</el-descriptions-item>
        <el-descriptions-item label="核算方法">{{ purposeScopeData.accountingMethod || "未设定" }}</el-descriptions-item>
        <el-descriptions-item label="数据取舍原则">{{ purposeScopeData.dataPrinciple || "未设定" }}</el-descriptions-item>
        <el-descriptions-item label="数据质量要求">{{ purposeScopeData.dataQuality || "未设定" }}</el-descriptions-item>
      </el-descriptions>
    </div>
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">区块链存证信息</span>
      </div>
      <el-descriptions :column="1" border class="custom-descriptions">
        <el-descriptions-item label="区块编号">{{ blockchainData.blockNumber || "未获取" }}</el-descriptions-item>
        <el-descriptions-item label="区块数据哈希">{{ blockchainData.dataHash || "未获取" }}</el-descriptions-item>
        <el-descriptions-item label="上一区块哈希">{{ blockchainData.previousHash || "未获取" }}</el-descriptions-item>
        <el-descriptions-item label="交易 ID">{{ blockchainData.txId || "未获取" }}</el-descriptions-item>
      </el-descriptions>
    </div>
    <div class="table-container" style="margin-top: 20px">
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
      <div class="description-container" style="margin-top: 20px">
        <p>
          <span>单元过程中碳排放值较高的工序需要重点关注。其中，</span>
          <span>{{ highPCFProcessName }}</span>
          <span>的PCF值为</span>
          <span>{{ highPCFProcessValue }}</span>
          <span>kgCO₂eq，是碳排放量最大的单元过程。</span>
        </p>
      </div>
    </div>
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">AD消耗分析</span>
      </div>
      <div ref="echarts4Ref" class="echarts"></div>
      <div class="description-container" style="margin-top: 20px">
        <p>
          <span>活动数据(AD)消耗中，</span>
          <span>{{ highADTypeName }}</span>
          <span>的碳排放值为</span>
          <span>{{ highADTypeValue }}</span>
          <span>kgCO₂eq，在总体碳足迹中占比较大。</span>
        </p>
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
import axios from "axios";

const route = useRoute();
const projectId = route.params.projectId;
const echarts1Ref = ref<HTMLElement>();
const echarts2Ref = ref<HTMLElement>();
const echarts3Ref = ref<HTMLElement>();
const echarts4Ref = ref<HTMLElement>();
/**实际使用的项目列表 */
const fetchedProjectList = ref<Partial<Project.ResProject>[]>([]);
const project = computed(() => fetchedProjectList.value.find(item => item.id === projectId));
const materialList = ref(getMaterialListData());

// 添加获取项目基本信息的计算属性
const purposeScopeData = computed(() => {
  const projectId = route.params.projectId?.toString() || "";
  const purposeScopeKey = `purposeScopeData_${projectId}`;
  const savedData = localStorage.getItem(purposeScopeKey);

  if (savedData) {
    try {
      return JSON.parse(savedData);
    } catch (error) {
      console.error("解析项目基本信息数据失败:", error);
      return {};
    }
  }

  return {};
});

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

// 获取排放源标签
const getEmissionSourceLabel = (type: number) => {
  const source = factorType.find(f => f.value === type);
  return source ? source.label : type;
};
const baseUrl = import.meta.env.VITE_BASE_URL;

// 区块链数据
const blockchainData = ref({
  blockNumber: "",
  dataHash: "",
  previousHash: "",
  txId: ""
});

// 获取区块链存证信息
const getBlockchainInfo = async () => {
  try {
    const projectId = route.params.projectId?.toString();
    if (!projectId) return;
    
    // 从 localStorage 获取 TxID
    const txId = localStorage.getItem(`TxID_${projectId}`);
    if (!txId) {
      console.warn('未找到交易ID');
      return;
    }
    console.log("txId!!",txId);
    // 调用接口获取区块链信息
    const response = await axios.get(baseUrl + `/api/carbon/queryBlockByTxID`, {
      params: {
        txId: txId
      }
    });
    console.log("response.data",response.data);
    if (response.data.code === 200) {
      blockchainData.value = response.data.data;
      console.log('区块链信息获取成功:', blockchainData.value);
    } else {
      console.error('获取区块链信息失败:', response.data.message);
    }
  } catch (error) {
    console.error('调用区块链查询接口出错:', error);
  }
};

// 挂载函数
onMounted(async () => {
  // 初始化项目
  fetchedProjectList.value = getProjectData();
  await nextTick();
  await getBlockchainInfo(); // 获取区块链信息
  initChart_outMaterial();
  initChart_inAndOut();
  initChart_Process();
  initChart_ADConsumption();
});

// 监听 fetchedProjectList 的变化并更新图表
watch(
  () => fetchedProjectList.value,
  newVal => {
    if (newVal.length > 0) {
      initChart_outMaterial();
      initChart_inAndOut();
      initChart_Process();
      initChart_ADConsumption();
    }
  },
  { immediate: true }
);

// 监听路由参数变化
watch(
  () => route.params.projectId,
  async () => {
    await getBlockchainInfo(); // 当项目ID变化时重新获取区块链信息
  }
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

// 添加一个新的计算属性来合并相同名称的工艺数据
const mergedProcessTotalCF = computed(() => {
  // 如果原始数据为空，返回空数组
  if (!processTotalCF.value || processTotalCF.value.length === 0) return [];

  // 使用Map收集相同名称的工艺数据，将它们的值累加
  const processMap = new Map();

  processTotalCF.value.forEach(item => {
    const name = item.name || "未知工艺";
    const value = parseFloat(item.value) || 0;

    if (processMap.has(name)) {
      processMap.set(name, processMap.get(name) + value);
    } else {
      processMap.set(name, value);
    }
  });

  // 转换Map为数组，格式化为图表所需的格式
  return Array.from(processMap).map(([name, value]) => ({
    name,
    value: Number(value.toFixed(2))
  }));
});

// 修改计算PCF最高的单元过程，使用合并后的数据
const highPCFProcess = computed(() => {
  if (!mergedProcessTotalCF.value || mergedProcessTotalCF.value.length === 0) {
    return { name: "未知", value: 0 };
  }
  return mergedProcessTotalCF.value.reduce(
    (max, current) => (current.value > max.value ? current : max),
    mergedProcessTotalCF.value[0]
  );
});

// 提取高PCF的过程名称和数值
const highPCFProcessName = computed(() => highPCFProcess.value.name || "未知过程");
const highPCFProcessValue = computed(() => highPCFProcess.value.value || 0);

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

// 找出碳排放最高的AD类型
const highADType = computed(() => {
  if (!adConsumptionData.value || adConsumptionData.value.length === 0) {
    return { name: "未知", value: 0 };
  }
  return adConsumptionData.value.reduce(
    (max, current) => (current.value > max.value ? current : max),
    adConsumptionData.value[0]
  );
});

// 提取高AD类型的名称和数值
const highADTypeName = computed(() => highADType.value.name || "未知类型");
const highADTypeValue = computed(() => highADType.value.value || 0);

// AD消耗数据
const adConsumptionData = computed(() => {
  const key = `processCarbonEmission_${projectId}`;
  const savedData = localStorage.getItem(key);

  if (!savedData) {
    console.error("AD消耗数据未找到");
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
    console.error("处理AD消耗数据出错:", error);
    return [];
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
      data: mergedProcessTotalCF.value.map((item: { name: any }) => item.name),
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
        data: mergedProcessTotalCF.value.map((item: { value: any }) => item.value),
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

// 初始化AD消耗分析图表
const initChart_ADConsumption = () => {
  if (!echarts4Ref.value) return;
  const myChart = echarts.init(echarts4Ref.value);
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
      data: adConsumptionData.value.map(item => item.name),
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
        data: adConsumptionData.value.map(item => item.value),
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
.custom-descriptions .el-descriptions__label {
  width: 150px !important;
  font-weight: 500;
}
.custom-descriptions .el-descriptions__content {
  word-break: break-all;
}

</style>
