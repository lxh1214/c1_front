<template>
  <div class="impact-container">
    <StepNavigation :steps="steps" :current-step-index="1" @previous="goToPreviousStep" @next="goToNextStep" />

    <div class="table-container">
      <div class="table-header">
        <span class="table-title">单元过程数据收集表</span>
        <div class="header-buttons">
          <el-button type="primary" link :icon="Setting" @click="openCalcParamsWindow">选择碳排放因子</el-button>
        </div>
      </div>
      <!-- 单元过程表述表格（3列主表头） -->
      <el-table class="unit-table" :data="unitRows" border :span-method="spanMethod" style="width: 100%">
        <el-table-column prop="activity" label="生产活动" width="180" fixed="left" header-align="center">
          <template #default="{ row }">
            <div class="activity-cell">
              <el-icon><Box /></el-icon>
              <span>{{ row.activity }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="processName" label="单元过程名称" width="180" fixed="left" header-align="center">
          <template #default="{ row }">
            <div class="process-cell">
              <el-icon><Operation /></el-icon>
              <span>{{ row.processName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="单元过程表述" min-width="1200" class-name="col-io-desc" header-align="center">
          <template #default="{ row }">
            <div class="io-cell">
              <div v-for="(block, bIdx) in splitByIO(row.details)" :key="bIdx" class="io-block">
                <div class="io-merge" :style="{ gridRow: `1 / span ${block.rows.length}` }">{{ block.io }}</div>
                <!-- 下面是你原来的 5 格内容 -->
                <template v-for="(d, i) in block.rows" :key="i">
                  <!-- 名称列 -->
                  <div class="grid-cell name-cell" :class="d.rowType === 'category' ? 'category-row' : 'item-row'">
                    <span v-if="d.rowType === 'item'" class="dot"></span>
                    <span class="txt ellipsis">{{ d.name }}</span>
                  </div>

                  <!-- 消耗量 -->
                  <div class="grid-cell consumption-cell" :class="d.rowType === 'category' ? 'category-row' : 'item-row'">
                    <template v-if="d.rowType === 'category'">消耗量</template>
                    <template v-else>
                      <span class="ellipsis">{{ d.consumption || "——" }}</span>
                    </template>
                  </div>

                  <!-- 单位 -->
                  <div class="grid-cell unit-cell" :class="d.rowType === 'category' ? 'category-row' : 'item-row'">
                    <template v-if="d.rowType === 'category'">单位</template>
                    <template v-else>
                      <span class="ellipsis">{{ d.unit || "——" }}</span>
                    </template>
                  </div>

                  <!-- 生产设备 -->
                  <div class="grid-cell equipment-cell" :class="d.rowType === 'category' ? 'category-row' : 'item-row'">
                    <template v-if="d.rowType === 'category'">生产设备</template>
                    <template v-else>
                      <span class="ellipsis">{{ d.equipment || "——" }}</span>
                    </template>
                  </div>

                  <!-- 取样程序表述 -->
                  <div class="grid-cell sampling-cell" :class="d.rowType === 'category' ? 'category-row' : 'item-row'">
                    <template v-if="d.rowType === 'category'">取样程序表述</template>
                    <template v-else>
                      <el-tooltip :content="d.sampling" placement="top" effect="dark" :disabled="!d.sampling">
                        <span class="ellipsis">{{ d.sampling || "——" }}</span>
                      </el-tooltip>
                    </template>
                  </div>

                  <!-- 数据来源 -->
                  <div class="grid-cell source-cell" :class="d.rowType === 'category' ? 'category-row' : 'item-row'">
                    <template v-if="d.rowType === 'category'">数据来源</template>
                    <template v-else>
                      <span class="ellipsis">{{ d.source || "——" }}</span>
                    </template>
                  </div>
                </template>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 计算参数配置弹窗 -->
    <el-dialog
      v-model="calcParamsVisible"
      title="选择碳排放因子"
      width="1200px"
      destroy-on-close
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      class="custom-dialog"
    >
      <!-- Filter 选择器 -->
      <div style="margin-bottom: 20px">
        <SelectFilter :data="factorTypeFilterData" :default-values="factorTypeFilterResult" @change="changeFactorTypeFilter" />
      </div>

      <el-table
        :data="flowFactors"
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

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="calcParamsVisible = false">取消</el-button>
          <el-button type="primary" @click="saveCalcParams">确定</el-button>
        </span>
      </template>
    </el-dialog>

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
import { Box, Operation, Setting, Delete, Edit } from "@element-plus/icons-vue";
import { unitType, IOUnitType, inputType } from "@/utils/serviceDict";
import { useRoute, useRouter } from "vue-router";
import { useTabsStore } from "@/stores/modules/tabs";
import FactorSelectDialog from "./components/FactorSelectDialog.vue";
import SelectFilter from "@/components/SelectFilter/index.vue";
import StepNavigation from "@/components/StepNavigation/index.vue";
import { getAllEquipmentsApi } from "@/api/modules/equipment";
import { getAllFlowchartsApi } from "@/api/modules/flowchart";
import { calculateNodePCFApi, getCarbonEmissionsSubValueByIdApi } from "@/api/modules/PCFCalculate";
import { getAllFactorsApi } from "@/api/modules/emissionFactor";
import { getProductByProjectByIdApi } from "@/api/modules/product";
import type { Product } from "@/api/interface";
const tabStore = useTabsStore();
const route = useRoute();
const router = useRouter();
const steps = ref(["分配参数配置", "选择碳排放因子", "碳足迹计算结果"]);

// 字典查询
const unitLabelMap = new Map(IOUnitType.map(i => [i.value, i.label]));
const inputTypeLabelMap = new Map(inputType.map(i => [i.value, i.label]));
const unitTypeLabelMap = new Map(unitType.map(i => [i.value, i.label]));

/** ===== 通用工具 ===== */
type IO = "输入" | "输出";
type BucketKeyIn = "energy" | "water" | "material";
type BucketKeyOut = "air" | "liquid" | "solid";

/** 输入/输出分组映射（保持你原来的字典） */
const INPUT_CATEGORY_MAP: Record<number, { catKey: BucketKeyIn; catLabel: string }> = {
  1: { catKey: "energy", catLabel: "能源输入" },
  2: { catKey: "water", catLabel: "水资源输入" },
  3: { catKey: "material", catLabel: "原辅材料输入" }
};
const OUTPUT_CATEGORY_MAP: Record<number, { catKey: BucketKeyOut; catLabel: string }> = {
  1: { catKey: "air", catLabel: "空气排放（废气）" },
  2: { catKey: "liquid", catLabel: "液体排放（废液）" },
  3: { catKey: "solid", catLabel: "固体排放（废弃物）" }
};

/** 消耗量显示：0 或空 => ""（表格会显示"——"） */
const toDisplay = (v: number | string | undefined | null) => (Number(v || 0) ? String(Number(v)) : "");

/** 单位显示：传入单位ID，返回单位名；为 0/空则返回空串（表格会显示"——"） */
const unitIdToLabel = (id?: number | string) => {
  if (id === undefined || id === null || Number(id) === 0) return "";
  return getUnitLabel(typeof id === "string" ? parseInt(id, 10) : id);
};

/** 统一构建一条明细 */
const makeDetailItem = (
  io: IO,
  name: string,
  consumption?: string,
  unitLabel?: string,
  equipmentId?: number,
  sampling?: string,
  source?: string
): DetailRow => ({
  rowType: "item",
  io,
  name,
  consumption: consumption || "",
  unit: unitLabel || "",
  equipment: equipmentId ? equipmentNameMap.value[equipmentId] || "" : "",
  sampling: sampling || "",
  source: source || ""
});

/** 将 buckets 刷到 details */
const flushBucketsToDetails = (
  details: DetailRow[],
  inBuckets: Record<BucketKeyIn, DetailRow[]>,
  outBuckets: Record<BucketKeyOut, DetailRow[]>
) => {
  (
    [
      { key: "energy", label: "能源输入" },
      { key: "water", label: "水资源输入" },
      { key: "material", label: "原辅材料输入" }
    ] as const
  ).forEach(({ key, label }) => {
    const items = inBuckets[key];
    if (items.length) {
      details.push({ rowType: "category", io: "输入", name: label }, ...items);
    }
  });

  (
    [
      { key: "air", label: "空气排放（废气）" },
      { key: "liquid", label: "液体排放（废液）" },
      { key: "solid", label: "固体排放（废弃物）" }
    ] as const
  ).forEach(({ key, label }) => {
    const items = outBuckets[key];
    if (items.length) {
      details.push({ rowType: "category", io: "输出", name: label }, ...items);
    }
  });
};

/** —— 输入项名称：能源/水资源走 inputType 字典，材料走 consumableName —— */
const resolveInputName = (inp: any): string => {
  if (inp.inputCategory === 1 || inp.inputCategory === 2) {
    return getInputTypeName(inp.inputType) || "未知类型";
  }
  return inp.consumableName || "原辅材料";
};

/** —— 数据来源"分配获取"且有量时，追加标记 —— */
// const decorateConsumption = (raw: any) => {
//   const base = raw.inputConsumption ? String(raw.inputConsumption) : "";
//   return raw.dataSource === "分配获取" && Number(raw.inputConsumption) > 0 ? `${base}（总消耗量）` : base;
// };

// 工具函数：localStorage key 管理
const getProjectId = () => String(route.params.projectId || "");
const calcParamsKey = (pid: string) => `calcParams_${pid}`;
const pcfKey = (pid: string) => `pcfData_${pid}`;
const needAllocationKey = (pid: string) => `needAllocation_${pid}`;

const equipmentNameMap = ref<Record<number, string>>({});
// 产品信息
const productInfo = ref<Product.ResProduct | null>(null);

// 拉取所有设备并建立映射（id -> name）
const fetchEquipments = async () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;

  try {
    const res = await getAllEquipmentsApi({ userId });
    const list = res.data || [];
    list.forEach((item: any) => {
      equipmentNameMap.value[item.id] = item.equipmentName;
    });
  } catch (err) {
    console.error("获取设备列表失败", err);
  }
};

const getUnitLabel = (unitValue: number) => unitLabelMap.get(unitValue) || "";
const getInputTypeName = (val: number) => inputTypeLabelMap.get(val) || "未知类型";
const getFactorUnitLabel = (unitValue: string | number) => {
  const value = typeof unitValue === "string" ? parseInt(unitValue, 10) : unitValue;
  return unitTypeLabelMap.get(value) || String(unitValue);
};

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

/** —— 子表行类型 —— */
type DetailRow = {
  rowType: "category" | "item";
  io: "输入" | "输出";
  name: string; // 分类名或明细名
  consumption?: string; // 消耗量
  unit?: string;
  equipment?: string;
  sampling?: string;
  source?: string;
};

/** —— 表格行类型 —— */
type Row = {
  // 显示
  activity: string; // 生产活动（对象名）
  processName: string; // 单元过程名称（工序名）
  details: DetailRow[]; // 子表数据
  // 合并辅助
  activityStart?: boolean;
  activitySpan?: number;
  processStart?: boolean;
  processSpan?: number;
};

// 表格数据
const unitRows = ref<Row[]>([]);
// 计算参数配置相关
const calcParamsVisible = ref(false);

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
import type { FactorSelect, EmissionFactor as EmissionFactorType } from "@/api/interface";
type FlowFactor = FactorSelect.FlowFactor;

const flowFactors = ref<FlowFactor[]>([]);

// 提取所有流名称（去重）
const extractFlowNames = (): string[] => {
  const flowNameSet = new Set<string>();

  flowChartData.value.forEach((obj: any) => {
    (obj.nodes || []).forEach((node: any) => {
      // 提取输入流名称
      (node.inputNodes || []).forEach((inp: any) => {
        const name = resolveInputName(inp);
        if (name) flowNameSet.add(name);
      });

      // 提取输出流名称
      (node.outputNodes || []).forEach((out: any) => {
        const name = out.outputName || "";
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

const saveCalcParams = () => {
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
  calcParamsVisible.value = false;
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
const goToPreviousStep = () => {
  const pid = getProjectId();
  const needAllocation = localStorage.getItem(needAllocationKey(pid)) === "true";

  if (needAllocation) {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push(`/lca/inventory/allocationIndex/${pid}`);
  } else {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push(`/lca/inventory/materialIndex/${pid}`);
  }
};

// 下一步跳转 - 优化 async/await 模式
const goToNextStep = async () => {
  const pid = getProjectId();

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
  console.log("calcReq!!!", calcReq);
  try {
    await calculateNodePCFApi(calcReq);
    ElMessage.success("直接PCF计算完成");
  } catch (e: any) {
    console.error("PCF计算失败:", e);
    return;
  }

  // 暂时不考虑间接PCF计算

  // 外购件 PCF 求和
  const listResp = await getCarbonEmissionsSubValueByIdApi({ projectId: pid });
  const subList = listResp.data || [];
  const totalPCFvalue = subList.reduce((sum, item) => sum + Number(item.PCFvalue || 0), 0);

  // 保存外购件PCF值
  localStorage.setItem(pcfKey(pid), JSON.stringify({ pcfTotal: String(totalPCFvalue) }));

  if (!route.meta.isAffix) {
    tabStore.removeTabs(route.fullPath);
    router.push(`/lca/impact/dataResults/${pid}`);
  }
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

interface FlowChartItem {
  projectId: number;
  objectId: string;
  objectType: string;
  objectName: string;
  nodes: Array<{
    nodeId: string;
    process: {
      processName: string;
    };
    equipments?: Array<{ equipmentId: number; ratio?: number }>;
    equipmentName: string;
    inputNodes?: Array<{
      inputType: number;
      inputConsumption: number;
      inputUnit: number;
      dataSource: string;
      equipmentId?: number;
    }>;
    outputNodes?: Array<{
      outputName: string;
      outputConsumption: number;
      outputUnit: number;
      equipmentId?: number;
    }>;
  }>;
}

const flowChartData = ref<FlowChartItem[]>([]);

/** —— 用接口返回构建表格 —— */
function buildUnitRows(apiData: any[]) {
  const allRows: Row[] = [];

  apiData.forEach((obj: any) => {
    const activityName = getActivityName(obj.objectName, obj.objectType);

    (obj.nodes || []).forEach((node: any) => {
      const processName = node?.process?.processName || "—";

      // 生成该 node 的详细信息（包含 输入/输出 两块及分类/明细）
      const details = buildDetailsForNode(node);

      // 创建表格行
      const row: Row = {
        activity: activityName,
        processName,
        details
      };

      allRows.push(row);
    });
  });

  // 计算合并信息
  calculateMergeInfo(allRows);

  unitRows.value = allRows;
}

/** 算合并信息 - */
function calculateMergeInfo(rows: Row[]) {
  let aStart = 0,
    pStart = 0;
  for (let i = 0; i < rows.length; i++) {
    const prev = rows[i - 1];
    const cur = rows[i];

    if (!prev || prev.activity !== cur.activity) {
      if (i > 0) {
        rows[aStart].activityStart = true;
        rows[aStart].activitySpan = i - aStart;
      }
      aStart = i;
    }
    if (!prev || prev.processName !== cur.processName) {
      if (i > 0) {
        rows[pStart].processStart = true;
        rows[pStart].processSpan = i - pStart;
      }
      pStart = i;
    }
  }
  if (rows.length) {
    rows[aStart].activityStart = true;
    rows[aStart].activitySpan = rows.length - aStart;
    rows[pStart].processStart = true;
    rows[pStart].processSpan = rows.length - pStart;
  }
}

function buildDetailsForNode(node: any): DetailRow[] {
  const details: DetailRow[] = [];

  const inBuckets: Record<BucketKeyIn, DetailRow[]> = { energy: [], water: [], material: [] };
  const outBuckets: Record<BucketKeyOut, DetailRow[]> = { air: [], liquid: [], solid: [] };

  // 输入
  (node.inputNodes || []).forEach((inp: any) => {
    const { catKey } = INPUT_CATEGORY_MAP[inp.inputCategory] || { catKey: "energy" };
    const name = resolveInputName(inp);
    const baseStr = toDisplay(inp.inputConsumption);
    const consumption = baseStr && inp.dataSource === "分配获取" ? `${baseStr}（总消耗量）` : baseStr;
    const unitLabel = unitIdToLabel(inp.inputUnit);
    inBuckets[catKey].push(
      makeDetailItem("输入", name, consumption, unitLabel, inp.equipmentId, inp.samplingNote, inp.dataSource)
    );
  });

  // 输出
  (node.outputNodes || []).forEach((out: any) => {
    const { catKey, catLabel } = OUTPUT_CATEGORY_MAP[out.outputType] || { catKey: "air", catLabel: "空气排放（废气）" };
    const name = out.outputName || catLabel;
    const consumption = toDisplay(out.outputConsumption);
    const unitLabel = unitIdToLabel(out.outputUnit);
    outBuckets[catKey].push(
      makeDetailItem("输出", name, consumption, unitLabel, out.equipmentId, out.samplingNote, (out as any).dataSource)
    );
  });

  flushBucketsToDetails(details, inBuckets, outBuckets);
  return details;
}

/** —— 合并函数：按列返回 rowspan/colspan —— */
function spanMethod({ row, columnIndex }: { row: Row; columnIndex: number }) {
  // 0=生产活动, 1=单元过程名称, 2=单元过程表述
  if (columnIndex === 0) {
    if (row.activityStart) return { rowspan: row.activitySpan || 1, colspan: 1 };
    return { rowspan: 0, colspan: 0 };
  }
  if (columnIndex === 1) {
    if (row.processStart) return { rowspan: row.processSpan || 1, colspan: 1 };
    return { rowspan: 0, colspan: 0 };
  }
  return { rowspan: 1, colspan: 1 }; // 第3列不合并
}

const splitByIO = (details: DetailRow[]) => {
  const inRows = [] as DetailRow[];
  const outRows = [] as DetailRow[];
  for (const d of details) (d.io === "输入" ? inRows : outRows).push(d);
  const blocks: Array<{ io: "输入" | "输出"; rows: DetailRow[] }> = [];
  if (inRows.length) blocks.push({ io: "输入", rows: inRows });
  if (outRows.length) blocks.push({ io: "输出", rows: outRows });
  return blocks;
};

onMounted(async () => {
  const pid = getProjectId();

  // 先获取产品信息
  await getProductInfo();

  // 拉取设备映射 &因子
  await Promise.all([fetchEquipments(), fetchEmissionFactors()]);

  // 获取流程图数据并构建主表（现在会根据产品类型过滤）
  flowChartData.value = await fetchFlowChartList();
  buildUnitRows(flowChartData.value);

  // 初始化流因子列表
  initFlowFactors();

  // 恢复本地已选因子
  restoreSavedCalcParams(pid);
});

const openCalcParamsWindow = () => {
  calcParamsVisible.value = true;
  const pid = getProjectId();
  const raw = localStorage.getItem(calcParamsKey(pid));
  if (raw) {
    restoreSavedCalcParams(pid);
  } else {
    // 初始化流因子列表（如果还没有初始化）
    if (flowFactors.value.length === 0) {
      initFlowFactors();
    }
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
  // 不再需要 energyType，因为现在是根据流名称选择因子
  // 需要根据流名称匹配对应的因子类型，或者显示所有因子让用户选择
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

// 获取生产活动名称
const getActivityName = (objectName: string, objectType: string) => {
  // 如果是原子产品，显示"产品名+制造"
  if (productInfo.value && productInfo.value.productType === 2) {
    return `${productInfo.value.productName}制造`;
  }
  // 装配产品：装配显示原名称，其他显示"名称+制造"
  return objectType === "0" ? objectName : `${objectName}制造`;
};
</script>
<style scoped>
/* ===== Table theme tokens ===== */
:deep(.el-table) {
  --tbl-border: var(--el-border-color-lighter);
  --tbl-head-bg: var(--el-color-primary-light-9);
  --tbl-head-fg: var(--el-color-primary);
  --tbl-row-hover: transparent;

  /* 子表各列宽度（可按需调） */
  --io-col-io: 120px;
  --io-col-name: minmax(140px, 1fr);
  --io-col-consumption: 190px;
  --io-col-unit: 100px;
  --io-col-equip: 140px;
  --io-col-sampling: 450px;
  --io-col-source: minmax(200px, 1fr);

  /* Element Plus 表格基础属性 */
  --el-table-border-color: var(--tbl-border);
  --el-table-header-bg-color: var(--tbl-head-bg);
  --el-table-row-hover-bg-color: var(--tbl-row-hover);
  --el-table-current-row-bg-color: var(--tbl-row-hover);
}
.table-container {
  padding: 20px;
  margin-top: 20px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}
:deep(.el-table th) {
  font-weight: 600;
  color: var(--tbl-head-fg);
  background-color: var(--tbl-head-bg);
}

/* 主表头文字水平居中 */
:deep(.el-table th > .cell) {
  display: flex;
  justify-content: center;
}

/* 表格单元格内容居左 */
:deep(.el-table td > .cell) {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}
:deep(.el-table__cell) {
  padding: 10px !important;
  font-size: 14px;
  color: var(--el-text-color-regular);
  vertical-align: middle;
}

/* 固定列阴影更柔和（或取消） */
:deep(.el-table__fixed) {
  box-shadow: none !important;
}

/* 第三列（单元过程表述）里内嵌内容取消额外内边距，继承字体 */
:deep(.el-table .col-io-desc .cell) {
  display: block !important; /* 覆盖上面的居中样式，让内嵌表格正常显示 */
  width: 100%;
  padding: 0 !important;
  overflow: visible !important;
  font-size: 14px;
  color: inherit;
}

/* 表格基础样式 */
.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.table-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

/* 表格单元格内容样式 */
.process-cell {
  display: flex;
  gap: 8px;
  align-items: center;
}

/* 添加生产活动单元格样式 */
.activity-cell {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 4px 0;
}
.activity-cell .el-icon {
  color: var(--el-color-warning);
}

/* ===== 右侧“复合表”：CSS Grid 实现 ===== */
.io-cell {
  width: 100%;
}
.io-block {
  display: grid;
  grid-template-columns:
    var(--io-col-io)
    var(--io-col-name)
    var(--io-col-consumption)
    var(--io-col-unit)
    var(--io-col-equip)
    var(--io-col-sampling)
    var(--io-col-source);
  align-items: stretch;
}
.io-merge {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  font-weight: 400; /* 输入/输出不加粗 */
  border-right: 1px solid var(--tbl-border);
  border-bottom: 1px solid var(--tbl-border);
}
.grid-cell {
  display: block;
  padding: 8px 12px;
  font-size: 14px;
  line-height: 1.4;
  border-right: 1px solid var(--tbl-border);
  border-bottom: 1px solid var(--tbl-border);
}

/* 第一块加顶边；块与块之间连成完整表格 */
.io-block:first-of-type .io-merge,
.io-block:first-of-type .grid-cell {
  border-top: 1px solid var(--tbl-border);
}
.io-block + .io-block .io-merge,
.io-block + .io-block .grid-cell {
  border-top: 1px solid var(--tbl-border);
}

/* 分类/明细行区分 */
.category-row {
  font-weight: 500;
  background: #f9f9f9;
}
.item-row {
  background: #ffffff;
}

/* 名称列小圆点 */
.name-cell {
  display: flex;
  gap: 6px;
  align-items: center;
  justify-content: flex-start;
}
.name-cell .dot {
  flex-shrink: 0;
  width: 6px;
  height: 6px;
  background: #999999;
  border-radius: 50%;
}

/* 对齐规则 */
.consumption-cell,
.unit-cell,
.equipment-cell,
.source-cell,
.sampling-cell {
  text-align: left;
}

/* 文本省略号 */
.ellipsis {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dialog-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
:deep(.el-table__row > td) {
  padding-top: 0 !important;
  padding-bottom: 0 !important; /* 避免 padding 把高度又撑大 */
}
:deep(.el-table .cell),
.grid-cell,
.io-merge,
.activity-cell span,
.process-cell span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 4) 左两列是 flex，需要显式给容器定高并垂直居中 */
.activity-cell,
.process-cell {
  display: flex;
  align-items: center;
  height: 44px;
}

/* 5) 名称列是 flex，给内容开“缩小权限”以便省略号生效 */
.name-cell span:last-child {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* —— 分类行和具体输入输出项都居左 —— */
.name-cell.category-row,
.name-cell.item-row {
  justify-content: flex-start;
}
.name-cell.category-row .txt,
.name-cell.item-row .txt {
  flex: 1 1 auto;
  min-width: 0;
}

/* 弹窗样式 */
.selected-factor-info {
  display: flex;
  align-items: center;
}
.factor-value {
  font-size: 14px;
  font-weight: normal;
  color: #606266;
}
.no-factor {
  font-size: 14px;
  color: #909399;
}

/* 因子选择弹窗样式 */
</style>
