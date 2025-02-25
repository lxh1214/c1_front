<template>
  <div class="data-results">
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="(step, index) in steps" :key="index" :class="['step-box', { active: index === 1 }]">
          {{ step }}
        </div>
      </div>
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
          <span class="unit">kgCO₂eq </span>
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
                    <span class="amount">{{ getNodeCF(input) }}</span>
                    <span class="unit">kgCO2eq</span>
                  </div>
                  <div v-if="index !== row.inputNodes.length - 1 || row.outputNodes.length > 0" class="divider"></div>
                </div>
              </template>
              <template v-if="row.outputNodes && row.outputNodes.length">
                <div v-for="(output, index) in row.outputNodes" :key="output.outputName" class="consumption-container">
                  <div class="consumption-item">
                    <span class="amount">{{ getNodeCF(output) }}</span>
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

    <div class="table-container">
      <div class="table-header">
        <span class="table-title">工艺流程清单</span>
      </div>
      <el-table :data="chartOut" style="width: 100%" border :span-method="objectSpanMethod">
        <!-- 生产阶段 -->
        <el-table-column prop="rowName" label="生产阶段" width="220" fixed="left">
          <template #default="{ row }">
            <div class="process-cell">
              <el-icon><Operation /></el-icon>
              <span>{{ row.rowName || "-" }}</span>
            </div>
          </template>
        </el-table-column>

        <!-- 生产活动 -->
        <el-table-column label="生产活动" prop="activity" min-width="220" align="center">
          <template #default="{ row }">
            <div class="emission-sources">
              <div class="source-wrapper">
                <span class="source-type">{{ row.activity }}</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 碳排放源 -->
        <el-table-column prop="source" label="碳排放源" min-width="220" align="center">
          <template #default="{ row }">
            <div class="emission-sources">
              <div class="source-wrapper">
                <span class="source-type">{{ row.source }}</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 碳排因子 -->
        <el-table-column prop="factor" label="碳排因子" min-width="220" align="center">
          <template #default="{ row }">
            <div class="emission-sources">
              <div class="source-wrapper">
                <span class="source-type">{{ row.factor }}</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 碳足迹 -->
        <el-table-column label="碳足迹" min-width="220" align="center">
          <template #default="{ row }">
            <div class="consumption-wrapper">
              <div class="consumption-item">
                <span class="amount">{{ row.PCF }}</span>
                <span class="unit">kgCO2eq</span>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="table-container" style="margin-top: 20px">
      <!-- 单元过程碳排放值 -->
      <div class="table-header">
        <span class="table-title">单元过程碳排放值</span>
      </div>
      <div ref="echartsRef_Process" class="echarts"></div>
      <!-- 内外比例碳排放值 -->
      <div class="table-header">
        <span class="table-title">内外碳排放值对比</span>
      </div>
      <div ref="echartsRef_InandOut" class="echarts"></div>
      <!-- 外购材料碳排放值对比 -->
      <div class="table-header">
        <span class="table-title">外购碳排放值对比</span>
      </div>
      <div ref="echartsRef_outMaterial" class="echarts"></div>
    </div>
  </div>
</template>

<script setup lang="ts" name="DataResults">
import { ref, onMounted, computed, watch, onBeforeUnmount } from "vue";
import * as echarts from "echarts";
import { materialList, processCarbonEmissions, productList } from "@/assets/mock/mockData";
import { IOUnitType, factorType } from "@/utils/serviceDict";
import { useRoute, useRouter } from "vue-router";
import { Project } from "@/api/interface";
import { getProjectData } from "@/utils/localStorageHandler";

const route = useRoute();
const router = useRouter();
const processData = ref<any[]>([]);
const steps = ref(["选择碳排放因子", "碳足迹计算结果"]);
/**用于单元过程柱状图 */
const echartsRef_Process = ref<HTMLElement>();
/**用于内外比例饼状图 */
const echartsRef_InandOut = ref<HTMLElement>();
/**用于外购材料比较饼状图 */
const echartsRef_outMaterial = ref<HTMLElement>();
let myChart_Process: echarts.ECharts | null = null;
let myChart_InandOut: echarts.ECharts | null = null;
let myChart_outMaterial: echarts.ECharts | null = null;

const productName = ref<string>("未知产品");
const totalPcf = ref<string>("0");

interface Factor {
  factorType: number;
  factorId: string;
  factorValue: number;
}
const factors = ref<Factor[]>([]);
const fetchedProjectList = ref<Partial<Project.ResProject>[]>([]);
const project = ref<Partial<Project.ResProject>>();
const mountList = ["装配", "器身压服", "气箱干燥", "总装配", "真空注油", "出厂试验", "生产配套", "生产公共能耗"];

// 添加数据加载状态标志
const isDataLoaded = ref(false);

// 获取节点的碳足迹值
const getNodeCF = (node: any) => {
  return node.inputPCF || "0";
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

// 获取产品流程图数据的方法
const getFlowChartData = (projectId: string) => {
  if (isDataLoaded.value) return; // 如果数据已加载，直接返回

  console.log("开始获取碳排放数据...");

  // 先从 localStorage 中查找碳排放数据
  const storageKey = `processCarbonEmission_${projectId}`;
  const savedCarbonEmission = localStorage.getItem(storageKey);

  if (savedCarbonEmission) {
    // 如果找到本地存储的数据，直接使用
    const carbonEmissionData = JSON.parse(savedCarbonEmission);
    processData.value = carbonEmissionData.nodes || [];
    console.log("从 localStorage 加载碳排放数据:", carbonEmissionData);
    return carbonEmissionData;
  }

  // 如果没有找到本地存储的数据，从 processCarbonEmissions 中查找
  const carbonEmissionData = processCarbonEmissions.value.find(item => item.projectId === projectId);

  if (carbonEmissionData) {
    processData.value = carbonEmissionData.nodes || [];
    console.log("从 processCarbonEmissions 加载节点数据:", carbonEmissionData);
    return carbonEmissionData;
  }

  console.warn("未找到匹配的碳排放数据");
  return null;
};

// 获取产品信息，碳足迹数据，外购PCF数据
const getProductInfo = () => {
  const projectId = route.params.projectId?.toString() || "";
  const flowChartData = getFlowChartData(projectId);
  //根据objectId找到产品名称
  if (flowChartData) {
    const product = productList.value.find(item => item.id === flowChartData.objectId);
    productName.value = product?.productName || "未知产品";
  }

  const key = `pcfData_${projectId}`;
  const savedPcfData = localStorage.getItem(key);
  if (savedPcfData) {
    try {
      const pcfData = JSON.parse(savedPcfData);
      totalPcf.value = pcfData?.pcfTotal || "0";
    } catch (error) {
      totalPcf.value = "0";
    }
  }
  project.value = fetchedProjectList.value.find(item => item.id === projectId);
  isDataLoaded.value = true; // 标记数据已加载
  console.log("processData值：", processData.value);
  const key1 = `calcParams_${projectId}`;
  const savedFactorData = localStorage.getItem(key1);
  if (savedFactorData) {
    try {
      factors.value = JSON.parse(savedFactorData);
      factors.value.shift();
    } catch (error) {
      factors.value = [];
    }
  }
};

/**
 * 外购材料PCF值
 * @type {ComputedRef<{ materialName: string; PCF: number }[]>}
 */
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

// 计算每个工艺的总碳足迹
const processTotalCF = computed(() => {
  console.log("processData", processData.value);
  const result = processData.value.map((process: { inputNodes: any[]; outputNodes: any[]; process: { processName: any } }) => {
    // 计算输入节点的碳排放总和
    const inputTotal = process.inputNodes.reduce((sum: number, input: any) => {
      return sum + (parseFloat(getNodeCF(input)) || 0);
    }, 0);
    // 计算输出节点的碳排放总和
    const outputTotal = process.outputNodes.reduce((sum: number, output: any) => {
      return sum + (parseFloat(getNodeCF(output)) || 0);
    }, 0);

    // 总碳排放为输入和输出的总和
    const total = inputTotal + outputTotal;

    return {
      name: process.process.processName,
      value: Number(total.toFixed(2))
    };
  });
  // 将结果写入缓存
  const key = `processData_${route.params.projectId}`;
  localStorage.setItem(key, JSON.stringify(result));
  return result;
});

/**所有工艺的碳足迹总和 */
const processPCFSum = computed(() => {
  // 计算所有工艺的碳足迹总和
  return processTotalCF.value.reduce((sum, item) => sum + item.value, 0);
});
/**所有外购材料碳足迹总和 */
const outPCFValue = computed(() => {
  return PCFs_outMaterial.value.reduce((sum, current) => sum + current.PCF, 0);
});

/**展示在表格上的内容 */
const chartOut = computed(() => {
  let chartOut = [] as any[];
  // 添加外购材料信息
  PCFs_outMaterial.value.forEach(item => {
    chartOut.push({
      rowName: "原材料获取", // 固定的rowName
      activity: item.materialName, // 提取materialName
      PCF: item.PCF, // 提取PCF
      source: "——", // 固定的source
      factor: "——" // 固定的factor
    });
  });
  // 添加零部件生产制造信息
  processTotalCF.value.forEach(item => {
    if (!mountList.includes(item.name)) {
      // Find matching process in processData
      const process = processData.value.find(row => row.process.processName === item.name);
      if (process && process.inputNodes) {
        // For each input node, create a new chart entry
        process.inputNodes.forEach(x => {
          chartOut.push({
            rowName: "零部件生产制造",
            activity: item.name,
            PCF: item.value,
            source: getEmissionSourceLabel(x.inputType),
            factor: factors.value.find(f => f.factorType === x.inputType)?.factorValue || "—"
          });
        });
      }
      if (process && process.outputNodes) {
        // For each output node, create a new chart entry
        process.outputNodes.forEach(x => {
          chartOut.push({
            rowName: "零部件生产制造",
            activity: item.name,
            PCF: item.value,
            source: x.outputName,
            factor: factors.value.find(f => f.factorType === x.outputType)?.factorValue || "—"
          });
        });
      }
    }
  });
  // 添加装配信息
  processTotalCF.value.forEach(item => {
    if (mountList.includes(item.name)) {
      // Find matching process in processData
      const process = processData.value.find(row => row.process.processName === item.name);
      if (process && process.inputNodes) {
        // For each input node, create a new chart entry
        process.inputNodes.forEach(x => {
          chartOut.push({
            rowName: "产品生产装配",
            activity: item.name,
            PCF: item.value,
            source: getEmissionSourceLabel(x.inputType),
            factor: factors.value.find(f => f.factorType === x.inputType)?.factorValue || "—"
          });
        });
      }
      if (process && process.outputNodes) {
        // For each output node, create a new chart entry
        process.outputNodes.forEach(x => {
          chartOut.push({
            rowName: "产品生产装配",
            activity: item.name,
            PCF: item.value,
            source: x.outputName,
            factor: factors.value.find(f => f.factorType === x.outputType)?.factorValue || "—"
          });
        });
      }
    }
  });
  return chartOut;
});

/** 要合并的列(这里只合并 rowName) */
const mergeArr = ref(["rowName", "activity"]);
/** 存放合并信息 */
const mergeObj = ref<{ [key: string]: number[] }>({});
/**
 * 计算每个要合并的列的合并行数
 * @param data chartOut 数组
 */
function getSpanArr(data: Array<Record<string, any>>) {
  // 遍历需要合并的列
  mergeArr.value.forEach(key => {
    let countIndex = 0; // 记录该列连续分组开始的下标
    mergeObj.value[key] = []; // 初始化存放行合并情况的数组

    data.forEach((item, index) => {
      if (index === 0) {
        // 首行默认不跟上一行比，直接给 1
        mergeObj.value[key].push(1);
      } else {
        // 若当前行与上一行的 key 值相同，则在“分组开头行”加 1，并给本行 push 0
        if (item[key] === data[index - 1][key]) {
          mergeObj.value[key][countIndex] += 1;
          mergeObj.value[key].push(0);
        } else {
          // 不相同则更新 countIndex，从此行重新开始算
          countIndex = index;
          mergeObj.value[key].push(1);
        }
      }
    });
  });
}

/* eslint-disable @typescript-eslint/no-unused-vars */
function objectSpanMethod({ row, column, rowIndex }: { row: any; column: any; rowIndex: number }) {
  const prop = column.property; // 当前列的 prop
  // 如果此列是需要合并的列
  if (mergeArr.value.includes(prop)) {
    const spanValue = mergeObj.value[prop]?.[rowIndex];
    // spanValue 大于 0 表示本行是“分组第一行”或“独立行”，需要 [rowspan, colspan]
    if (spanValue) {
      return [spanValue, 1];
    } else {
      // 等于 0 表示与之前某行合并，这里直接 [0, 0] 跳过渲染
      return [0, 0];
    }
  }
  // 不在合并列表里的列，默认正常渲染
  return [1, 1];
}
/* eslint-enable @typescript-eslint/no-unused-vars */

// 监听 chartOut 的变化，在数据准备好时计算合并信息
watch(
  chartOut,
  newData => {
    if (newData && newData.length > 0) {
      getSpanArr(newData);
    } else {
      // 如果没有数据，清空
      mergeArr.value.forEach(key => {
        mergeObj.value[key] = [];
      });
    }
  },
  { immediate: true }
);

/**初始化工艺比较图 */
const initChart_Process = () => {
  // 确保容器和数据都存在
  if (!echartsRef_Process.value || !processTotalCF.value.length) {
    console.warn("容器或数据未就绪");
    return;
  }

  if (echartsRef_Process.value.clientWidth === 0 || echartsRef_Process.value.clientHeight === 0) {
    setTimeout(initChart_Process, 100);
    return;
  }

  if (myChart_Process) {
    myChart_Process.dispose();
    myChart_Process = null;
  }
  // 创建新实例
  myChart_Process = echarts.init(echartsRef_Process.value);

  const option: echarts.EChartsOption = {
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
    xAxis: [
      {
        type: "category",
        data: processTotalCF.value.map(item => item.name),
        axisLabel: {
          interval: 0,
          rotate: 45,
          fontSize: 12
        }
      }
    ],
    yAxis: [
      {
        type: "value",
        name: "kgCO2eq",
        nameLocation: "middle",
        nameGap: 40
      }
    ],
    series: [
      {
        type: "bar",
        barWidth: "45px",
        data: processTotalCF.value.map(item => item.value),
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

  myChart_Process.setOption(option);

  // 监听窗口大小变化
  const handleResize = () => {
    if (myChart_Process) {
      myChart_Process.resize();
    }
  };

  window.addEventListener("resize", handleResize);

  // 返回清理函数，供 onBeforeUnmount 使用
  return () => {
    window.removeEventListener("resize", handleResize);
    if (myChart_Process) {
      myChart_Process.dispose();
      myChart_Process = null;
    }
  };
};

/**初始化内外图 */
const initChart_InandOut = () => {
  // 确保容器和数据都存在
  if (!echartsRef_InandOut.value || !processPCFSum.value || !outPCFValue.value) {
    console.warn("容器或数据未就绪");
    return;
  }

  if (echartsRef_InandOut.value.clientWidth === 0 || echartsRef_InandOut.value.clientHeight === 0) {
    setTimeout(initChart_InandOut, 100);
    return;
  }

  if (myChart_InandOut) {
    myChart_InandOut.dispose();
    myChart_InandOut = null;
  }
  // 创建新实例
  myChart_InandOut = echarts.init(echartsRef_InandOut.value);

  // 数据来源
  const pieData = [
    { name: "外购材料", value: processPCFSum.value },
    { name: "内部工艺", value: outPCFValue.value }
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

  myChart_InandOut.setOption(option);

  // 监听窗口大小变化
  const handleResize = () => {
    if (myChart_InandOut) {
      myChart_InandOut.resize();
    }
  };

  window.addEventListener("resize", handleResize);

  // 返回清理函数，供 onBeforeUnmount 使用
  return () => {
    window.removeEventListener("resize", handleResize);
    if (myChart_InandOut) {
      myChart_InandOut.dispose();
      myChart_InandOut = null;
    }
  };
};

/**初始化内外图 */
const initChart_outMaterial = () => {
  // 确保容器和数据都存在
  if (!echartsRef_outMaterial.value || !outPCFValue.value) {
    console.warn("容器或数据未就绪");
    return;
  }

  if (echartsRef_outMaterial.value.clientWidth === 0 || echartsRef_outMaterial.value.clientHeight === 0) {
    setTimeout(initChart_outMaterial, 100);
    return;
  }

  if (myChart_outMaterial) {
    myChart_outMaterial.dispose();
    myChart_outMaterial = null;
  }
  // 创建新实例
  myChart_outMaterial = echarts.init(echartsRef_outMaterial.value);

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

  myChart_outMaterial.setOption(option);

  // 监听窗口大小变化
  const handleResize = () => {
    if (myChart_outMaterial) {
      myChart_outMaterial.resize();
    }
  };

  window.addEventListener("resize", handleResize);

  // 返回清理函数，供 onBeforeUnmount 使用
  return () => {
    window.removeEventListener("resize", handleResize);
    if (myChart_InandOut) {
      myChart_InandOut.dispose();
      myChart_InandOut = null;
    }
  };
};

// 组件挂载时初始化一次
onMounted(() => {
  fetchedProjectList.value = getProjectData();
  getProductInfo();
});

// 监听路由参数变化，仅在 projectId 变化时更新数据
watch(
  () => route.params.projectId,
  (newId, oldId) => {
    if (newId && newId !== oldId) {
      isDataLoaded.value = false; // 重置数据加载状态
      getProductInfo();
    }
  }
);

// 监听数据变化
watch(
  () => processData.value,
  newData => {
    if (newData && newData.length > 0) {
      // 使用 requestAnimationFrame 确保在下一帧渲染时初始化图表
      window.requestAnimationFrame(() => {
        initChart_Process();
        initChart_InandOut();
        initChart_outMaterial();
      });
    }
  },
  { deep: true }
);

// 组件卸载时清理
onBeforeUnmount(() => {
  if (myChart_Process) {
    myChart_Process.dispose();
    myChart_Process = null;
  }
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
  min-height: 400px;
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
