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
    <!-- 外购物料碳足迹表格 -->
    <div class="table-container" v-if="projectRange !== '从大门到大门'">
      <div class="table-header">
        <span class="table-title">外购物料碳足迹</span>
      </div>
      <el-table :data="outMaterialData" style="width: 100%" border>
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

        <!-- 供应商名称 -->
        <el-table-column label="供应商名称" prop="supplier" min-width="220" align="center">
          <template #default="{ row }">
            <div class="emission-sources">
              <div class="source-wrapper">
                <span class="source-type">{{ row.supplier || "——" }}</span>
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
                  {{ row.PCF || "0" }}
                </span>
                <span class="unit">kgCO2eq</span>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 单元过程碳足迹表格 -->
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">单元过程碳足迹</span>
      </div>
      <el-table class="unit-table" :data="unitProcessData" border :span-method="spanMethod" style="width: 100%">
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
        <el-table-column label="单元过程表述" min-width="1000" class-name="col-io-desc" header-align="center">
          <template #default="{ row }">
            <div class="io-cell">
              <div v-for="(block, bIdx) in splitByIO(row.details)" :key="bIdx" class="io-block">
                <div class="io-merge" :style="{ gridRow: `1 / span ${block.rows.length}` }">{{ block.io }}</div>
                <!-- 下面是你原来的 5 格内容 -->
                <template v-for="(d, i) in block.rows" :key="i">
                  <!-- 空行：合并所有列显示 "——" -->
                  <template v-if="d.rowType === 'empty'">
                    <div class="grid-cell empty-cell" style="grid-column: 1 / -1; text-align: center">
                      <span>——</span>
                    </div>
                  </template>

                  <!-- 正常行 -->
                  <template v-else>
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

                    <!-- 碳足迹 -->
                    <div class="grid-cell carbon-cell" :class="d.rowType === 'category' ? 'category-row' : 'item-row'">
                      <template v-if="d.rowType === 'category'">碳足迹</template>
                      <template v-else>
                        <div class="carbon-footprint">
                          <span class="amount">{{ d.carbonFootprint || 0 }}</span>
                          <span class="unit">kgCO2eq</span>
                        </div>
                      </template>
                    </div>
                  </template>
                </template>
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
      <div ref="echartsRef_Process" class="echarts" />
      <!-- 内外比例碳排放值 -->
      <div v-if="projectRange !== '从大门到大门'">
        <div class="table-header">
          <span class="table-title">内外碳排放值对比</span>
        </div>
        <div ref="echartsRef_InandOut" class="echarts" />
        <!-- 外购材料碳排放值对比 -->
        <div class="table-header">
          <span class="table-title">外购碳排放值对比</span>
        </div>
        <div ref="echartsRef_outMaterial" class="echarts" />
      </div>
    </div>
    <!-- <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">区块链信息</span>
      </div>
      <el-table
        :data="chartOut2"
        style="width: 100%"
        border
        :span-method="objectSpanMethod2"
        :show-header="false"
        class="blockchain-table"
      >
        <el-table-column prop="rowName" width="220" fixed="left">
          <template #default="{ row }">
            <div class="process-cell">
              <el-icon><Operation /></el-icon>
              <span>{{ row.rowName || "-" }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="childRow" min-width="220" align="center">
          <template #default="{ row }">
            <div class="emission-sources">
              <div class="source-wrapper">
                <span class="source-type">{{ row.childRow }}</span>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="source" min-width="220" align="center">
          <template #default="{ row }">
            <div class="emission-sources">
              <div class="source-wrapper">
                <span class="source-type">{{ row.source }}</span>
              </div>
            </div>
          </template>
        </el-table-column>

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
    </div> -->
  </div>
</template>

<script setup lang="ts" name="DataResults">
import { ref, onMounted, watch, onBeforeUnmount } from "vue";
import * as echarts from "echarts";
import axios from "axios";
import { IOUnitType, inputType } from "@/utils/serviceDict";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { useTabsStore } from "@/stores/modules/tabs";
import { Box, Operation } from "@element-plus/icons-vue";
const tabStore = useTabsStore();
const materialList = ref();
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
const isCreateLCARequestInProgress = ref(false);
const isLCAResultCreated = ref(false);
const blockchainInfo = ref<any>(null);
interface Project {
  id: number;
  productId: string;
  productName: string;
  projectEnd: string;
  projectId: string;
  projectStart: string;
  userId: number;
  companyName: string;
}
const project = ref<Project>();

const productName = ref<string>("未知产品");

/**
 * 后端返回的碳排放总览数据
 * processTotal          —— 内部工艺阶段碳排放总和
 * outMaterialTotal      —— 外购材料阶段碳排放总和
 * totalPcf              —— 总PCF（包含内部与外购）
 */
const processTotal = ref<number>(0);
const outMaterialTotal = ref<number>(0);
const eachProcessPCF = ref<{ name: string; value: number }[]>([]);
/**外购材料PCF值 */
const PCFs_outMaterial = ref();

// 外购物料表格数据
const outMaterialData = ref<any[]>([]);

// 单元过程数据
const unitProcessData = ref<any[]>([]);

// 页面上展示的总碳足迹（按照需求，这里展示内部工艺阶段总和）
const totalCarbonFootprint = ref<number>(0);

// 输入类型
const INPUT_CATEGORY_MAP: Record<number, { catKey: string; catLabel: string }> = {
  1: { catKey: "energy", catLabel: "能源输入" },
  2: { catKey: "water", catLabel: "水资源输入" },
  3: { catKey: "material", catLabel: "原辅材料输入" }
};

// 输出类型映射
const OUTPUT_CATEGORY_MAP: Record<number, { catKey: string; catLabel: string }> = {
  1: { catKey: "air", catLabel: "废气" },
  2: { catKey: "liquid", catLabel: "废水" },
  3: { catKey: "solid", catLabel: "固废" }
};

// 获取单位标签
const getUnitLabel = (unitValue: number) => {
  const unit = IOUnitType.find(u => u.value === unitValue);
  return unit ? unit.label : "";
};

// 获取具体的输入类型名称
const getInputTypeName = (inputTypeValue: number) => {
  const inputTypeItem = inputType.find(item => item.value === inputTypeValue);
  return inputTypeItem ? inputTypeItem.label : "未知类型";
};

/** —— 子表行类型 —— */
type DetailRow = {
  rowType: "category" | "item" | "empty";
  io: "输入" | "输出" | "——";
  name: string; // 分类名或明细名
  consumption?: string; // 消耗量
  unit?: string;
  equipment?: string;
  sampling?: string;
  source?: string;
  carbonFootprint?: string;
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
const baseUrl = import.meta.env.VITE_BASE_URL;

// 设备名称映射
const equipmentNameMap = ref<Record<number, string>>({});
const projectRange = ref("");

// 添加数据加载状态标志
const isDataLoaded = ref(false);

// [INDIRECT] 状态：保存后端返回的间接用量与PCF
const indirectPCF = ref<null | {
  electricityUsage: number;
  waterUsage: number;
  gasUsage: number;
  dieselUsage: number;
  electricityPcf: number;
  waterPcf: number;
  gasPcf: number;
  dieselPcf: number;
}>(null);

// [INDIRECT] 单位映射（和 index 保持一致：1=kWh, 5=m³, 2=Nm³, 4=L）
const INDIRECT_UNIT_MAP: Record<"electricity" | "water" | "gas" | "diesel", number> = {
  electricity: 1, // kWh
  water: 5, // m³
  gas: 2, // Nm³
  diesel: 4 // L
};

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

// [INDIRECT] 拉取接口（后端已返回你贴的 JSON）
const fetchIndirectPCF = async (projectId: string) => {
  try {
    const res = await axios.get(`${baseUrl}/api/carbon/getIndirectPCF?projectId=${projectId}`);
    if (res.data?.code === 200) indirectPCF.value = res.data.data;
    else indirectPCF.value = null;
  } catch (e) {
    console.error("获取间接PCF失败:", e);
    indirectPCF.value = null;
  }
};

// [INDIRECT] 生成 index 同款结构的 Row，插入到单元过程表
const appendIndirectRowIfAny = () => {
  const d = indirectPCF.value;
  if (!d) return;

  // 全 0 就不追加
  const sum =
    (d.electricityUsage || 0) +
    (d.waterUsage || 0) +
    (d.gasUsage || 0) +
    (d.dieselUsage || 0) +
    (d.electricityPcf || 0) +
    (d.waterPcf || 0) +
    (d.gasPcf || 0) +
    (d.dieselPcf || 0);
  if (!sum) return;

  const details: DetailRow[] = [];
  const pushItem = (io: "输入", name: string, usage: number, unitId: number, pcf: number) => {
    const unitLabel = getUnitLabel(unitId);
    details.push(
      { rowType: "category", io, name: name.includes("水") ? "水资源输入" : "能源输入" }, // 类目行
      {
        rowType: "item",
        io,
        name,
        consumption: usage ? String(usage) : "",
        unit: usage ? unitLabel : "",
        equipment: "",
        sampling: "",
        source: "分配获取",
        carbonFootprint: pcf ? String(pcf) : "0"
      }
    );
  };

  pushItem("输入", "电力", d.electricityUsage, INDIRECT_UNIT_MAP.electricity, d.electricityPcf);
  pushItem("输入", "水能", d.waterUsage, INDIRECT_UNIT_MAP.water, d.waterPcf);
  pushItem("输入", "天然气", d.gasUsage, INDIRECT_UNIT_MAP.gas, d.gasPcf);
  pushItem("输入", "柴油", d.dieselUsage, INDIRECT_UNIT_MAP.diesel, d.dieselPcf);

  // 去掉空分类：如果该分类的明细 usage/pcf 全 0，则不保留该两行
  const cleaned: DetailRow[] = [];
  for (let i = 0; i < details.length; i += 2) {
    const cat = details[i],
      item = details[i + 1];
    const hasVal = Number(item.consumption || 0) || Number(item.carbonFootprint || 0);
    if (hasVal) cleaned.push(cat, item);
  }
  if (!cleaned.length) return;

  unitProcessData.value.push({
    activity: "间接生产过程活动",
    processName: "间接生产过程",
    details: cleaned
  });
  // 重新计算左两列合并
  calculateMergeInfo(unitProcessData.value);
};

// 上一步跳转
const goToPreviousStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/impact/index/${route.params.projectId}`);
};

// 下一步
const goToNextStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/interpretation/${route.params.projectId}`);
};

// 组件挂载时初始化一次
onMounted(async () => {
  const projectId = route.params.projectId?.toString();
  if (projectId) {
    await getProposeScope();
    await fetchEquipments(); // 先获取设备映射
    await getProductInfo(); // 再获取产品信息和物料清单
    await initFormData(projectId); // 再获取外购材料PCF
    await fetchTotalPCF(); // 再获取汇总PCF
    // 此时 getProductInfo 里的 getFlowChartData 也已完成
    if (processData.value && processData.value.length > 0) {
      const blockchainData = await ensureBlockchainInfo();
      if (blockchainData) {
        blockchainInfo.value = blockchainData;
      }
    }
    // [INDIRECT] 获取间接数据并追加到单元过程表
    await fetchIndirectPCF(projectId);
    appendIndirectRowIfAny();
  }
});

const getProposeScope = async () => {
  try {
    const res = await axios.get(baseUrl + `/api/carbon/getProjectRange?projectId=${route.params.projectId?.toString()}`);
    projectRange.value = res.data.data.systemBoundary;
  } catch (error) {
    console.error("Error:", error);
    ElMessage.warning("获取范围信息失败");
    return;
  }
};

const initFormData = async (projectId: string) => {
  try {
    //数据库
    const response = await axios.get(baseUrl + "/api/carbon/getOutMaterialPCF?projectId=" + projectId);
    if (response.data && response.data.code === 200) {
      PCFs_outMaterial.value = response.data.data;
      // 构建外购物料表格数据
      buildOutMaterialData();
    } else {
      // 处理后端返回的错误信息
      const errorMsg = response.data.msg || "获取外购材料PCF失败";
      console.error("获取外购材料PCF错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("获取外购材料PCF出错:", error);
    ElMessage.error("获取外购材料PCF失败，可能是因为参数错误或网络问题");
  }
};

// 构建外购物料表格数据
const buildOutMaterialData = () => {
  if (Array.isArray(PCFs_outMaterial.value)) {
    outMaterialData.value = PCFs_outMaterial.value.map((item: any) => {
      return {
        activity: "外购" + item.materialName,
        supplier: item.supplierName || "——",
        PCF: item.PCF || "0"
      };
    });
  }
};

// 获取生产活动名称
const getActivityName = (objectName: string, objectType: string) => {
  if (objectType === "0") {
    return "产品装配"; // 产品装配
  } else {
    // 查找对应的物料名称
    const material = materialList.value?.find((m: any) => m.id === Number(objectName));
    return material ? `${material.materialName}制造` : `${objectName}制造`;
  }
};

/** —— 用接口返回构建表格 —— */
function buildUnitRows(apiData: any[]) {
  const allRows: Row[] = [];

  apiData.forEach((obj: any) => {
    const activityName = getActivityName(obj.objectId, obj.objectType);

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

  unitProcessData.value = allRows;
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
    const map = INPUT_CATEGORY_MAP[inp.inputCategory] || { catKey: "energy", catLabel: "能源输入" };
    inputBucket[map.catKey] = inputBucket[map.catKey] || [];
    // 根据不同的输入类型确定显示名称
    let itemName = "";
    if (inp.inputCategory === 1) {
      // 能源输入
      itemName = getInputTypeName(inp.inputType);
    } else if (inp.inputCategory === 2) {
      // 水资源输入：显示"水能"
      itemName = "水能";
    } else if (inp.inputCategory === 3 && inp.consumableName) {
      // 原辅材料：使用 consumableName 作为名称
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
      source: inp.dataSource || "",
      carbonFootprint: inp.inputPCF || 0
    });
  });

  // 2) 输出分桶（气/液/固）
  const outputBucket: Record<string, DetailRow[]> = { air: [], liquid: [], solid: [] };
  (node.outputNodes || []).forEach((out: any) => {
    const outputType = out.outputType;
    const map = OUTPUT_CATEGORY_MAP[outputType] || { catKey: "air", catLabel: "废气" };
    outputBucket[map.catKey] = outputBucket[map.catKey] || [];
    outputBucket[map.catKey].push({
      rowType: "item",
      io: "输出",
      name: out.outputName || map.catLabel,
      consumption: out.outputConsumption ? out.outputConsumption.toString() : "",
      unit: getUnitLabel(out.outputUnit) || "",
      equipment: equipmentNameMap.value[out.equipmentId] || "",
      sampling: out.samplingNote || "",
      source: (out as any).dataSource || "",
      carbonFootprint: out.outputPCF || 0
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

  // 如果没有任何输入输出数据，添加一个空行显示 "——"
  if (details.length === 0) {
    details.push({
      rowType: "empty",
      io: "——",
      name: "——",
      consumption: "——",
      unit: "——",
      equipment: "——",
      sampling: "——",
      source: "——",
      carbonFootprint: "——"
    });
  }

  return details;
}

/** —— 合并函数：按列返回 rowspan/colspan —— */
function spanMethod({ row, columnIndex }: { row: Row; columnIndex: number }) {
  if (columnIndex === 0) {
    if (row.activityStart) return { rowspan: row.activitySpan || 1, colspan: 1 };
    return { rowspan: 0, colspan: 0 };
  }
  if (columnIndex === 1) {
    if (row.processStart) return { rowspan: row.processSpan || 1, colspan: 1 };
    return { rowspan: 0, colspan: 0 };
  }
  return { rowspan: 1, colspan: 1 };
}

function splitByIO(details: any[]) {
  const inRows = details.filter(d => d.io === "输入");
  const outRows = details.filter(d => d.io === "输出");
  const blocks: Array<{ io: "输入" | "输出"; rows: any[] }> = [];
  if (inRows.length) blocks.push({ io: "输入", rows: inRows });
  if (outRows.length) blocks.push({ io: "输出", rows: outRows });
  return blocks;
} // 获取产品流程图数据
const getFlowChartData = async (projectId: string) => {
  if (isDataLoaded.value) {
    console.log("数据已加载，跳过获取");
    return;
  }
  try {
    // 获取计算结果
    const response = await axios.post(`${baseUrl}/api/carbon/getNodePCF`, { projectId: Number(projectId) });
    if (response.data.code !== 200) {
      throw new Error(response.data.msg || "获取数据失败");
    }
    console.log("从后端获取流程图数据成功:~~", response.data.data);
    const flowCharts = response.data.data;
    processData.value = flowCharts;
    // 确保物料清单已加载，然后构建单元过程表格数据
    if (materialList.value && materialList.value.length > 0) {
      buildUnitRows(flowCharts);
    } else {
      console.log("等待物料清单加载完成...");
      // 如果物料清单还没加载完成，等待一下再构建
      setTimeout(() => {
        buildUnitRows(flowCharts);
      }, 100);
    }

    isDataLoaded.value = true;
    return flowCharts;
  } catch (error) {
    console.error("获取流程图数据失败:", error);
    ElMessage.error("获取流程图数据失败");
    return null;
  }
};

// 从后端获取项目信息
const fetchProjectDetails = async (projectId: string) => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;

    const res = await axios.post(`${baseUrl}/api/carbon/getProjectById?projectId=${projectId}`, {
      userId: userId
    });
    console.log("从后端获取项目信息:", res.data);
    if (res.data?.code === 200) {
      return res.data.data;
    }
    ElMessage.warning(res.data?.msg || "获取项目信息失败");
    return null;
  } catch (error) {
    console.error("获取项目信息失败:", error);
    ElMessage.error("获取项目信息失败");
    return null;
  }
};

// 获取产品信息，碳足迹数据，外购PCF数据
const getProductInfo = async () => {
  const projectId = route.params.projectId?.toString() || "";

  // 直接从后端获取项目信息，更新产品名称
  await fetchProjectDetails(projectId).then(async details => {
    if (details) {
      project.value = details;
      productName.value = details.productName || "未知产品";
      // 获取物料清单
      try {
        const res = await axios.post(baseUrl + "/api/carbon/getMaterialsByProductId?productId=" + details.productId, {
          userId: details.userId
        });
        if (res.data && res.data.code === 200) {
          console.log("获取物料清单成功:", res.data.data);
          materialList.value = res.data.data;
        } else {
          materialList.value = [];
        }
      } catch (e) {
        materialList.value = [];
      }
    } else {
      productName.value = "未知产品";
      materialList.value = [];
    }
  });

  // 获取流程图数据
  await getFlowChartData(projectId);
  isDataLoaded.value = true;
};

/**获取汇总 PCF 数据 */
const fetchTotalPCF = async () => {
  const projectId = route.params.projectId?.toString();
  if (!projectId) return;

  try {
    const response = await axios.post(`${baseUrl}/api/carbon/CalculateTotalPCF`, {
      projectId: Number(projectId)
    });
    console.log("获取总碳足迹数据:", response.data);
    if (response.data.code !== 200) {
      throw new Error(response.data.msg || "获取总碳足迹失败");
    }

    const data = response.data.data;
    processTotal.value = data.processTotal || 0;
    outMaterialTotal.value = data.outMaterialTotal || 0;
    eachProcessPCF.value = Array.isArray(data.eachProcessPCF) ? data.eachProcessPCF : [];
    // 显示总PCF（含外购材料）
    totalCarbonFootprint.value = data.totalPcf || 0;

    // 获取到数据后重新渲染内外比例图
    window.requestAnimationFrame(() => {
      initChart_Process();
      initChart_InandOut();
    });
  } catch (error) {
    console.error("获取总碳足迹失败:", error);
    ElMessage.error("获取总碳足迹失败");
  }
};

// 移除原来的chartOut计算属性，因为现在使用outMaterialData和unitProcessData
/**展示在表格上的内容 */
// const chartOut2 = computed(() => {
//   const result: any[] = [];
//   result.push({
//     rowName: "验证内容",
//     childRow: "计算方法",
//     source: "IPCC法",
//     value: "IPCC法"
//   });
//   for (let i = 0; i < factors.value.length; i++) {
//     const factor = factors.value[i];
//     result.push({
//       rowName: "验证内容",
//       childRow: "计算参数",
//       source: getEmissionSourceLabel(factor.factorType),
//       value: factor.factorValue
//     });
//   }
//   result.push({
//     rowName: "验证时间",
//     childRow: "2025-04-07 15:35:00",
//     source: "2025-04-07 15:35:00",
//     value: "2025-04-07 15:35:00"
//   });

//   // 使用从API获取的区块链信息
//   const previousHash = blockchainInfo.value?.previousHash || "获取中...";
//   const dataHash = blockchainInfo.value?.dataHash || "获取中...";

//   result.push({
//     rowName: "Prehash",
//     childRow: previousHash,
//     source: previousHash,
//     value: previousHash
//   });
//   result.push({
//     rowName: "Data Hash",
//     childRow: dataHash,
//     source: dataHash,
//     value: dataHash
//   });
//   result.push({
//     rowName: "验证状态",
//     childRow: "验证通过",
//     source: "验证通过",
//     value: "验证通过"
//   });
//   return result;
// });

// 移除objectSpanMethod函数，因为外购物料表格不需要合并
// const objectSpanMethod2 = ({ row, rowIndex, columnIndex }: { row: any; rowIndex: number; columnIndex: number }) => {
//   // 检查同一行的第2、3、4列内容是否相同（索引1、2、3）
//   if (columnIndex === 1) {
//     // 获取当前行各列的值
//     const childRowValue = row.childRow;
//     const sourceValue = row.source;
//     const valueValue = row.value;

//     // 检查三列是否都相同
//     if (childRowValue === sourceValue && childRowValue === valueValue) {
//       // 所有内容都相同，第2列横向合并三列
//       const prevRow = chartOut2.value[rowIndex - 1];
//       const verticalMerge =
//         !prevRow || prevRow.childRow !== childRowValue ? calculateVerticalSpan(rowIndex, "childRow") : { rowspan: 0, colspan: 0 };

//       // 如果需要垂直合并，则保持垂直合并的行数，并设置跨列数为3
//       if (verticalMerge.rowspan > 0) {
//         return { rowspan: verticalMerge.rowspan, colspan: 3 };
//       } else {
//         // 如果被垂直合并隐藏，则保持隐藏状态
//         return verticalMerge;
//       }
//     }
//     // 检查第2列和第3列是否相同
//     else if (childRowValue === sourceValue) {
//       // 第2列和第3列内容相同，合并这两列
//       const prevRow = chartOut2.value[rowIndex - 1];
//       const verticalMerge =
//         !prevRow || prevRow.childRow !== childRowValue ? calculateVerticalSpan(rowIndex, "childRow") : { rowspan: 0, colspan: 0 };

//       if (verticalMerge.rowspan > 0) {
//         return { rowspan: verticalMerge.rowspan, colspan: 2 };
//       } else {
//         return verticalMerge;
//       }
//     }
//   }

//   // 新增：检查第3列和第4列是否相同
//   if (columnIndex === 2) {
//     // 检查是否应该被前一列合并
//     if (row.childRow === row.source && row.childRow === row.value) {
//       // 被第一列三列合并隐藏
//       return { rowspan: 0, colspan: 0 };
//     } else if (row.childRow === row.source) {
//       // 被第一列两列合并隐藏
//       return { rowspan: 0, colspan: 0 };
//     }
//     // 检查第3列和第4列是否相同
//     else if (row.source === row.value) {
//       // 第3、4列内容相同，合并这两列
//       return { rowspan: 1, colspan: 2 };
//     }
//   }

//   // 第4列处理：如果被第3列合并或被第1列三列合并，则隐藏
//   if (columnIndex === 3) {
//     if (row.childRow === row.source && row.childRow === row.value) {
//       // 被第一列三列合并隐藏
//       return { rowspan: 0, colspan: 0 };
//     } else if (row.source === row.value) {
//       // 被第三列合并隐藏
//       return { rowspan: 0, colspan: 0 };
//     }
//   }

//   // 只对第1列和第2列(索引0和1)进行垂直合并
//   if (columnIndex <= 1) {
//     const prevRow = chartOut2.value[rowIndex - 1];

//     // 根据列索引选择属性
//     const propName = columnIndex === 0 ? "rowName" : "childRow";

//     // 如果是第一行或者与上一行对应属性值不同
//     if (!prevRow || prevRow[propName] !== row[propName]) {
//       return { rowspan: calculateVerticalSpan(rowIndex, propName).rowspan, colspan: 1 };
//     } else {
//       // 与上一行相同，隐藏单元格
//       return { rowspan: 0, colspan: 0 };
//     }
//   }

//   // 第3列和第4列不进行垂直合并
//   return { rowspan: 1, colspan: 1 };

//   // 计算垂直方向需要合并的行数
//   function calculateVerticalSpan(startRowIndex: number, prop: string) {
//     let count = 1;
//     for (let i = startRowIndex + 1; i < chartOut2.value.length; i++) {
//       if (chartOut2.value[i][prop] !== chartOut2.value[startRowIndex][prop]) break;
//       count++;
//     }
//     return { rowspan: count, colspan: 1 };
//   }
// };
/**初始化工艺比较图 */
const initChart_Process = () => {
  // 确保容器和数据都存在
  if (!echartsRef_Process.value || !eachProcessPCF.value.length) {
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
        data: eachProcessPCF.value.map(item => item.name),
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
        data: eachProcessPCF.value.map(item => item.value),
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
  // 确保容器存在
  if (!echartsRef_InandOut.value) {
    console.warn("容器未就绪");
    return;
  }

  // 确保数据已加载（允许值为0）
  if (processTotal.value === undefined || outMaterialTotal.value === undefined) {
    console.warn("数据未就绪");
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
    { name: "外购材料", value: outMaterialTotal.value || 0 },
    { name: "内部工艺", value: processTotal.value || 0 }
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

/**初始化外购材料比较图 */
const initChart_outMaterial = () => {
  // 确保容器和数据都存在
  if (!echartsRef_outMaterial.value || !PCFs_outMaterial.value) {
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
      data: PCFs_outMaterial.value.map((item: any) => item.materialName),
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
        data: PCFs_outMaterial.value.map((item: any) => item.PCF),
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

const ensureBlockchainInfo = async () => {
  const projectId = route.params.projectId?.toString();
  if (!projectId) {
    console.error("项目ID不存在，无法获取区块链信息");
    return null;
  }
  let savedTxId = "";
  try {
    const response = await axios.get(`${baseUrl}/api/carbon/getTxId?projectId=${projectId}`);
    if (response.data && response.data.code === 200) {
      savedTxId = response.data.data.txId;
      console.log("获取到的txId:", savedTxId);
    } else {
      console.warn("获取txId失败：", response.data?.msg || "未知错误");
    }
  } catch (error) {
    console.error("请求txId出错：", error);
  }
  // 如果有保存的交易ID，尝试查询区块链信息
  if (savedTxId !== "") {
    console.log("找到已保存的交易ID，尝试查询区块链信息");
    const blockchainData = await queryBlockchainInfo(savedTxId);
    if (blockchainData) {
      isLCAResultCreated.value = true; // 标记为已创建
      console.log("成功获取区块链信息");
      return blockchainData;
    }
    console.log("使用已保存的交易ID查询失败，将尝试创建新的LCA项目结果");
  }
  let newTxId = "";
  // 没有保存的交易ID或查询失败，创建新的LCA项目结果
  if (!isLCAResultCreated.value && !isCreateLCARequestInProgress.value) {
    console.log("正在创建新的LCA项目结果...");
    newTxId = await createLCAProjectResult();
  } else {
    console.log("LCA项目结果创建已在进行中，等待完成...");
    // 等待创建完成的简单方式（可选）
    while (isCreateLCARequestInProgress.value) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  if (!newTxId) {
    console.error("创建LCA项目结果后未能获取交易ID");
    return null;
  }

  // 使用新的交易ID查询区块链信息
  console.log("使用新创建的交易ID再次查询区块链信息");
  const blockchainData = await queryBlockchainInfo(newTxId);
  console.log("查询区块链信息结果:", blockchainData);
  if (!blockchainData) {
    console.error("创建LCA项目结果后查询区块链信息失败");
    return null;
  }

  console.log("成功创建并获取区块链信息");
  return blockchainData;
};

/**根据txId查询区块链信息 */
const queryBlockchainInfo = async (txId: string) => {
  if (!txId) {
    console.error("交易ID为空，无法查询区块链信息");
    return null;
  }

  try {
    console.log("正在查询区块链信息，交易ID:", txId);
    const response = await axios.get(baseUrl + `/api/carbon/queryBlockchainDocument?txId=${txId}`);
    console.log("区块链查询结果:", response.data);
    if (response.data.data === null) {
      console.warn("区块链查询结果为空，可能是交易ID无效或数据未上链");
      return null;
    }
    if (response.data && response.data.code === 200) {
      // 更新区块链信息变量
      blockchainInfo.value = response.data.data;
      return response.data.data;
    } else {
      console.warn("区块链查询失败:", response.data?.message || "未知错误");
      return null;
    }
  } catch (error) {
    console.error("查询区块链信息时发生错误:", error);
    return null;
  }
};

// 创建LCA项目结果的接口函数
const createLCAProjectResult = async () => {
  if (!project.value) {
    console.error("项目ID未找到，无法创建LCA项目结果");
    return;
  }
  await fetchTotalPCF();
  // 如果已经创建或正在创建，则直接返回
  if (isLCAResultCreated.value || isCreateLCARequestInProgress.value) {
    console.log("LCA项目结果已创建或正在创建中，跳过重复调用");
    return;
  }
  try {
    isCreateLCARequestInProgress.value = true;
    const result: any[] = [];
    // 获取工艺信息
    processData.value.forEach((item: any) => {
      const materialName =
        item.objectType === "0"
          ? "产品装配"
          : materialList.value.find((m: any) => m.id === Number(item.objectId))?.materialName || "——";
      // 1. 先录入工序信息
      item.nodes.forEach((node: any) => {
        const processName = node.process?.processName || "";
        const createTime = node.process?.createTime || "";

        // 2. 遍历 inputNodes
        if (Array.isArray(node.inputNodes)) {
          node.inputNodes.forEach((input: any) => {
            result.push({
              processName,
              createTime,
              materialName,
              type: "input",
              inputType: input.inputType,
              inputPCF: input.inputPCF
            });
          });
        }

        // 3. 遍历 outputNodes
        if (Array.isArray(node.outputNodes)) {
          node.outputNodes.forEach((output: any) => {
            result.push({
              processName,
              createTime,
              materialName,
              type: "output",
              outputName: output.outputName,
              outputPCF: output.outputPCF
            });
          });
        }
      });
    });
    // 构建请求参数
    const requestData = {
      projectId: String(project.value.id),
      owner: project.value.companyName,
      productName: productName.value,
      projectStart: project.value.projectStart,
      projectEnd: project.value.projectEnd,
      aggregatedPCF: totalCarbonFootprint.value.toString(),
      aggregatedPCFUnit: "kgCO2eq",
      outMaterialData: Array.isArray(PCFs_outMaterial.value)
        ? PCFs_outMaterial.value.map((item: any) => ({
            materialName: item.materialName,
            PCF: item.PCF
          }))
        : [],
      processData: result
    };
    const stringifyData = JSON.stringify(requestData);
    // 调用接口
    const response = await axios.post(baseUrl + "/api/carbon/saveBlockchainDocument", {
      type: "LCA",
      docData: stringifyData,
      Sender: project.value.companyName,
      Recipient: project.value.companyName,
      docID: "",
      inDocs: ""
    });

    if (response.data.code === 200) {
      // 获取返回的 id 并存储到
      isLCAResultCreated.value = true; // 标记已成功创建
      const txId = response.data.data.txId;
      if (txId) {
        try {
          await axios.post(`${baseUrl}/api/carbon/saveTxId?projectId=${project.value.id}`, { TxId: txId });
          console.log(`已保存交易ID: ${txId} 到后端，projectId: ${project.value.id}`);
          return txId; // 返回交易ID
        } catch (e) {
          console.warn("保存txId到后端失败", e);
        }
      } else {
        console.warn("Response data does not contain an ID");
      }
    } else {
      console.error("创建LCA项目结果失败:", response.data.message);
    }
  } catch (error) {
    console.error("调用创建LCA项目结果接口出错:", error);
  } finally {
    isCreateLCARequestInProgress.value = false; // 无论成功失败都标记为已完成
  }
};

// 监听路由参数变化，仅在 projectId 变化时更新数据
watch(
  () => route.params.projectId,
  (newId, oldId) => {
    if (newId && newId !== oldId) {
      isDataLoaded.value = false; // 重置数据加载状态
      getProductInfo();
      fetchTotalPCF();
      // [INDIRECT] 获取新项目的间接数据
      fetchIndirectPCF(String(newId));
      appendIndirectRowIfAny();
    }
  }
);

// 修改现有的 watch，在数据准备好时调用接口
watch(
  () => processData.value,
  newData => {
    if (newData && newData.length > 0) {
      window.requestAnimationFrame(async () => {
        initChart_Process();
        initChart_InandOut();
        initChart_outMaterial();
        // 当图表和数据都准备好后，调用创建LCA项目结果的接口
        const blockchainData = await ensureBlockchainInfo();
        if (blockchainData) {
          blockchainInfo.value = blockchainData;
        }
      });
    }
  },
  { deep: true }
);

watch(
  () => project.value,
  newProject => {
    if (newProject) {
      window.requestAnimationFrame(() => {
        initChart_InandOut();
        initChart_outMaterial();
      });
    }
  },
  { deep: true }
);

// 监视 eachProcessPCF，变化时初始化单元过程柱状图
watch(
  () => eachProcessPCF.value,
  newVal => {
    if (newVal && newVal.length > 0) {
      window.requestAnimationFrame(() => {
        initChart_Process();
      });
    }
  },
  { deep: true }
);

// 监视 processTotal 和 outMaterialTotal，变化时初始化内外比例饼状图
watch([() => processTotal.value, () => outMaterialTotal.value], ([newProcessTotal, newOutMaterialTotal]) => {
  // 只要数据已加载（包括值为0的情况），就初始化图表
  if (newProcessTotal !== undefined && newOutMaterialTotal !== undefined) {
    window.requestAnimationFrame(() => {
      initChart_InandOut();
    });
  }
});

// 监听物料清单变化，重新构建单元过程表格数据
watch(
  () => materialList.value,
  newMaterialList => {
    if (newMaterialList && newMaterialList.length > 0 && processData.value && processData.value.length > 0) {
      console.log("物料清单已加载，重新构建单元过程表格数据");
      buildUnitRows(processData.value);
    }
  },
  { deep: true }
);

watch(
  () => PCFs_outMaterial.value,
  newPCFs => {
    if (newPCFs && Array.isArray(newPCFs) && newPCFs.length > 0) {
      console.log("外购材料PCF数据已加载，重新初始化外购材料图表");
      window.requestAnimationFrame(() => {
        initChart_outMaterial();
      });
    }
  },
  { deep: true }
);

// 组件卸载时清理
onBeforeUnmount(() => {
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
  const parsed = typeof num === "string" ? parseFloat(num) : num;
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
.table-container {
  padding: 20px;
  margin-top: 20px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}

/* 去掉表格的横向滚动条 */
:deep(.el-table__body-wrapper) {
  overflow-x: hidden !important;
}
:deep(.el-table__body) {
  overflow-x: hidden !important;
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
.source-type {
  padding: 8px;
  color: var(--el-text-color-regular);
}
:deep(.el-table__cell) {
  padding: 12px !important;
}

/* 单元过程表格特殊样式覆盖 */
:deep(.unit-table) {
  --el-table-row-height: 44px !important;
  --el-table-padding: 0px;
}
:deep(.unit-table .el-table__cell) {
  padding: 0 !important;
}
:deep(.el-table--striped .el-table__body tr.el-table__row--striped td) {
  background-color: var(--el-color-primary-light-9);
}
.echarts {
  width: 100%;
  height: 400px;
  min-height: 400px;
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

/* ===== Table theme tokens ===== */
:deep(.el-table) {
  --tbl-border: var(--el-border-color-lighter);
  --tbl-head-bg: var(--el-color-primary-light-9);
  --tbl-head-fg: var(--el-color-primary);
  --tbl-row-hover: transparent;
  --el-table-border-color: var(--tbl-border);
  --el-table-header-bg-color: var(--tbl-head-bg);
  --el-table-row-hover-bg-color: var(--tbl-row-hover);
  --el-table-current-row-bg-color: var(--tbl-row-hover);
  --io-col-io: 120px;
  --io-col-name: minmax(140px, 1fr);
  --io-col-consumption: 120px;
  --io-col-unit: 60px;
  --io-col-equip: 140px;
  --io-col-sampling: 350px;
  --io-col-source: 100px;
  --io-col-carbon: 160px;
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

/* ===== 右侧"复合表"：CSS Grid 实现 ===== */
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
    var(--io-col-source)
    var(--io-col-carbon);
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
  min-width: 0;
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
.sampling-cell,
.carbon-cell {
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
.carbon-footprint .amount {
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.carbon-footprint .unit {
  font-size: 12px;
  color: var(--el-text-color-secondary);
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
:deep(.unit-table__row > td) {
  padding-top: 0 !important;
  padding-bottom: 0 !important; /* 避免 padding 把高度又撑大 */
}
:deep(.unit-table th) {
  height: 44px !important;
  line-height: 44px !important;
}

/* 外购物料表格独立样式 - 恢复原来的行高 */
:deep(.table-container:not(:has(.unit-table)) .el-table) {
  --el-table-row-height: auto; /* 恢复原来的行高 */
}
:deep(.table-container:not(:has(.unit-table)) .el-table__row > td) {
  padding-top: 12px !important;
  padding-bottom: 12px !important; /* 恢复原来的padding */
}

/* 3) 全部文本单行省略（不换行、不撑高） */
:deep(.unit-table .cell),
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

/* 添加区块链表格背景 */
.blockchain-table {
  position: relative;
  background-color: transparent;
}
.blockchain-table::before {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 1;
  width: 400px;
  height: 400px;
  pointer-events: none;
  content: "";
  background-image: url("@/assets/icons/区块链图标.png");
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;
  opacity: 0.1;
  transform: translate(-50%, -50%);
}
</style>
