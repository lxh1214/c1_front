<template>
  <div class="impact-container">
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="(step, index) in steps" :key="step" :class="['step-box', { active: index === 1 }]">
          {{ step }}
        </div>
      </div>
      <button class="nav-button" @click="goToNextStep">下一步</button>
    </div>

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
      title="选择"
      width="1000px"
      destroy-on-close
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      class="custom-dialog"
    >
      <el-table
        :data="energyFactors"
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
        <el-table-column label="能源类型" width="200" align="center">
          <template #default="{ row }">
            {{ row.label }}
          </template>
        </el-table-column>
        <el-table-column label="碳排放因子" min-width="200" align="center">
          <template #default="{ row }">
            <div v-if="row.selectedFactor" class="selected-factor-info">
              <span class="factor-value">{{ formatFactorLabel(getSelectedFactorDetails(row.selectedFactor)) }}</span>
            </div>
            <div v-else class="no-factor">
              <span>未选择因子</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column align="center" width="200">
          <template #default="{ row }">
            <el-button type="primary" link :icon="Edit" @click="openFactorDialog(row)">
              {{ row.selectedFactor ? "修改" : "选择" }}
            </el-button>
            <el-button v-if="row.selectedFactor" type="danger" link :icon="Delete" @click="clearFactor(row)"> 清除 </el-button>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="calcParamsVisible = false">取消</el-button>
          <el-button type="primary" @click="saveCalcParams" :disabled="!allFactorsSelected">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 因子选择弹窗 -->
    <el-dialog
      v-model="factorDialogVisible"
      :title="`选择${currentEnergyType?.label || ''}的碳排放因子`"
      width="1600px"
      destroy-on-close
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      class="custom-dialog"
      @close="handleFactorDialogClose"
    >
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
        <el-table-column prop="factorId" label="因子编号" width="120" align="center" />
        <el-table-column prop="factorLabel" label="因子名称" min-width="200" align="center" show-overflow-tooltip />
        <el-table-column label="因子类型" width="120" align="center">
          <template #default="{ row: factor }">
            {{ getFactorTypeLabel(factor.factorName) }}
          </template>
        </el-table-column>
        <el-table-column prop="factorValue" label="因子数值" width="120" align="center" />
        <el-table-column label="因子单位" width="150" align="center">
          <template #default="{ row: factor }">
            {{ getFactorUnitLabel(factor.factorUnit) }}
          </template>
        </el-table-column>
        <el-table-column label="地域代表性" width="140" align="center">
          <template #default="{ row: factor }">
            {{ getRegionLabel(factor.region) }}
          </template>
        </el-table-column>
        <el-table-column prop="source" label="数值来源" min-width="200" align="center" show-overflow-tooltip />
        <el-table-column prop="createTime" label="创建时间" width="180" align="center" />
        <el-table-column align="center" width="150">
          <template #header>
            <el-input v-model="searchFactor" size="small" placeholder="请输入因子名称" clearable :prefix-icon="Search" />
          </template>
          <template #default="{ row: factor }">
            <el-button
              type="primary"
              link
              :icon="CirclePlus"
              @click="selectFactor(factor)"
              :disabled="currentRow?.selectedFactor === factor.id"
            >
              {{ currentRow?.selectedFactor === factor.id ? "已选择" : "选择" }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="factorDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmFactorSelection" :disabled="!currentRow?.selectedFactor"> 确认选择 </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { ElMessage } from "element-plus";
import { Box, Operation, Setting, Search, CirclePlus, Delete, Edit } from "@element-plus/icons-vue";
import { factorType, unitType, regionType, IOUnitType } from "@/utils/serviceDict";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import { useTabsStore } from "@/stores/modules/tabs";
const tabStore = useTabsStore();

const route = useRoute();
const router = useRouter();
const steps = ref(["分配参数配置", "选择碳排放因子", "碳足迹计算结果"]);
const baseUrl = import.meta.env.VITE_BASE_URL;

const equipmentNameMap = ref<Record<number, string>>({});

// 拉取所有设备并建立映射（id -> name）
const fetchEquipments = async () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;

  try {
    const res = await axios.post(`${baseUrl}/api/carbon/getAllEquipments`, { userId });
    if (res.data?.code === 200) {
      const list = res.data.data || [];
      list.forEach((item: any) => {
        equipmentNameMap.value[item.id] = item.equipmentName;
      });
    }
  } catch (err) {
    console.error("获取设备列表失败", err);
  }
};

// 输入类型 → 能源/水/原辅材料 等 (基于 inputCategory)
const INPUT_CATEGORY_MAP: Record<number, { catKey: string; catLabel: string; itemLabel: string }> = {
  1: { catKey: "energy", catLabel: "能源输入", itemLabel: "能耗" },
  2: { catKey: "water", catLabel: "水资源输入", itemLabel: "水耗" },
  3: { catKey: "material", catLabel: "原辅材料输入", itemLabel: "耗材" }
};
// 输出类型（你的库：1=固体 2=液体 3=气体）
const OUTPUT_CATEGORY_MAP: Record<number, { catKey: string; catLabel: string }> = {
  3: { catKey: "air", catLabel: "空气排放（废气）" },
  2: { catKey: "liquid", catLabel: "液体排放（废液）" },
  1: { catKey: "solid", catLabel: "固体排放（废弃物）" }
};

// 获取单位标签
const getUnitLabel = (unitValue: number) => {
  const unit = IOUnitType.find(u => u.value === unitValue);
  return unit ? unit.label : "";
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

// 能源类型和对应的因子
const energyFactors = ref([
  ...factorType.map(factor => ({
    energyType: factor.value,
    selectedFactor: null as string | null,
    label: factor.label
  }))
]);

interface EmissionFactor {
  id: string;
  factorName: number;
  factorLabel: string;
  factorValue: number;
  factorUnit: number | string;
  region: number;
  [key: string]: any;
}
const emissionFactorList = ref<EmissionFactor[]>([]);

// 获取排放因子数据
const fetchEmissionFactors = async () => {
  try {
    const res = await axios.get(`${baseUrl}/api/carbon/getAllFactors`);
    if (res.data?.code === 200) {
      emissionFactorList.value = res.data.data || [];
    } else {
      ElMessage.error(res.data.msg || "获取排放因子数据失败");
    }
  } catch (error) {
    console.error("获取排放因子数据出错:", error);
    ElMessage.error("获取排放因子数据失败");
  }
};

// 获取因子单位标签
const getFactorUnitLabel = (unitValue: string | number) => {
  // 处理后端返回的字符串类型或数字类型
  const value = typeof unitValue === "string" ? parseInt(unitValue, 10) : unitValue;
  const unit = unitType.find(u => u.value === value);
  return unit ? unit.label : unitValue;
};

// 上一步
const goToPreviousStep = () => {
  const projectId = route.params.projectId;
  const needAllocation = localStorage.getItem(`needAllocation_${projectId}`) === "true";

  if (needAllocation) {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push(`/lca/impact/allocation/${projectId}`);
  } else {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push(`/lca/inventory/materialIndex/${projectId}`);
  }
};

// 下一步跳转
const goToNextStep = async () => {
  const projectId = route.params.projectId as string;

  // 2. 检查所有能源类型是否都选择了碳排因子
  const unselectedFactors = energyFactors.value.filter(factor => !factor.selectedFactor);
  if (unselectedFactors.length > 0) {
    ElMessage.warning(`请为以下能源类型选择碳排因子：${unselectedFactors.map(f => f.label).join("、")}`);
    calcParamsVisible.value = true;
    return;
  }

  try {
    // 准备请求参数
    const requestData = {
      projectId: Number(projectId),
      factors: energyFactors.value.map(factor => {
        const factorDetails = getSelectedFactorDetails(factor.selectedFactor || "");
        return {
          energyType: factor.energyType,
          selectedFactor: factor.selectedFactor,
          label: factor.label,
          factorValue: factorDetails?.factorValue || 0
        };
      })
    };

    // 调用计算接口
    const calcResponse = await axios.post(`${baseUrl}/api/carbon/calculateNodePCF`, requestData);

    if (calcResponse.data.code !== 200) {
      throw new Error(calcResponse.data.msg || "计算失败");
    }

    ElMessage.success("PCF计算完成");
  } catch (error: any) {
    console.error("PCF计算失败:", error);
    ElMessage.error(`PCF计算失败: ${error.message}`);
    return;
  }
  console.log("energyFactors.value:", energyFactors.value);

  const res = await axios.get(baseUrl + `/api/carbon/getCarbonEmissionsSubValueById?projectId=${projectId}`);
  console.log("外购零部件碳排放值收集:", res.data.data);
  let totalPCFvalue = 0;
  if (res.data.data) {
    const Pcf = res.data.data;
    totalPCFvalue = Pcf.reduce((total: any, material: any) => {
      //将 PCFvalue 转换为数字并累加
      return total + parseFloat(material.PCFvalue);
    }, 0);
  }
  const paramsData = {
    dianValue: "0",
    shuiValue: "0",
    qiValue: "0",
    youValue: "0",
    dianFactor: "0.5568",
    shuiFactor: "0.5992",
    qiFactor: "2.146",
    youFactor: "2.86",
    materPcf: totalPCFvalue.toString()
  };

  const resData = {
    pcfTotal: ""
  };
  axios.post(baseUrl + "/api/carbon/calculatePcf", paramsData).then(res => {
    console.log(res.data);
    resData.pcfTotal = res.data.TotalPcf;
    const pcfKey = `pcfData_${projectId}`;
    localStorage.setItem(pcfKey, JSON.stringify(resData));
  });
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/impact/dataResults/${projectId}`);
};

const fetchFlowChartList = async () => {
  try {
    const projectId = route.params.projectId;
    const res = await axios.get(`${baseUrl}/api/carbon/getAllFlowcharts`, {
      params: { projectId }
    });
    if (res.data?.code === 200) {
      const allData = res.data.data || [];
      const manufacturingData = allData.filter((item: { objectType: string }) => item.objectType !== "0");
      const assemblyData = allData.filter((item: { objectType: string }) => item.objectType === "0");
      return [...manufacturingData, ...assemblyData];
    } else {
      ElMessage.error(res.data.msg || "获取流程图失败");
      return [];
    }
  } catch (error) {
    console.error("获取流程图出错:", error);
    ElMessage.error("获取流程图失败");
    return [];
  }
};

interface FlowChartItem {
  projectId: number;
  objectId: string;
  objectType: string;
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
      equipmentId?: number; // Added equipmentId to inputNodes
    }>;
    outputNodes?: Array<{
      outputName: string;
      outputConsumption: number;
      outputUnit: number;
      equipmentId?: number; // Added equipmentId to outputNodes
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

/** —— 计算合并信息 —— */
function calculateMergeInfo(rows: Row[]) {
  let currentActivity = "";
  let currentProcess = "";
  let activityStartIndex = 0;
  let processStartIndex = 0;

  rows.forEach((row, index) => {
    // 生产活动合并
    if (row.activity !== currentActivity) {
      // 结束上一个活动
      if (currentActivity !== "") {
        rows[activityStartIndex].activityStart = true;
        rows[activityStartIndex].activitySpan = index - activityStartIndex;
      }
      // 开始新活动
      currentActivity = row.activity;
      activityStartIndex = index;
    }

    // 工序合并
    if (row.processName !== currentProcess) {
      // 结束上一个工序
      if (currentProcess !== "") {
        rows[processStartIndex].processStart = true;
        rows[processStartIndex].processSpan = index - processStartIndex;
      }
      // 开始新工序
      currentProcess = row.processName;
      processStartIndex = index;
    }
  });

  // 处理最后一组
  if (currentActivity !== "") {
    rows[activityStartIndex].activityStart = true;
    rows[activityStartIndex].activitySpan = rows.length - activityStartIndex;
  }
  if (currentProcess !== "") {
    rows[processStartIndex].processStart = true;
    rows[processStartIndex].processSpan = rows.length - processStartIndex;
  }
}

/** —— 构建单个 node 的详细信息 —— */
function buildDetailsForNode(node: any): DetailRow[] {
  const details: DetailRow[] = [];

  // 1) 先按类型把输入分桶
  const inputBucket: Record<string, DetailRow[]> = { energy: [], water: [], material: [] };
  (node.inputNodes || []).forEach((inp: any) => {
    const map = INPUT_CATEGORY_MAP[inp.inputCategory] || { catKey: "energy", catLabel: "能源输入", itemLabel: "输入项" };
    inputBucket[map.catKey] = inputBucket[map.catKey] || [];
    // 对于原辅材料，使用 consumableName 作为名称
    let itemName = map.itemLabel;
    if (inp.inputCategory === 3 && inp.consumableName) {
      itemName = inp.consumableName;
    }

    inputBucket[map.catKey].push({
      rowType: "item",
      io: "输入",
      name: itemName,
      consumption: inp.inputConsumption ? inp.inputConsumption.toString() : "",
      unit: getUnitLabel(inp.inputUnit) || "",
      equipment: equipmentNameMap.value[inp.equipmentId] || "",
      sampling: inp.samplingNote || "",
      source: inp.dataSource || ""
    });
  });

  // 2) 输出分桶（气/液/固）
  const outputBucket: Record<string, DetailRow[]> = { air: [], liquid: [], solid: [] };
  (node.outputNodes || []).forEach((out: any) => {
    let outputType = out.outputType;
    if (!outputType && out.outputName) {
      if (out.outputName.includes("废气") || out.outputName.includes("气体")) {
        outputType = 3;
      } else if (out.outputName.includes("废液") || out.outputName.includes("液体")) {
        outputType = 2;
      } else if (out.outputName.includes("废弃物") || out.outputName.includes("固体")) {
        outputType = 1;
      }
    }

    const map = OUTPUT_CATEGORY_MAP[outputType] || { catKey: "air", catLabel: "空气排放（废气）" };
    outputBucket[map.catKey] = outputBucket[map.catKey] || [];
    outputBucket[map.catKey].push({
      rowType: "item",
      io: "输出",
      name: out.outputName || map.catLabel,
      consumption: out.outputConsumption ? out.outputConsumption.toString() : "",
      unit: getUnitLabel(out.outputUnit) || "",
      equipment: equipmentNameMap.value[out.equipmentId] || "",
      sampling: out.samplingNote || "",
      source: (out as any).dataSource || ""
    });
  });

  const inputOrder: Array<{ key: keyof typeof inputBucket; label: string }> = [
    { key: "energy", label: "能源输入" },
    { key: "water", label: "水资源输入" },
    { key: "material", label: "原辅材料输入" }
  ];

  inputOrder.forEach(({ key, label }) => {
    const items = inputBucket[key] || [];
    if (items.length > 0) {
      details.push({
        rowType: "category",
        io: "输入",
        name: label
      });

      // 添加明细行
      items.forEach(detail => details.push(detail));
    }
  });

  const outputOrder: Array<{ key: keyof typeof outputBucket; label: string }> = [
    { key: "air", label: "空气排放（废气）" },
    { key: "liquid", label: "液体排放（废液）" },
    { key: "solid", label: "固体排放（废弃物）" }
  ];

  outputOrder.forEach(({ key, label }) => {
    const items = outputBucket[key] || [];
    // 只有当该分类下有数据时才显示分类行
    if (items.length > 0) {
      details.push({
        rowType: "category",
        io: "输出",
        name: label
      });

      // 添加明细行
      items.forEach(detail => details.push(detail));
    }
  });

  return details;
}

/** —— 合并函数：按列返回 rowspan/colspan —— */
function spanMethod({ row, columnIndex }: { row: Row; columnIndex: number }) {
  // 0=生产活动, 1=单元过程名称, 2=单元过程表述（不合并）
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
function splitByIO(details: any[]) {
  const inRows = details.filter(d => d.io === "输入");
  const outRows = details.filter(d => d.io === "输出");
  const blocks: Array<{ io: "输入" | "输出"; rows: any[] }> = [];
  if (inRows.length) blocks.push({ io: "输入", rows: inRows });
  if (outRows.length) blocks.push({ io: "输出", rows: outRows });
  return blocks;
}
onMounted(async () => {
  const projectId = route.params.projectId as string;
  // 先拉取设备映射
  await fetchEquipments();
  // 获取流程图数据并直接用于表格显示
  flowChartData.value = await fetchFlowChartList();
  console.log("从后端读取flowChartData:", flowChartData.value);

  // 构建新的表格数据
  buildUnitRows(flowChartData.value);

  // 获取排放因子数据
  await fetchEmissionFactors();

  // 尝试从 localStorage 加载已保存的参数
  const key = `calcParams_${projectId}`;
  const savedParams = localStorage.getItem(key);
  console.log("savedParams:", savedParams);
  if (savedParams) {
    try {
      const params = JSON.parse(savedParams);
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

// 保存计算参数
const saveCalcParams = () => {
  const projectId = route.params.projectId as string;
  // 保存所有能源类型的选择
  const params = [
    { projectId },
    ...energyFactors.value.map(factor => ({
      factorType: factor.energyType,
      factorId: factor.selectedFactor
    }))
  ];
  localStorage.setItem(`calcParams_${projectId}`, JSON.stringify(params));
  calcParamsVisible.value = false;
};

// 打开计算参数配置窗口
const openCalcParamsWindow = () => {
  const projectId = route.params.projectId as string;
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
        // 判断该因子id是否还在后端返回的因子列表中
        const exists = emissionFactorList.value.some(f => String(f.id) === String(param.factorId));
        if (factor) {
          factor.selectedFactor = exists ? param.factorId : null;
        }
      });
    } catch (error) {
      console.error("加载已保存的计算参数失败:", error);
    }
  } else {
    // 没有保存时全部置空
    energyFactors.value.forEach(factor => {
      factor.selectedFactor = null;
    });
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
  if (!factor) return "";
  const value = typeof factor.factorUnit === "string" ? parseInt(factor.factorUnit, 10) : factor.factorUnit;
  const unitItem = unitType.find(u => u.value === value);
  return `${factor.factorValue} ${unitItem?.label || factor.factorUnit}`;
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
    // 不立即关闭弹窗，让用户确认后再关闭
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

// 清除因子
const clearFactor = (row: any) => {
  row.selectedFactor = null;
  ElMessage.success(`已清除 ${row.label} 的碳排放因子`);
};

const factorDialogVisible = ref(false);
const currentRow = ref<any>(null);
const currentEnergyType = ref<any>(null);
const currentFactors = ref<any[]>([]);

const searchFactor = ref("");
const filteredFactors = computed(() => {
  if (!currentFactors.value) return [];
  return currentFactors.value.filter(factor => factor.factorLabel.toLowerCase().includes(searchFactor.value.toLowerCase()));
});

const handleFactorDialogClose = () => {
  searchFactor.value = ""; // 清空搜索框
};

// 确认因子选择
const confirmFactorSelection = () => {
  if (currentRow.value && currentRow.value.selectedFactor) {
    factorDialogVisible.value = false;
    ElMessage.success(`已为 ${currentEnergyType.value?.label} 选择碳排放因子`);
  }
};

// 获取生产活动名称
const getActivityName = (objectName: string, objectType: string) => {
  return objectType === "0" ? objectName : `${objectName}制造`;
};

// 计算所有因子是否已选择
const allFactorsSelected = computed(() => {
  return energyFactors.value.every(factor => factor.selectedFactor);
});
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
  --io-col-name: minmax(200px, 1fr);
  --io-col-consumption: 120px;
  --io-col-unit: 120px;
  --io-col-equip: 180px;
  --io-col-sampling: 400px;
  --io-col-source: 160px;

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
.process-cell,
.equipment-cell {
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

/* 弹窗样式 */
.calc-params-dialog :deep(.el-dialog) {
  display: flex;
  flex-direction: column;
  max-height: 80vh;
}
.calc-params-dialog :deep(.el-dialog__body) {
  flex: 1;
  overflow-y: auto;
}
.dialog-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

/* 基础布局样式 */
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
.step-box:not(.active) {
  color: #777777;
  background-color: #f9f9f9;
  border-color: #dcdcdc;
}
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
