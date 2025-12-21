<template>
  <div class="impact-container">
    <StepNavigation :steps="steps" :current-step-index="currentStepIndex" @previous="goToPreviousStep" @next="goToNextStep" />

    <!-- 统一的内容容器 -->
    <div class="content-container">
      <!-- Filter 选择器 -->
      <div class="filter-container">
        <SelectFilter :data="factorTypeFilterData" :default-values="factorTypeFilterResult" @change="changeFactorTypeFilter" />
      </div>

      <!-- 表格 -->
      <el-table
        :data="flowFactors"
        style="width: 100%"
        max-height="600px"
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
        <el-table-column label="序号" type="index" width="60" align="center" />
        <el-table-column label="流名称" min-width="200" align="center">
          <template #default="{ row }">
            {{ row.flowName }}
          </template>
        </el-table-column>
        <el-table-column label="碳排放因子" min-width="200" align="center">
          <template #default="{ row }">
            <div v-if="getCurrentFactorId(row)" class="selected-factor-info">
              <span class="factor-value">{{ formatFactorLabel(getSelectedFactorDetails(getCurrentFactorId(row))) }}</span>
            </div>
            <div v-else class="no-factor">
              <span>未选择因子</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="200">
          <template #default="{ row }">
            <el-button type="primary" link :icon="Edit" @click="openFactorDialog(row)">
              {{ getCurrentFactorId(row) ? "修改" : "选择" }}
            </el-button>
            <el-button v-if="getCurrentFactorId(row)" type="danger" link :icon="Delete" @click="clearFactor(row)">
              清除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 因子选择弹窗 -->
    <FactorSelectDialog
      v-model:visible="factorDialogVisible"
      v-model="selectedFactorId"
      :energy-label="currentRow?.flowName || ''"
      :emission-stage="factorTypeFilterResult.factorType === 'upstream' ? 1 : 2"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { ElMessage } from "element-plus";
import { Delete, Edit } from "@element-plus/icons-vue";
import { unitType } from "@/utils/serviceDict";
import { useRoute, useRouter } from "vue-router";
import { useTabsStore } from "@/stores/modules/tabs";
import FactorSelectDialog from "./components/FactorSelectDialog.vue";
import SelectFilter from "@/components/SelectFilter/index.vue";
import StepNavigation from "@/components/StepNavigation/index.vue";
import { getInputTypeLabelMap, resolveInputName } from "@/utils/tableUtils";
import { getAllFlowchartsApi } from "@/api/modules/flowchart";
import { getAllFactorsApi } from "@/api/modules/emissionFactor";
import { getProductByProjectByIdApi } from "@/api/modules/product";
import { calculateNodePCFApi, getCarbonEmissionsSubValueByIdApi } from "@/api/modules/PCFCalculate";
import type { Product, ProcessCarbonEmission } from "@/api/interface";
import type { FactorSelect, EmissionFactor as EmissionFactorType } from "@/api/interface";
import { fetchNavigationConfig, getFactorSelectPreviousPath } from "@/utils/stepNavigation";

const tabStore = useTabsStore();
const route = useRoute();
const router = useRouter();
const steps = ref(["碳排放因子选择", "碳足迹计算结果"]);
const currentStepIndex = ref(0);

// 字典查询
const unitTypeLabelMap = new Map(unitType.map(i => [i.value, i.label]));
const inputTypeLabelMap = getInputTypeLabelMap();

// 工具函数：localStorage key 管理
const getProjectId = () => String(route.params.projectId || "");
const calcParamsKey = (pid: string) => `calcParams_${pid}`;
const pcfKey = (pid: string) => `pcfData_${pid}`;

// 产品信息
const productInfo = ref<Product.ResProduct | null>(null);

// 获取产品信息
const getProductInfo = async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;
    const res = await getProductByProjectByIdApi({
      projectId: getProjectId(),
      userId
    });
    productInfo.value = res.data || null;
  } catch (error) {
    console.error("获取产品信息失败:", error);
  }
};

// getUnitLabel 和 getInputTypeName 已从 @/utils/tableUtils 导入
const getFactorUnitLabel = (unitValue: string | number) => {
  const value = typeof unitValue === "string" ? parseInt(unitValue, 10) : unitValue;
  return unitTypeLabelMap.get(value) || String(unitValue);
};

// Filter 选择器配置
const factorTypeFilterResult = ref({ factorType: "upstream" });
const factorTypeFilterData = [
  {
    title: "因子类型",
    key: "factorType",
    options: [
      { label: "上游碳排因子", value: "upstream" },
      { label: "使用阶段碳排因子", value: "usePhase" }
    ]
  }
];

// 使用接口定义的类型
type FlowFactor = FactorSelect.FlowFactor;

const flowFactors = ref<FlowFactor[]>([]);
const flowChartData = ref<ProcessCarbonEmission.FlowChartListItem[]>([]);

// 提取所有流名称（去重）
const extractFlowNames = (): string[] => {
  const flowNameSet = new Set<string>();

  flowChartData.value.forEach((obj: any) => {
    (obj.nodes || []).forEach((node: any) => {
      // 提取输入流名称
      (node.inputNodes || []).forEach((inp: any) => {
        const name = resolveInputName(inp, inputTypeLabelMap);
        if (name) flowNameSet.add(name);
      });
    });
  });

  return Array.from(flowNameSet).sort();
};

// Filter 切换
const changeFactorTypeFilter = (val: any) => {
  factorTypeFilterResult.value = val;
};

// 获取当前选择的因子ID（根据 filter 类型）
const getCurrentFactorId = (row: FlowFactor): string | null => {
  return factorTypeFilterResult.value.factorType === "upstream" ? row.upstreamFactor : row.usePhaseFactor;
};

// 设置当前选择的因子ID
const setCurrentFactorId = (row: FlowFactor, factorId: string | null) => {
  if (factorTypeFilterResult.value.factorType === "upstream") {
    row.upstreamFactor = factorId;
  } else {
    row.usePhaseFactor = factorId;
  }
  // 自动保存
  autoSaveCalcParams();
};

const emissionFactorList = ref<EmissionFactorType.ResEmissionFactor[]>([]);

// 获取排放因子数据
const fetchEmissionFactors = async () => {
  try {
    const res = await getAllFactorsApi();
    emissionFactorList.value = res.data || [];
  } catch (error) {
    console.error("获取排放因子数据出错:", error);
  }
};

// 初始化流因子列表
const initFlowFactors = () => {
  const flowNames = extractFlowNames();
  flowFactors.value = flowNames.map(name => ({
    flowName: name,
    upstreamFactor: null,
    usePhaseFactor: null
  }));
};

// 还原/保存计算参数
const restoreSavedCalcParams = (pid: string) => {
  const raw = localStorage.getItem(calcParamsKey(pid));
  if (!raw) return;
  try {
    const params: FactorSelect.FlowFactorSelection = JSON.parse(raw);
    // 如果新格式（包含 flows）
    if (params.flows && Array.isArray(params.flows)) {
      params.flows.forEach((flow: FactorSelect.FlowFactorSelection["flows"][0]) => {
        const row = flowFactors.value.find(f => f.flowName === flow.flowName);
        if (row) {
          // 直接使用 factorCode 恢复
          row.upstreamFactor = flow.upstreamFactor?.factorCode || null;
          row.usePhaseFactor = flow.usePhaseFactor?.factorCode || null;
        }
      });
    }
    // 兼容旧格式（如果存在）
    else if (Array.isArray(params)) {
      // 旧格式暂不处理，需要手动迁移到新格式
      console.warn("检测到旧格式的计算参数，请重新选择因子");
    }
  } catch (e) {
    console.error("加载计算参数失败:", e);
  }
};

// 自动保存计算参数
const autoSaveCalcParams = () => {
  const pid = getProjectId();

  // 构建符合后端要求的数据结构
  const payload: FactorSelect.FlowFactorSelection = {
    projectCode: pid,
    flows: flowFactors.value.map(flow => {
      const upstreamFactor = flow.upstreamFactor ? getFactorForBackend(flow.upstreamFactor) : null;
      const usePhaseFactor = flow.usePhaseFactor ? getFactorForBackend(flow.usePhaseFactor) : null;

      return {
        flowName: flow.flowName,
        upstreamFactor,
        usePhaseFactor
      };
    })
  };

  localStorage.setItem(calcParamsKey(pid), JSON.stringify(payload));
};

// 获取因子信息用于后端（factorCode, factorValue, factorUnitCode）
const getFactorForBackend = (factorCode: string): FactorSelect.FactorInfo | null => {
  const factor = getSelectedFactorDetails(factorCode);
  if (!factor) return null;

  return {
    factorCode: factor.factorCode,
    factorValue: factor.factorValue,
    factorUnitCode: typeof factor.factorUnit === "string" ? parseInt(factor.factorUnit, 10) : factor.factorUnit
  };
};

// 上一步
const goToPreviousStep = async () => {
  const pid = getProjectId();
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  const config = await fetchNavigationConfig(pid);
  const previousPath = getFactorSelectPreviousPath(config, pid);
  router.push(previousPath);
};

// 下一步跳转
const goToNextStep = async () => {
  const pid = getProjectId();

  // 自动保存（确保最新数据已保存）
  autoSaveCalcParams();

  // 组装计算请求（使用 FlowFactorSelection 格式）
  const calcReq: FactorSelect.FlowFactorSelection = {
    projectCode: pid,
    flows: flowFactors.value.map(flow => {
      const upstreamFactor = flow.upstreamFactor ? getFactorForBackend(flow.upstreamFactor) : null;
      const usePhaseFactor = flow.usePhaseFactor ? getFactorForBackend(flow.usePhaseFactor) : null;
      return {
        flowName: flow.flowName,
        upstreamFactor,
        usePhaseFactor
      };
    })
  };

  try {
    console.log("发起PCF计算请求:", calcReq);
    await calculateNodePCFApi(calcReq);
  } catch (e: any) {
    console.error("PCF计算失败:", e);
    return;
  }

  // 外购件 PCF 求和
  const listResp = await getCarbonEmissionsSubValueByIdApi({ projectId: pid });
  const subList = listResp.data || [];
  const totalPCFvalue = subList.reduce((sum, item) => sum + Number(item.PCFvalue || 0), 0);

  // 保存外购件PCF值
  localStorage.setItem(pcfKey(pid), JSON.stringify({ pcfTotal: String(totalPCFvalue) }));

  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/impact/dataResults/${pid}`);
};

const fetchFlowChartList = async () => {
  try {
    const projectId = route.params.projectId;
    const res = await getAllFlowchartsApi({ projectId });
    const allData = res.data || [];

    // 如果是原子产品（productType === 2），只读取装配表（objectType === "0"）
    if (productInfo.value && productInfo.value.productType === 2) {
      const assemblyData = allData.filter((item: { objectType: string }) => item.objectType === "0");
      return assemblyData;
    }

    // 装配产品，按原来的逻辑
    const manufacturingData = allData.filter((item: { objectType: string }) => item.objectType !== "0");
    const assemblyData = allData.filter((item: { objectType: string }) => item.objectType === "0");
    const result = [...manufacturingData, ...assemblyData];

    return result;
  } catch (error) {
    console.error("获取流程图出错:", error);
    return [];
  }
};

// 格式化因子显示标签
const formatFactorLabel = (factor: any) => {
  if (!factor) return "";
  const value = typeof factor.factorUnit === "string" ? parseInt(factor.factorUnit, 10) : factor.factorUnit;
  return `${factor.factorValue} ${getFactorUnitLabel(value)}`;
};

// 打开因子选择弹窗
const openFactorDialog = (row: FlowFactor) => {
  currentRow.value = row;
  currentFactors.value = emissionFactorList.value; // 显示所有因子
  factorDialogVisible.value = true;
};

// 获取选中因子的详细信息（根据 factorCode 查找）
const getSelectedFactorDetails = (factorCode: string) => {
  return emissionFactorList.value.find(f => f.factorCode === factorCode);
};

// 清除因子
const clearFactor = (row: FlowFactor) => {
  setCurrentFactorId(row, null);
  const factorTypeLabel = factorTypeFilterResult.value.factorType === "upstream" ? "上游" : "使用阶段";
  ElMessage.success(`已清除 ${row.flowName} 的${factorTypeLabel}碳排因子`);
};

const factorDialogVisible = ref(false);
const currentRow = ref<FlowFactor | null>(null);
const currentFactors = ref<EmissionFactorType.ResEmissionFactor[]>([]);

// 因子选择弹窗的选中值（通过计算属性与 currentRow 同步）
const selectedFactorId = computed({
  get: () => (currentRow.value ? getCurrentFactorId(currentRow.value) : null),
  set: (val: string | null) => {
    if (currentRow.value) {
      setCurrentFactorId(currentRow.value, val);
    }
  }
});

onMounted(async () => {
  const pid = getProjectId();

  // 先获取产品信息
  await getProductInfo();

  // 拉取因子
  await fetchEmissionFactors();

  // 获取流程图数据
  flowChartData.value = await fetchFlowChartList();

  // 初始化流因子列表
  initFlowFactors();

  // 恢复本地已选因子
  restoreSavedCalcParams(pid);
});
</script>

<style scoped>
.impact-container {
  display: flex;
  flex-direction: column;
  height: auto !important;
  min-height: auto !important;
  padding: 0 !important;
  margin: 0;
}
.content-container {
  min-height: 600px;
  padding: 20px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}
.filter-container {
  margin-bottom: 20px;
}

/* 弹窗样式 */
.selected-factor-info {
  display: flex;
  align-items: center;
  justify-content: center;
}
.factor-value {
  font-size: 14px;
  font-weight: normal;
  color: #606266;
}
.no-factor {
  display: flex;
  justify-content: center;
  font-size: 14px;
  color: #909399;
}
</style>
