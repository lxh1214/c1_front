<template>
  <div class="impact-container">
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="(step, index) in steps" :key="step" :class="['step-box', { active: index === 0 }]">
          {{ step }}
        </div>
      </div>
      <button class="nav-button" @click="goToNextStep">下一步</button>
    </div>

    <div class="table-container">
      <div class="table-header">
        <span class="table-title">工艺流程清单</span>
        <div class="header-buttons">
          <el-button type="primary" link :icon="Setting" @click="openCalcParamsWindow">选择碳排放因子</el-button>
        </div>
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
                    <span class="unit">{{ getIOUnitLabel(input.inputUnit) || "-" }}</span>
                  </div>
                  <div v-if="index !== row.inputNodes.length - 1 || row.outputNodes.length > 0" class="divider"></div>
                </div>
              </template>
              <template v-if="row.outputNodes && row.outputNodes.length">
                <div v-for="(output, index) in row.outputNodes" :key="output.outputName" class="consumption-container">
                  <div class="consumption-item">
                    <span class="amount">{{ output.outputConsumption || "-" }}</span>
                    <span class="unit">{{ getIOUnitLabel(output.outputUnit) || "-" }}</span>
                  </div>
                  <div v-if="index !== row.outputNodes.length - 1" class="divider"></div>
                </div>
              </template>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 计算参数配置弹窗 -->
    <el-dialog
      v-model="calcParamsVisible"
      title="选择碳排放因子"
      :width="'70%'"
      class="calc-params-dialog"
      :close-on-click-modal="false"
    >
      <el-table :data="energyFactors" border>
        <el-table-column label="能源类型" width="500">
          <template #default="{ row }">
            {{ row.label }}
          </template>
        </el-table-column>
        <el-table-column label="碳排放因子" min-width="200">
          <template #default="{ row }">
            <div class="factor-select">
              <span v-if="row.selectedFactor" class="selected-factor">
                {{ formatFactorLabel(getSelectedFactorDetails(row.selectedFactor)) }}
              </span>
              <span v-else class="no-factor">未选择</span>
              <el-button type="primary" link @click="openFactorDialog(row)">
                {{ row.selectedFactor ? "修改" : "选择" }}
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="calcParamsVisible = false">取消</el-button>
          <el-button type="primary" @click="saveCalcParams">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 因子选择弹窗 -->
    <el-dialog
      v-model="factorDialogVisible"
      :title="`选择${currentEnergyType?.label || ''}的碳排放因子`"
      width="1500px"
      destroy-on-close
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      class="custom-dialog"
      @close="handleFactorDialogClose"
    >
      <div class="factor-details">
        <el-input
          v-model="searchFactor"
          size="small"
          placeholder="请输入因子名称"
          clearable
          :prefix-icon="Search"
          style="margin-bottom: 20px;"
        />
        <el-table
          :data="filteredFactors"
          style="width: 100%"
          max-height="400px"
          border
          :header-cell-style="{
            background: '#f5f7fa',
            color: '#606266',
            height: '50px',
            fontWeight: 600
          }"
          :cell-style="{
            height: '45px'
          }"
        >
          <el-table-column prop="factorId" label="因子编号" width="120" show-overflow-tooltip/>
          <el-table-column label="因子名称" min-width="180" show-overflow-tooltip>
            <template #default="{ row: factor }">
                <span class="factor-label">{{ factor.factorLabel }}</span>
            </template>
          </el-table-column>
          <el-table-column label="因子类型" width="110" show-overflow-tooltip>
            <template #default="{ row: factor }">
              {{ getFactorTypeLabel(factor.factorName) }}
            </template>
          </el-table-column>
          <el-table-column prop="factorValue" label="因子数值" width="110" show-overflow-tooltip/>
          <el-table-column label="因子单位" width="150" show-overflow-tooltip>
            <template #default="{ row: factor }">
              {{ getFactorUnitLabel(factor.factorUnit) }}
            </template>
          </el-table-column>
          <el-table-column label="地域代表性" width="130" show-overflow-tooltip>
            <template #default="{ row: factor }">
              {{ getRegionLabel(factor.region) }}
            </template>
          </el-table-column>
          <el-table-column prop="source" label="数值来源" min-width="200" show-overflow-tooltip />
          <el-table-column prop="createTime" label="创建时间" width="200" show-overflow-tooltip/>
          <el-table-column align="center"  label="操作" width="150" fixed="right" class-name="operation-column">
            <template #default="{ row: factor }">
              <el-button 
                type="primary" 
                link 
                :disabled="currentRow?.selectedFactor === factor.id" 
                @click="selectFactor(factor)"
              >
               <el-icon><CirclePlus /></el-icon>
                {{ currentRow?.selectedFactor === factor.id ? " 已选择" : " 选择" }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { ElMessage } from "element-plus";
import { Operation, Monitor, Setting, Search, CirclePlus } from "@element-plus/icons-vue";
import { emissionFactorList, processCarbonEmissions } from "@/assets/mock/mockData";
import { factorType, unitType, regionType, IOUnitType } from "@/utils/serviceDict";
import { useRoute, useRouter } from "vue-router";
import { FlowChart } from "@/api/interface";
import axios from "axios";

const route = useRoute();
const router = useRouter();
const processData = ref<FlowChart.FlowChartNode[]>([]);
const steps = ref(["选择碳排放因子", "碳足迹计算结果"]);

// 计算参数配置相关
const calcParamsVisible = ref(false);

// 能源类型和对应的因子
const energyFactors = ref([
  ...factorType.map(factor => ({
    energyType: factor.value,
    selectedFactor: null as string | null,
    label: factor.label
  }))
]);

// 获取因子单位标签
const getFactorUnitLabel = (unitValue: number) => {
  const unit = unitType.find(u => u.value === unitValue);
  return unit ? unit.label : "";
};

// 获取输入输出单位标签
const getIOUnitLabel = (unitValue: number) => {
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
  router.push(`/lca/inventory/productIndex/${route.params.projectId}`);
};

// 下一步跳转
const goToNextStep = () => {
  const projectId = route.params.projectId as string;

  // 2. 检查所有能源类型是否都选择了碳排因子
  const unselectedFactors = energyFactors.value.filter(factor => !factor.selectedFactor);
  if (unselectedFactors.length > 0) {
    ElMessage.warning(`请为以下能源类型选择碳排因子：${unselectedFactors.map(f => f.label).join("、")}`);
    calcParamsVisible.value = true;
    return;
  }

  // 3. 保存计算参数到 localStorage
  const key = `calcParams_${projectId}`;
  const calcParams = [
    projectId,
    ...energyFactors.value.map(factor => ({
      factorType: factor.energyType,
      factorId: factor.selectedFactor,
      factorValue: getSelectedFactorDetails(factor.selectedFactor || "")?.factorValue
    }))
  ];

  try {
    localStorage.setItem(key, JSON.stringify(calcParams));
    console.log("计算参数已保存到 localStorage");
  } catch (error) {
    console.error("保存计算参数失败:", error);
    ElMessage.error("保存计算参数失败");
    return;
  }

  // 使用新的数据源
  const storageKey = `processCarbonEmission_${projectId}`;
  const savedCarbonEmission = localStorage.getItem(storageKey);
  let carbonEmissionData;

  if (savedCarbonEmission) {
    carbonEmissionData = JSON.parse(savedCarbonEmission);
  } else {
    carbonEmissionData = processCarbonEmissions.value.find(
      item => item.projectId === projectId
    );
  }

  if (!carbonEmissionData) {
    console.error("未找到碳排放数据");
    return;
  }

  const result: { [key: string]: number } = {};

  // 创建因子类型到因子值的映射
  const factorValueMap = new Map();
  energyFactors.value.forEach(factor => {
    const factorDetails = getSelectedFactorDetails(factor.selectedFactor || "");
    if (factorDetails) {
      factorValueMap.set(factor.energyType, factorDetails.factorValue);
    }
  });

  console.log("因子值映射:", Object.fromEntries(factorValueMap));

  // 遍历节点计算 PCF
  carbonEmissionData.nodes.forEach((node: any) => {
    node.inputNodes.forEach((inputNode: any) => {
      const inputType = inputNode.inputType;
      const inputConsumption = parseFloat(inputNode.inputConsumption);
      const factorValue = factorValueMap.get(inputType);

      // 计算该输入节点的 PCF
      if (factorValue) {
        inputNode.inputPCF = (inputConsumption * parseFloat(factorValue)).toFixed(2);
      }
      console.log("inputNode.inputPCF", inputNode.inputPCF);
      
      if (result[inputType]) {
        result[inputType] += inputConsumption;
      } else {
        result[inputType] = inputConsumption;
      }
    });
  });

  // 更新 localStorage
  localStorage.setItem(storageKey, JSON.stringify(carbonEmissionData));

  const queryPcfKey = `PCF_values_${projectId}`;
  const savedPcf = localStorage.getItem(queryPcfKey);
  let totalPCFvalue = 0;
  if (savedPcf) {
    const Pcf = JSON.parse(savedPcf);
    totalPCFvalue = Pcf.reduce((total: any, material: any) => {
      //将 PCFvalue 转换为数字并累加
      return total + parseFloat(material.PCFvalue);
    }, 0);
  }
  const paramsData = {
    dianValue: result["1"]?.toString() || "0",
    shuiValue: result["2"]?.toString() || "0",
    qiValue: result["3"]?.toString() || "0",
    youValue: result["4"]?.toString() || "0",
    dianFactor: "0.5568",
    shuiFactor: "0.5992",
    qiFactor: "2.146",
    youFactor: "2.86",
    materPcf: totalPCFvalue.toString()
  };

  const resData = {
    pcfTotal: ""
  };
  axios.post("http://127.0.0.1:8888/api/carbon/calculatePcf", paramsData).then(res => {
    console.log(res.data);ElMessage
    resData.pcfTotal = res.data.TotalPcf;
    const pcfKey = `pcfData_${projectId}`;
    localStorage.setItem(pcfKey, JSON.stringify(resData));
  });

  router.push(`/lca/impact/dataResults/${projectId}`);
};

onMounted(() => {
  const projectId = route.params.projectId as string;
  console.log("组件挂载 - 开始加载数据");
  console.log("路由参数 projectId:", projectId);

  // 先从 localStorage 中查找碳排放数据
  const storageKey = `processCarbonEmission_${projectId}`;
  const savedCarbonEmission = localStorage.getItem(storageKey);

  if (savedCarbonEmission) {
    // 如果找到本地存储的数据，直接使用
    const carbonEmissionData = JSON.parse(savedCarbonEmission);
    processData.value = carbonEmissionData.nodes;
    console.log("从 localStorage 加载碳排放数据:", processData.value);
  } else {
    // 如果没有找到本地存储的数据，从 processCarbonEmissions 中查找
    const carbonEmissionData = processCarbonEmissions.value.find(
      item => item.projectId === projectId
    );
    
    if (carbonEmissionData) {
      processData.value = carbonEmissionData.nodes;
      console.log("从 processCarbonEmissions 加载节点数据:", processData.value);
    } else {
      console.warn("未找到匹配的碳排放数据");
    }
  }

  // 尝试从 localStorage 加载已保存的参数
  const key = `calcParams_${projectId}`;
  const savedParams = localStorage.getItem(key);

  if (savedParams) {
    try {
      const params = JSON.parse(savedParams);
      // 跳过第一个元素（projectId），遍历剩余的因子配置
      params.slice(1).forEach((param: { factorType: number; factorId: string }) => {
        const factor = energyFactors.value.find(f => f.energyType === param.factorType);
        if (factor) {
          factor.selectedFactor = param.factorId;
        }
      });
    } catch (error) {
      console.error("加载已保存的计算参数失败:", error);
    }
  }
});

// 打开计算参数配置窗口
const openCalcParamsWindow = () => {
  const projectId = route.params.projectId as string; // 从路由参数获取 projectId
  calcParamsVisible.value = true;
  // 尝试从 localStorage 加载已保存的参数
  const key = `calcParams_${projectId}`;
  const savedParams = localStorage.getItem(key);

  if (savedParams) {
    try {
      const params = JSON.parse(savedParams);
      // 跳过第一个元素（projectId），遍历剩余的因子配置
      params.slice(1).forEach((param: { factorType: number; factorId: string }) => {
        const factor = energyFactors.value.find(f => f.energyType === param.factorType);
        if (factor) {
          factor.selectedFactor = param.factorId;
        }
      });
    } catch (error) {
      console.error("加载已保存的计算参数失败:", error);
    }
  }
};

// 获取地区标签
const getRegionLabel = (region: number) => {
  const regionItem = regionType.find(r => r.value === region);
  return regionItem ? regionItem.label : region;
};

// 根据能源类型获取对应的排放因子列表
const getFactorsByType = (energyType: number) => {
  return emissionFactorList.value.filter(factor => factor.factorName === energyType);
};

// 格式化因子显示标签
const formatFactorLabel = (factor: any) => {
  const unitItem = unitType.find(u => u.value === factor.factorUnit);
  return `${factor.factorValue} ${unitItem?.label || ""}`;
};

// 处理因子选择变化
const handleFactorChange = (row: any) => {
  const selectedFactor = emissionFactorList.value.find(f => f.id === row.selectedFactor);
  console.log("选择的因子:", selectedFactor);
};

// 保存计算参数
const saveCalcParams = () => {
  console.log("保存的因子配置:", energyFactors.value);
  calcParamsVisible.value = false;
};

// 获取因子类型标签
const getFactorTypeLabel = (type: number) => {
  const factor = factorType.find(f => f.value === type);
  return factor ? factor.label : type;
};

// 选择因子
const selectFactor = (factor: any) => {
  if (currentRow.value) {
    currentRow.value.selectedFactor = factor.id;
    handleFactorChange(currentRow.value);
    factorDialogVisible.value = false;
  }
};

// 打开因子选择弹窗
const openFactorDialog = (row: any) => {
  currentRow.value = row;
  currentEnergyType.value = factorType.find(f => f.value === row.energyType);
  currentFactors.value = getFactorsByType(row.energyType);
  factorDialogVisible.value = true;
};

// 获取选中因子的详细信息
const getSelectedFactorDetails = (factorId: string) => {
  return emissionFactorList.value.find(f => f.id === factorId);
};

const factorDialogVisible = ref(false);
const currentRow = ref<any>(null);
const currentEnergyType = ref<any>(null);
const currentFactors = ref<any[]>([]);

const searchFactor = ref("");
const filteredFactors = computed(() => {
  if (!currentFactors.value) return [];
  return currentFactors.value.filter(factor => 
    factor.factorLabel.toLowerCase().includes(searchFactor.value.toLowerCase())
  );
});

const handleFactorDialogClose = () => {
  searchFactor.value = ""; // 清空搜索框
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
  text-align: center;
  cursor: pointer;
  background-color: #f9f9f9;
  border: 1px solid #dcdcdc;
  border-radius: 5px;
  transition: all 0.3s;
}

/* 默认样式 */
.step-box:nth-child(1) {
  font-weight: bold;
  color: #009688;
  background-color: #e6f5f3 !important;
  border-color: #009688;
}
.step-box:nth-child(2) {
  color: #777777;
  background-color: #f9f9f9;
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
  --el-table-row-hover-bg-color: var(#f5f7fa);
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

</style>

