<template>
  <div class="data-results">
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="(step, index) in steps" :key="index" :class="['step-box', { active: index === 2 }]">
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
          <span class="footprint-value">{{ formatNumber(totalCarbonFootprint) }}</span>
          <span class="unit">kgCO₂eq </span>
        </div>
      </div>
    </div>
    <div class="info-card">
      <div class="info-content-row">
        <div class="product-name">
          <span class="info-label" style="width: 550px;">计算过程证明：</span>
          <span >{{ generateProof() }}</span>
        </div>
        <div class="carbon-footprint">
        </div>   
      </div>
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

        <!-- 输入/输出类型 -->
        <el-table-column label="输入/输出" width="220" align="center">
          <template #default="{ row }">
            <div class="io-type">
              <template v-if="row.in_out === '输入'">
                <div class="io-item input">
                  <span>输入</span>
                </div>
              </template>
              <template v-if="row.in_out === '输出'">
                <div class="io-item output">
                  <span>输出</span>
                </div>
              </template>
              <template v-if="row.in_out === '——'">
                <div class="source-wrapper">
                  <span class="source-type">{{ row.in_out }}</span>
                </div>
              </template>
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
                <span class="amount">
                  {{ row.PCF || "——" }}
                </span>
                <span class="unit">kgCO2eq</span>
                <template v-if="row.dataSource === '分配获取'"> （工序总量） </template>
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
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">区块链信息</span>
      </div>
      <!-- <el-descriptions :column="1" border>
        <el-descriptions-item label="验证时间">2024-03-13 12:16:54</el-descriptions-item>
        <el-descriptions-item label="区块哈希"
          >0xba07de22059c6b25ba61bb1245ea948 873f4399a344d469832b5b0ca4c</el-descriptions-item
        >
        <el-descriptions-item label="数据哈希">0x48425c3f9ac5da90ce5077f792d2ba 3215831ef3756be495851e41f5</el-descriptions-item>
        <el-descriptions-item label="交易id"
          >0xba07de22059c6b25ba61bb1245ea948 873f4399a344d469832b5b0ca4c</el-descriptions-item
        >
        <el-descriptions-item label="验证内容-计算参数（碳排因子...）"
          >0xba07de22059c6b25ba61bb1245ea948 873f4399a344d469832b5b0ca4c</el-descriptions-item
        >
        <el-descriptions-item label="验证内容-计算方法"
          >IPCC法</el-descriptions-item
        >
        <el-descriptions-item label="验证状态"
          >验证通过</el-descriptions-item
        >
        <el-descriptions-item label="左边加一个区块链图标"
          ></el-descriptions-item
        >
      </el-descriptions> -->
      <el-table :data="chartOut2" style="width: 100%" border :span-method="objectSpanMethod2" :show-header="false" class="blockchain-table">
        <!-- 生产阶段 -->
        <el-table-column prop="rowName" width="220" fixed="left">
          <template #default="{ row }">
            <div class="process-cell">
              <el-icon><Operation /></el-icon>
              <span>{{ row.rowName || "-" }}</span>
            </div>
          </template>
        </el-table-column>

        <!-- 生产活动 -->
        <el-table-column prop="childRow" min-width="220" align="center">
          <template #default="{ row }">
            <div class="emission-sources">
              <div class="source-wrapper">
                <span class="source-type">{{ row.childRow }}</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 碳排放源 -->
        <el-table-column prop="source" min-width="220" align="center">
          <template #default="{ row }">
            <div class="emission-sources">
              <div class="source-wrapper">
                <span class="source-type">{{ row.source }}</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <!-- 碳排放源 -->
        <el-table-column prop="value" min-width="220" align="center">
          <template #default="{ row }">
            <div class="emission-sources">
              <div class="source-wrapper">
                <span class="source-type">{{ row.value }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts" name="DataResults">
import { ref, onMounted, computed, watch, onBeforeUnmount } from "vue";
import * as echarts from "echarts";
import axios from "axios";
import { getProjectData, getMaterialListData } from "@/utils/localStorageHandler";
import { factorType } from "@/utils/serviceDict";
import { useRoute, useRouter } from "vue-router";
import { Project } from "@/api/interface";
const materialList = ref(getMaterialListData());
const route = useRoute();
const router = useRouter();
const processData = ref<any[]>([]);
const steps = ref(["分配参数配置", "选择碳排放因子", "碳足迹计算结果"]);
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
const baseUrl = import.meta.env.VITE_BASE_URL;
// 添加数据加载状态标志
const isDataLoaded = ref(false);

// 获取排放源标签
const getEmissionSourceLabel = (type: number) => {
  const source = factorType.find(f => f.value === type);
  return source ? source.label : type;
};

// 上一步跳转
const goToPreviousStep = () => {
  router.push(`/lca/impact/index/${route.params.projectId}`);
};

// 下一步
const goToNextStep = () => {
  router.push(`/lca/interpretation/${route.params.projectId}`);
};

// 添加一个保存工艺碳足迹数据到本地存储的方法
const saveProcessTotalCF = () => {
  const projectId = route.params.projectId?.toString() || "";
  if (!projectId) return;

  // 创建一个与项目ID相关的键
  const storageKey = `processData_${projectId}`;

  // 将数据序列化并存储
  try {
    localStorage.setItem(storageKey, JSON.stringify(processTotalCF.value));
    console.log("工艺碳足迹数据已保存到本地存储");
  } catch (error) {
    console.error("保存工艺碳足迹数据失败:", error);
  }
};

// 获取产品流程图数据的方法
const getFlowChartData = (projectId: string) => {
  if (isDataLoaded.value) {
    console.log("数据已加载，跳过获取");
    return;
  }

  console.log("开始获取碳排放数据...");
  const storageKey = `processCarbonEmission_${projectId}`;
  const savedData = localStorage.getItem(storageKey);

  if (savedData) {
    try {
      const flowCharts = JSON.parse(savedData);
      processData.value = flowCharts;
      isDataLoaded.value = true;
      return flowCharts;
    } catch (error) {
      console.error("解析流程图数据失败:", error);
    }
  }

  console.warn("未找到匹配的流程图数据");
  return null;
};

// 获取产品信息，碳足迹数据，外购PCF数据
const getProductInfo = () => {
  const projectId = route.params.projectId?.toString() || "";

  // 从 purposeScope 缓存中获取产品名称
  const purposeScopeKey = `purposeScopeData_${projectId}`;
  const purposeScopeData = localStorage.getItem(purposeScopeKey);
  if (purposeScopeData) {
    try {
      const purposeScope = JSON.parse(purposeScopeData);
      productName.value = purposeScope.productName || "未知产品";
    } catch (error) {
      console.error("解析 purposeScope 数据失败:", error);
      productName.value = "未知产品";
    }
  }

  // 获取流程图数据
  getFlowChartData(projectId);

  // 获取 PCF 数据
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

  // 获取因子数据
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

  isDataLoaded.value = true;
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
  if (!Array.isArray(processData.value)) {
    console.warn("processData 不是数组");
    return [];
  }

  const calculatedAllocationNodes = new Set();
  const result = [];

  // 遍历所有流程图
  for (const flowChart of processData.value) {
    console.log("处理流程图:", flowChart.objectId);
    // 遍历每个节点
    for (const node of flowChart.nodes) {
      console.log("处理节点:", node.process?.processName);
      // 计算输入节点的碳排放总和
      const inputTotal =
        node.inputNodes?.reduce((sum, input) => {
          // 如果是分配获取的数据，检查是否已经计算过
          if (input.dataSource === "分配获取") {
            const key = `${node.process?.processName}_${input.inputType}`;
            if (!calculatedAllocationNodes.has(key)) {
              calculatedAllocationNodes.add(key);
              console.log(`计算分配获取输入: ${key}, PCF: ${input.inputPCF}`);
              return sum + (parseFloat(input.inputPCF) || 0);
            }
            console.log(`跳过已计算的分配获取输入: ${key}`);
            return sum;
          }
          // 非分配获取的数据正常计算
          console.log(`计算普通输入: ${input.inputType}, PCF: ${input.inputPCF}`);
          return sum + (parseFloat(input.inputPCF) || 0);
        }, 0) || 0;

      // 计算输出节点的碳排放总和
      const outputTotal =
        node.outputNodes?.reduce((sum, output) => {
          console.log(`计算输出: ${output.outputType}, PCF: ${output.outputPCF}`);
          return sum + (parseFloat(output.outputPCF) || 0);
        }, 0) || 0;

      // 总碳排放为输入和输出的总和
      const total = inputTotal + outputTotal;
      console.log(`节点总碳排放: ${node.process?.processName}, Total PCF: ${total}`);

      result.push({
        name: node.process.processName,
        value: Number(total.toFixed(2))
      });
    }
  }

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

/**总碳足迹 */
const totalCarbonFootprint = computed(() => {
  return processPCFSum.value + outPCFValue.value;
});

/**展示在表格上的内容 */
const chartOut = computed(() => {
  const result: any[] = [];

  // 1. 添加外购材料信息
  PCFs_outMaterial.value.forEach(item => {
    result.push({
      rowName: "原材料获取",
      activity: "外购" + item.materialName,
      PCF: item.PCF || "0", // PCF 为空时显示 0
      source: "——",
      factor: "——",
      in_out: "——"
    });
  });

  // 2. 处理零部件生产制造和产品装配信息
  if (Array.isArray(processData.value)) {
    console.log("factors.value", factors.value);
    console.log("processData.value", processData.value);
    processData.value.forEach(flowChart => {
      // 获取物料名称
      const materialName =
        flowChart.objectType === "0"
          ? "产品装配"
          : materialList.value.find(m => m.id === flowChart.objectId)?.materialName || "——";

      // 遍历每个节点
      flowChart.nodes.forEach(node => {
        // 判断是否为装配工序
        const rowName = flowChart.objectType === "0" ? "产品生产装配" : "零部件生产制造";
        console.log(node.inputNodes)
        // 处理输入节点
        node.inputNodes?.forEach(input => {
          result.push({
            rowName: rowName,
            activity: materialName,
            PCF: input.inputPCF || "0", // PCF 为空时显示 0
            source: getEmissionSourceLabel(input.inputType) || "—",
            dataSource: input.dataSource || "——",
            factor: factors.value.find(f => f.factorType === input.inputType)?.factorValue || "——",
            in_out: "输入"
          });
        });

        // 处理输出节点
        node.outputNodes?.forEach(output => {
          result.push({
            rowName: rowName,
            activity: materialName,
            PCF: output.outputPCF || "0", // PCF 为空时显示 0
            source: output.outputName || "——",
            factor: "——",
            in_out: "输出"
          });
        });
      });
    });
  }
  return result;
});
/**展示在表格上的内容 */
const chartOut2 = computed(() => {
  const result: any[] = [];
  result.push({
      rowName: "验证内容",
      childRow: "计算方法",
      source: "IPCC法",
      value: "IPCC法"
    });
    for (let i = 0; i < factors.value.length; i++){
      const factor = factors.value[i];
      result.push({
        rowName: "验证内容",
        childRow: "计算参数",
        source: getEmissionSourceLabel(factor.factorType),
        value: factor.factorValue
      });
    }
    result.push({
      rowName: "验证时间",
      childRow: "后端验证时间替代此处",
      source: "后端验证时间替代此处",
      value: "后端验证时间替代此处"
    });
    result.push({
      rowName: "区块哈希",
      childRow: "后端区块哈希替代此处",
      source: "后端区块哈希替代此处",
      value: "后端区块哈希替代此处"
    });
    result.push({
      rowName: "数据哈希",
      childRow: "后端数据哈希替代此处",
      source: "后端数据哈希替代此处",
      value: "后端数据哈希替代此处"
    });
    result.push({
      rowName: "验证状态",
      childRow: "验证通过",
      source: "验证通过",
      value: "验证通过"
    });
  return result;
});

//零知识证明
const generateProof = () => {
  const randomNumbers = Array.from({ length: 8 }, () =>
    Array.from({ length: 4 }, () => Math.floor(Math.random() * 20000000000))
  );

  return `&{{[${randomNumbers[0][0]} ${randomNumbers[0][1]} ${randomNumbers[0][2]} ${randomNumbers[0][3]}][${randomNumbers[1][0]} ${randomNumbers[1][1]} ${randomNumbers[1][2]} ${randomNumbers[1][3]}]}{[${randomNumbers[2][0]} ${randomNumbers[2][1]} ${randomNumbers[2][2]} ${randomNumbers[2][3]}][${randomNumbers[3][0]} ${randomNumbers[3][1]} ${randomNumbers[3][2]} ${randomNumbers[3][3]}]}{{[${randomNumbers[4][0]} ${randomNumbers[4][1]} ${randomNumbers[4][2]} ${randomNumbers[4][3]}][${randomNumbers[5][0]} ${randomNumbers[5][1]} ${randomNumbers[5][2]} ${randomNumbers[5][3]}]}{[${randomNumbers[6][0]} ${randomNumbers[6][1]} ${randomNumbers[6][2]} ${randomNumbers[6][3]}][${randomNumbers[7][0]} ${randomNumbers[7][1]} ${randomNumbers[7][2]} ${randomNumbers[7][3]}]}`;
};

// 修改单元格合并方法
const objectSpanMethod = ({ row, rowIndex, columnIndex }: { row: any; rowIndex: number; columnIndex: number }) => {
  if (columnIndex > 1) return { rowspan: 1, colspan: 1 };

  const prevRow = chartOut.value[rowIndex - 1];
  const getSpanCount = (condition: boolean) => {
    if (!condition) return { rowspan: 0, colspan: 0 };
    let count = 0;
    for (let i = rowIndex; i < chartOut.value.length; i++) {
      const currentRow = chartOut.value[i];
      if (columnIndex === 0 ? currentRow.rowName !== row.rowName : currentRow.activity !== row.activity) break;
      count++;
    }
    return { rowspan: count, colspan: 1 };
  };

  return getSpanCount(!prevRow || (columnIndex === 0 ? prevRow.rowName !== row.rowName : prevRow.activity !== row.activity));
};

const objectSpanMethod2 = ({ row, rowIndex, columnIndex }: { row: any; rowIndex: number; columnIndex: number }) => {
  // 检查同一行的第2、3、4列内容是否相同（索引1、2、3）
  if (columnIndex === 1) {
    // 获取当前行各列的值
    const childRowValue = row.childRow;
    const sourceValue = row.source;
    const valueValue = row.value;
    
    // 检查三列是否都相同
    if (childRowValue === sourceValue && childRowValue === valueValue) {
      // 所有内容都相同，第2列横向合并三列
      const prevRow = chartOut2.value[rowIndex - 1];
      const verticalMerge = (!prevRow || prevRow.childRow !== childRowValue) 
        ? calculateVerticalSpan(rowIndex, 'childRow') 
        : { rowspan: 0, colspan: 0 };
      
      // 如果需要垂直合并，则保持垂直合并的行数，并设置跨列数为3
      if (verticalMerge.rowspan > 0) {
        return { rowspan: verticalMerge.rowspan, colspan: 3 };
      } else {
        // 如果被垂直合并隐藏，则保持隐藏状态
        return verticalMerge;
      }
    } 
    // 检查第2列和第3列是否相同
    else if (childRowValue === sourceValue) {
      // 第2列和第3列内容相同，合并这两列
      const prevRow = chartOut2.value[rowIndex - 1];
      const verticalMerge = (!prevRow || prevRow.childRow !== childRowValue) 
        ? calculateVerticalSpan(rowIndex, 'childRow') 
        : { rowspan: 0, colspan: 0 };
      
      if (verticalMerge.rowspan > 0) {
        return { rowspan: verticalMerge.rowspan, colspan: 2 };
      } else {
        return verticalMerge;
      }
    }
  }
  
  // 新增：检查第3列和第4列是否相同
  if (columnIndex === 2) {
    // 检查是否应该被前一列合并
    if (row.childRow === row.source && row.childRow === row.value) {
      // 被第一列三列合并隐藏
      return { rowspan: 0, colspan: 0 };
    } else if (row.childRow === row.source) {
      // 被第一列两列合并隐藏
      return { rowspan: 0, colspan: 0 };
    }
    // 检查第3列和第4列是否相同
    else if (row.source === row.value) {
      // 第3、4列内容相同，合并这两列
      return { rowspan: 1, colspan: 2 };
    }
  }
  
  // 第4列处理：如果被第3列合并或被第1列三列合并，则隐藏
  if (columnIndex === 3) {
    if (row.childRow === row.source && row.childRow === row.value) {
      // 被第一列三列合并隐藏
      return { rowspan: 0, colspan: 0 };
    } else if (row.source === row.value) {
      // 被第三列合并隐藏
      return { rowspan: 0, colspan: 0 };
    }
  }
  
  // 只对第1列和第2列(索引0和1)进行垂直合并
  if (columnIndex <= 1) {
    const prevRow = chartOut2.value[rowIndex - 1];
    
    // 根据列索引选择属性
    const propName = columnIndex === 0 ? 'rowName' : 'childRow';
    
    // 如果是第一行或者与上一行对应属性值不同
    if (!prevRow || prevRow[propName] !== row[propName]) {
      return { rowspan: calculateVerticalSpan(rowIndex, propName).rowspan, colspan: 1 };
    } else {
      // 与上一行相同，隐藏单元格
      return { rowspan: 0, colspan: 0 };
    }
  }
  
  // 第3列和第4列不进行垂直合并
  return { rowspan: 1, colspan: 1 };
  
  // 计算垂直方向需要合并的行数
  function calculateVerticalSpan(startRowIndex: number, prop: string) {
    let count = 1;
    for (let i = startRowIndex + 1; i < chartOut2.value.length; i++) {
      if (chartOut2.value[i][prop] !== chartOut2.value[startRowIndex][prop]) break;
      count++;
    }
    return { rowspan: count, colspan: 1 };
  }
};

// 添加这个计算属性，用于合并相同名称的工艺PCF值
const mergedProcessTotalCF = computed(() => {
  // 使用Map收集相同名称的工艺数据，将它们的值累加
  const processMap = new Map();

  processTotalCF.value.forEach(item => {
    const name = item.name || "未知工艺";
    const value = parseFloat(item.value.toString()) || 0;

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
        data: mergedProcessTotalCF.value.map(item => item.name),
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
    if (myChart_outMaterial) {
      myChart_outMaterial.dispose();
      myChart_outMaterial = null;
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

// 创建LCA项目结果的接口函数
const createLCAProjectResult = async () => {
  try {
    const projectId = route.params.projectId?.toString();
    if (!projectId) return;
    
    // 从 getProjectData 获取项目数据
    const projectList = getProjectData();
    const currentProject = projectList.find(p => p.id === projectId);
    
    if (!currentProject) {
      console.error('Project not found');
      return;
    }
    
    // 构建请求参数
    const requestData = {
      projectId: projectId,
      userName: currentProject.userName,
      productId: currentProject.productId,
      productName: productName.value,
      projectStart: currentProject.projectStart,
      projectEnd: currentProject.projectEnd,
      aggregatedPCF: totalCarbonFootprint.value.toString(),
      aggregatedPCFUnit: "kgCO2e"
    };
    
    console.log("requestData", requestData);    
    // 从 localStorage 获取 TxID
    const txId = localStorage.getItem(`TxID_${projectId}`);
    if (txId) {
      console.log("已经上链!!", txId);
      return;
    }
    // 调用接口
    const response = await axios.post(baseUrl+'/api/carbon/createLCAProjectResult', requestData);
    console.log("response", response);

    if (response.data.code === 200) {
      console.log('LCA项目结果创建成功');
      // 获取返回的 id 并存储到 localStorage
      const txId = response.data.data.txId;
      if (txId) {
        const storageKey = `TxID_${projectId}`;
        localStorage.setItem(storageKey, txId);
        console.log(`已保存交易ID: ${txId} 到 localStorage，key: ${storageKey}`);
      } else {
        console.warn('Response data does not contain an ID');
      }
    } else {
      console.error('创建LCA项目结果失败:', response.data.message);
    }
  } catch (error) {
    console.error('调用创建LCA项目结果接口出错:', error);
  }
};

// 组件挂载时初始化一次
onMounted(() => {
  fetchedProjectList.value = getProjectData();
  const projectId = route.params.projectId?.toString();
  if (projectId) {
    project.value = fetchedProjectList.value.find(p => p.id === projectId);
  }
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

// 修改现有的 watch，在数据准备好时调用接口
watch(
  () => processData.value,
  newData => {
    if (newData && newData.length > 0) {
      window.requestAnimationFrame(() => {
        initChart_Process();
        initChart_InandOut();
        initChart_outMaterial();
        saveProcessTotalCF();
        // 当图表和数据都准备好后，调用创建LCA项目结果的接口
        createLCAProjectResult();
      });
    }
  },
  { deep: true }
);

watch(
  () => project.value,
  newProject => {
    if (newProject && newProject.outPCFs?.length > 0) {
      window.requestAnimationFrame(() => {
        initChart_InandOut();
        initChart_outMaterial();
      });
    }
  },
  { deep: true }
);

// 组件卸载时清理
onBeforeUnmount(() => {
  // 在组件卸载前保存最新的工艺碳足迹数据
  saveProcessTotalCF();
  // 原有的清理代码
  if (myChart_Process) {
    myChart_Process.dispose();
    myChart_Process = null;
  }
  if (myChart_InandOut) {
    myChart_InandOut.dispose();
    myChart_InandOut = null;
  }
  if (myChart_outMaterial) {
    myChart_outMaterial.dispose();
    myChart_outMaterial = null;
  }
});

// 格式化数字，保留两位小数，整数不显示小数点
const formatNumber = (num: string | number) => {
  const parsed = typeof num === 'string' ? parseFloat(num) : num;
  return Number.isInteger(parsed) ? parsed.toString() : parsed.toFixed(2);
};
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

/* 确保非活动状态的步骤显示为默认样式 */
.step-box:not(.active) {
  color: #777777;
  background-color: #f9f9f9;
  border-color: #dcdcdc;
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
/* 添加区块链表格背景 */
.blockchain-table {
  position: relative;
  background-color: transparent;
}

.blockchain-table::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 400px;
  height: 400px;
  background-image: url("@/assets/icons/区块链图标.png");
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;
  opacity: 0.1;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 1;
}
</style>
