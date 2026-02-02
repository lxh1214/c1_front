<template>
  <el-dialog v-model="dialogVisible" title="碳排放数据传递" :width="'1200px'" class="pcf-dialog">
    <!-- 步骤条 -->
    <div class="steps-container">
      <el-steps class="custom-steps" :active="currentStep" finish-status="success">
        <el-step title="选择类型" :icon="Edit" />
        <el-step title="录入数据" :icon="MessageBox" />
        <el-step title="结果展示" :icon="Check" />
      </el-steps>
    </div>
    <div v-if="currentStep === 0" class="step-content">
      <div class="layer-selection">
        <div class="selection-title">
          <h3>请选择录入方式</h3>
        </div>
        <div class="layer-options">
          <div
            v-for="(layer, index) in layers"
            :key="layer.value"
            class="layer-option"
            :class="{ selected: selectedLayer === layer.value }"
            @click="selectedLayer = layer.value"
          >
            <div class="layer-icon">
              <el-icon :size="24" :color="selectedLayer === layer.value ? '#009688' : '#909399'">
                <component :is="layer.icon" />
              </el-icon>
            </div>
            <div class="layer-info">
              <h4>{{ layer.label }}</h4>
              <p>{{ layer.description }}</p>
            </div>
            <div class="layer-number">{{ index + 1 }}</div>
          </div>
        </div>
      </div>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" :disabled="!selectedLayer" @click="nextStep">下一步</el-button>
      </div>
    </div>

    <div v-else-if="currentStep === 1">
      <div v-if="selectedLayer === '1'">
        <el-form>
          <el-form-item label="输入PCF值" class="input-item">
            <el-input
              v-model="inputValue"
              placeholder="请输入PCF值"
              type="number"
              :controls="false"
              @wheel="(e: Event) => (e.target as HTMLInputElement).blur()"
            >
              <template #suffix>
                <span>kgCO₂eq</span>
                <!-- 这里添加单位 -->
              </template>
            </el-input>
          </el-form-item>
        </el-form>
        <div class="dialog-footer">
          <el-button @click="previewstep">上一步</el-button>
          <el-button type="primary" @click="confirm">确定</el-button>
        </div>
      </div>
      <div v-else-if="selectedLayer !== '4'" class="step-content">
        <el-form>
          <!-- 第一行：左侧和右侧下拉栏 -->
          <el-row :gutter="0">
            <!-- 将gutter从20减小到10 -->
            <el-col :span="6">
              <el-form-item label="碳排源：" class="input-item">
                <div class="static-text-field">
                  <span>天然气</span>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="18">
              <el-form-item label="选择碳排放因子来源" class="input-item">
                <el-select v-model="carbonSourceSubtype_NG" placeholder="请选择碳排放因子来源">
                  <el-option
                    v-for="item in subtypeOptions_NG"
                    :key="item.value"
                    :label="item.label"
                    :value="item.factorValue ?? 0"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="请输入AD值" class="input-item">
            <el-input
              v-model="adValueNG"
              placeholder="请输入AD值"
              type="number"
              :controls="false"
              @wheel="(e: Event) => (e.target as HTMLInputElement).blur()"
            >
              <template #suffix>
                <span>m3</span>
              </template>
            </el-input>
          </el-form-item>
        </el-form>
        <el-divider class="footer-divider"></el-divider>
        <el-form>
          <!-- 第二行：左侧和右侧下拉栏 -->
          <el-row :gutter="0">
            <!-- 将gutter从20减小到10 -->
            <el-col :span="6">
              <el-form-item label="碳排源：" class="input-item">
                <div class="static-text-field">
                  <span>水</span>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="18">
              <el-form-item label="选择碳排放因子来源" class="input-item">
                <el-select v-model="carbonSourceSubtype_Water" placeholder="请选择碳排放因子来源">
                  <el-option
                    v-for="item in subtypeOptions_Water"
                    :key="item.value"
                    :label="item.label"
                    :value="item.factorValue ?? 0"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="请输入AD值" class="input-item">
            <el-input
              v-model="adValueWater"
              placeholder="请输入AD值"
              type="number"
              :controls="false"
              @wheel="(e: Event) => (e.target as HTMLInputElement).blur()"
            >
              <template #suffix>
                <span>L</span>
              </template>
            </el-input>
          </el-form-item>
        </el-form>
        <el-divider class="footer-divider"></el-divider>
        <el-form>
          <!-- 第三行：左侧和右侧下拉栏 -->
          <el-row :gutter="0">
            <!-- 将gutter从20减小到10 -->
            <el-col :span="6">
              <el-form-item label="碳排源：" class="input-item">
                <div class="static-text-field">
                  <span>柴油</span>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="18">
              <el-form-item label="选择碳排放因子来源" class="input-item">
                <el-select v-model="carbonSourceSubtype_Diesel" placeholder="请选择碳排放因子来源">
                  <el-option
                    v-for="item in subtypeOptions_Diesel"
                    :key="item.value"
                    :label="item.label"
                    :value="item.factorValue ?? 0"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="请输入AD值" class="input-item">
            <el-input
              v-model="adValueDiesel"
              placeholder="请输入AD值"
              type="number"
              :controls="false"
              @wheel="(e: Event) => (e.target as HTMLInputElement).blur()"
            >
              <template #suffix>
                <span>L</span>
              </template>
            </el-input>
          </el-form-item>
        </el-form>
        <el-divider class="footer-divider"></el-divider>
        <el-form>
          <!-- 第四行：左侧和右侧下拉栏 -->
          <el-row :gutter="0">
            <!-- 将gutter从20减小到10 -->
            <el-col :span="6">
              <el-form-item label="碳排源：" class="input-item">
                <div class="static-text-field">
                  <span>电能</span>
                </div>
              </el-form-item>
            </el-col>
            <el-col :span="18">
              <el-form-item label="选择碳排放因子来源" class="input-item">
                <el-select v-model="carbonSourceSubtype_Ele" placeholder="请选择碳排放因子来源">
                  <el-option
                    v-for="item in subtypeOptions_Ele"
                    :key="item.value"
                    :label="item.label"
                    :value="item.factorValue ?? 0"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-form-item label="请输入AD值" class="input-item">
            <el-input
              v-model="adValueEle"
              placeholder="请输入AD值"
              type="number"
              :controls="false"
              @wheel="(e: Event) => (e.target as HTMLInputElement).blur()"
            >
              <template #suffix>
                <span>kwh</span>
              </template>
            </el-input>
          </el-form-item>
        </el-form>
        <div class="dialog-footer">
          <el-button @click="previewstep">上一步</el-button>
          <el-button type="primary" @click="confirm">下一步</el-button>
        </div>
      </div>
      <div v-else-if="selectedLayer === '4'" class="step-content">
        <el-alert type="info" :closable="false" style="margin-bottom: 8px" title="已完成的碳足迹核算项目" />
        <el-table ref="tableRef" :data="filteredProjects" height="300" border @selection-change="onSelectProject">
          <el-table-column type="selection" width="50" />
          <el-table-column prop="id" label="项目编号" width="100" />
          <el-table-column prop="productName" label="产品名称" min-width="140" />
          <el-table-column prop="batchNo" label="批次号" min-width="100" />
          <el-table-column prop="projectStart" label="计算起始时间" min-width="120" />
          <el-table-column prop="projectEnd" label="计算结束时间" min-width="120" />
          <el-table-column prop="referenceFlowValue" label="基准流用量" min-width="100">
            <template #default="{ row }">
              {{ row.referenceFlowValue != null && row.referenceFlowValue !== undefined ? row.referenceFlowValue : "-" }}
            </template>
          </el-table-column>
          <el-table-column prop="referenceFlowUnit" label="基准流单位" min-width="100">
            <template #default="{ row }">
              {{
                row.referenceFlowUnit != null && row.referenceFlowUnit !== undefined ? getUnitLabel(row.referenceFlowUnit) : "-"
              }}
            </template>
          </el-table-column>
          <el-table-column prop="totalPCF" label="碳足迹计算结果(kgCO₂eq)" min-width="160">
            <template #default="{ row }">
              {{ row.totalPCF != null ? Number(row.totalPCF).toFixed(2) : "-" }}
            </template>
          </el-table-column>
        </el-table>
        <div class="dialog-footer">
          <el-button @click="previewstep">上一步</el-button>
          <el-button type="primary" :disabled="!selectedProject" @click="gotoResultFromProject">下一步</el-button>
        </div>
      </div>
    </div>
    <div v-else>
      <h3>数据录入结果</h3>
      <!-- 选项4：展示所选已核算项目的基本信息表 -->
      <template v-if="selectedLayer === '4' && selectedProject">
        <el-table
          :data="resultTableData"
          style="width: 100%"
          max-height="290px"
          border
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', height: '50px', fontWeight: 600 }"
          :cell-style="{ height: '45px' }"
        >
          <el-table-column prop="key" label="属性" align="center" />
          <el-table-column prop="value" label="值" align="center" />
        </el-table>
      </template>
      <!-- 其它选项维持原有的属性-值表格 -->
      <template v-else>
        <el-table
          :data="filterTableData"
          style="width: 100%"
          max-height="290px"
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
          :span-method="objectSpanMethod"
        >
          <el-table-column prop="source" label="来源" align="center" />
          <el-table-column prop="key" label="属性" align="center" />
          <el-table-column prop="value" label="值" align="center" />
        </el-table>

        <!-- 数字签名仅在非选项4时显示 -->
        <div v-if="selectedLayer !== '4' && digitalSignature" class="signature-container">
          <div class="signature-label">数字签名：</div>
          <div class="signature-value">{{ digitalSignature }}</div>
        </div>
      </template>
      <div class="dialog-footer">
        <el-button type="primary" @click="exitBox">确定</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { Edit, MessageBox, Box, Check } from "@element-plus/icons-vue";
import { useRouter } from "vue-router";
import axios from "axios";
import { ElMessage } from "element-plus";
import { referenceFlowUnitType } from "@/utils/serviceDict";
const baseUrl = import.meta.env.VITE_BASE_URL;
const router = useRouter();

const dialogVisible = ref(false);
const inputValue = ref("");
const emits = defineEmits(["submit"]);
const currentRow = ref();
const currentStep = ref(0);
const selectedLayer = ref("");
const carbonSourceSubtype_NG = ref("");
const carbonSourceSubtype_Water = ref("");
const carbonSourceSubtype_Diesel = ref("");
const carbonSourceSubtype_Ele = ref("");
const adValueNG = ref("");
const adValueWater = ref("");
const adValueDiesel = ref("");
const adValueEle = ref("");
const emissionFactorList = ref();
const EncryptList = ref();
const layers = [
  {
    label: "PCF (Product Carbon Footprint) - 产品碳足迹",
    icon: Box,
    description: "产品在其整个生命周期中产生的温室气体排放总量(kgCO₂eq)",
    level: 1,
    value: "1"
  },
  {
    label: "AD (Activity Data) - 活动数据",
    level: 2,
    value: "2",
    icon: Box,
    description: "用于计算碳排放的基础数据（电能，水能，天然气，柴油）"
  },
  {
    label: "在本系统计算产品碳足迹",
    level: 3,
    value: "3",
    icon: Box,
    description: "跳转到项目管理创建新项目，使用本系统完整的LCA流程计算产品碳足迹"
  },
  {
    label: "选择已核算的碳足迹项目",
    level: 4,
    value: "4",
    icon: Box,
    description: "从已完成核算的项目中选择并复用PCF结果"
  }
];

const subtypeOptions_NG = computed(() => {
  // 假设factorName: 3代表天然气
  return emissionFactorList.value
    .filter((factor: any) => factor.factorName === 3)
    .map((factor: any) => ({
      value: factor.factorId,
      label: factor.source || "未知来源",
      factorValue: factor.factorValue,
      factorUnit: factor.factorUnit
    }));
});
const subtypeOptions_Water = computed(() => {
  return emissionFactorList.value
    .filter((factor: any) => factor.factorName === 2)
    .map((factor: any) => ({
      value: factor.factorId,
      label: factor.source || "未知来源",
      factorValue: factor.factorValue,
      factorUnit: factor.factorUnit
    }));
});
const subtypeOptions_Diesel = computed(() => {
  return emissionFactorList.value
    .filter((factor: any) => factor.factorName === 4)
    .map((factor: any) => ({
      value: factor.factorId,
      label: factor.source || "未知来源",
      factorValue: factor.factorValue,
      factorUnit: factor.factorUnit
    }));
});
const subtypeOptions_Ele = computed(() => {
  return emissionFactorList.value
    .filter((factor: any) => factor.factorName === 1)
    .map((factor: any) => ({
      value: factor.factorId,
      label: factor.source || "未知来源",
      factorValue: factor.factorValue,
      factorUnit: factor.factorUnit
    }));
});

// 添加到 script 部分的计算属性中
const filterTableData = computed(() => {
  // PCF数据展示
  if (selectedLayer.value === "1") {
    return [{ source: "——", key: "PCF值", value: inputValue.value + " kgCO₂eq" }];
  }
  // AD数据展示
  else {
    const tableData = [];
    // 添加天然气数据
    if (adValueNG.value && carbonSourceSubtype_NG.value) {
      tableData.push(
        { source: "天然气", key: "用量", value: `${adValueNG.value} m³` },
        { source: "天然气", key: "排放因子", value: `${carbonSourceSubtype_NG.value} kgCO₂eq/m³` },
        { source: "天然气", key: "数据承诺", value: EncryptList.value["NGCommitment"] },
        { source: "天然气", key: "数据密文", value: EncryptList.value["NGCipher"] }
      );
    }

    // 添加水资源数据
    if (adValueWater.value && carbonSourceSubtype_Water.value) {
      tableData.push(
        { source: "水资源", key: "用量", value: `${adValueWater.value} L` },
        { source: "水资源", key: "排放因子", value: `${carbonSourceSubtype_Water.value} kgCO₂eq/L` },
        { source: "水资源", key: "数据承诺", value: EncryptList.value["waterCommitment"] },
        { source: "水资源", key: "数据密文", value: EncryptList.value["waterCipher"] }
      );
    }

    // 添加柴油数据
    if (adValueDiesel.value && carbonSourceSubtype_Diesel.value) {
      tableData.push(
        { source: "柴油", key: "用量", value: `${adValueDiesel.value} L` },
        { source: "柴油", key: "排放因子", value: `${carbonSourceSubtype_Diesel.value} kgCO₂eq/L` },
        { source: "柴油", key: "数据承诺", value: EncryptList.value["dieselCommitment"] },
        { source: "柴油", key: "数据密文", value: EncryptList.value["dieselCipher"] }
      );
    }

    // 添加电能数据
    if (adValueEle.value && carbonSourceSubtype_Ele.value) {
      tableData.push(
        { source: "电能", key: "用量", value: `${adValueEle.value} kwh` },
        { source: "电能", key: "排放因子", value: `${carbonSourceSubtype_Ele.value} kgCO₂eq/kwh` },
        { source: "电能", key: "数据承诺", value: EncryptList.value["eleCommitment"] },
        { source: "电能", key: "数据密文", value: EncryptList.value["eleCipher"] }
      );
    }
    return tableData;
  }
});

// 修改单元格合并方法
const objectSpanMethod = ({ row, rowIndex, columnIndex }: { row: any; rowIndex: number; columnIndex: number }) => {
  if (columnIndex != 0) return { rowspan: 1, colspan: 1 };

  const prevRow = filterTableData.value[rowIndex - 1];
  const getSpanCount = (condition: boolean) => {
    if (!condition) return { rowspan: 0, colspan: 0 };
    let count = 0;
    for (let i = rowIndex; i < filterTableData.value.length; i++) {
      const currentRow = filterTableData.value[i];
      if (currentRow.source !== row.source) break;
      count++;
    }
    return { rowspan: count, colspan: 1 };
  };

  return getSpanCount(!prevRow || prevRow.source !== row.source);
};

// 提取数字签名
const digitalSignature = computed(() => {
  // 如果是PCF数据，没有数字签名
  if (selectedLayer.value === "1") {
    return "";
  }
  if (!EncryptList.value || typeof EncryptList.value !== "object" || EncryptList.value["signature"] === undefined) {
    return "加载中...";
  }
  return EncryptList.value["signature"];
});

const filteredProjects = ref<any[]>([]);
const selectedProject = ref<any | null>(null);
const tableRef = ref();
const adjustedPCF = ref<number | null>(null); // 换算后的PCF值
const conversionInfo = ref<{ originalPCF: number; adjustedPCF: number; ratio: number } | null>(null); // 换算信息

// 获取单位标签的辅助函数
const getUnitLabel = (unitValue: number | null | undefined): string => {
  if (unitValue == null) return "-";
  const unit = referenceFlowUnitType.find(u => u.value === unitValue);
  return unit ? unit.label : "-";
};

const onSelectProject = (rows: any[]) => {
  // 实现单选
  if (rows.length > 1) {
    const lastSelected = rows[rows.length - 1];
    tableRef.value?.clearSelection();
    tableRef.value?.toggleRowSelection(lastSelected, true);
    selectedProject.value = lastSelected;
  } else {
    selectedProject.value = rows.length > 0 ? rows[0] : null;
  }
  adjustedPCF.value = null; // 重置换算值
  conversionInfo.value = null;
};

const gotoResultFromProject = async () => {
  if (!selectedProject.value || selectedProject.value.totalPCF == null) return;

  try {
    // 获取申请方的 PCF 请求详情
    const reqDetail = await axios.get(`${baseUrl}/api/carbon/getPCFRequestByProjectId?projectId=${currentRow.value.projectId}`);

    if (reqDetail.data?.code !== 200) {
      ElMessage.error("获取申请详情失败");
      return;
    }

    const { pcfRequest, materialInfo } = reqDetail.data.data || {};
    if (!pcfRequest || !materialInfo) {
      ElMessage.error("申请详情数据不完整");
      return;
    }
    const requestReferenceFlowValue = pcfRequest.referenceFlowValue;
    const requestReferenceFlowUnit = pcfRequest.referenceFlowUnit;
    const materialId = materialInfo.id;
    // 获取供应商提供的单位
    const supplierReferenceFlowValue = selectedProject.value.referenceFlowValue;
    const supplierReferenceFlowUnit = selectedProject.value.referenceFlowUnit;

    // 校验单位信息
    if (requestReferenceFlowUnit == null || supplierReferenceFlowUnit == null) {
      ElMessage.warning("单位信息不完整，无法进行校验。将使用原始PCF值。");
      adjustedPCF.value = Number(selectedProject.value.totalPCF);
      currentStep.value = 2;
      return;
    }
    if (requestReferenceFlowUnit !== supplierReferenceFlowUnit) {
      ElMessage.error("单位不匹配！请选择单位匹配的项目");
      return;
    }
    // 计算换算后的PCF值
    if (requestReferenceFlowValue != null && supplierReferenceFlowValue != null && supplierReferenceFlowValue !== 0) {
      const originalPCF = Number(selectedProject.value.totalPCF);
      const ratio = requestReferenceFlowValue / supplierReferenceFlowValue;
      const adjusted = originalPCF * ratio;
      adjustedPCF.value = adjusted;
      conversionInfo.value = {
        originalPCF,
        adjustedPCF: adjusted,
        ratio
      };
    } else {
      adjustedPCF.value = Number(selectedProject.value.totalPCF);
      ElMessage.warning("用量信息不完整，使用原始PCF值");
    }

    // 保存接收信息
    try {
      const receiveData = {
        projectId: currentRow.value.projectId,
        materialId: materialId,
        accountingBasis: selectedProject.value.accountingBasis || null,
        accountingMethod: selectedProject.value.accountingMethod || null,
        batchNo: selectedProject.value.batchNo || null,
        referenceFlowValue: selectedProject.value.referenceFlowValue || null,
        referenceFlowUnit: selectedProject.value.referenceFlowUnit || null
      };
      const saveResp = await axios.post(`${baseUrl}/api/carbon/createReceiveInfo`, receiveData);
      if (saveResp.data?.code !== 200) {
        console.error("保存接收信息失败:", saveResp.data?.msg);
        ElMessage.warning("保存接收信息失败，但可以继续");
      }
    } catch (error) {
      console.error("保存接收信息错误:", error);
      ElMessage.warning("保存接收信息失败，但可以继续");
    }

    // 提交换算后的PCF值
    const pcfVal = adjustedPCF.value != null ? adjustedPCF.value : Number(selectedProject.value.totalPCF);
    emits("submit", Number(pcfVal.toFixed(2)), currentRow.value);
    currentStep.value = 2;
  } catch (error) {
    console.error("处理失败:", error);
    ElMessage.error("处理失败，请重试");
  }
};

// 结果表格数据
const resultTableData = computed(() => {
  if (selectedLayer.value !== "4" || !selectedProject.value) return [];
  const tableData = [];
  const originalPCF = Number(selectedProject.value.totalPCF);

  tableData.push({ key: "项目编号", value: selectedProject.value.id });
  tableData.push({ key: "产品名称", value: selectedProject.value.productName });
  tableData.push({ key: "批次号", value: selectedProject.value.batchNo });
  tableData.push({ key: "原始PCF值", value: `${originalPCF.toFixed(2)} kgCO₂eq` });

  if (conversionInfo.value) {
    tableData.push({ key: "换算比例", value: conversionInfo.value.ratio.toFixed(4) });
    tableData.push({ key: "换算后PCF值", value: `${conversionInfo.value.adjustedPCF.toFixed(2)} kgCO₂eq` });
  } else {
    tableData.push({ key: "最终PCF值", value: `${originalPCF.toFixed(2)} kgCO₂eq` });
  }

  return tableData;
});

// 在弹窗打开后加载筛选数据
const loadAndFilterProjects = async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;
    const resp = await axios.post(baseUrl + "/api/carbon/getProjectList", { userId });
    const all = resp.data?.data || [];

    // 从接口拿当前申请详情
    const reqDetail = await axios.get(`${baseUrl}/api/carbon/getPCFRequestByProjectId?projectId=${currentRow.value.projectId}`);
    if (reqDetail.data?.code === 200) {
      const materialId = reqDetail.data.data.materialInfo?.id;
      let productId: number | null = null;
      if (materialId != null) {
        const mapResp = await axios.post(`${baseUrl}/api/carbon/getMaterialToProduct`, { materialId });
        if (mapResp.data?.code === 200) productId = mapResp.data.data.productId;
      }
      const filtered = all.filter((p: any) => p.productId == productId && p.totalPCF != null);

      // 为每个项目获取对应的 purposeScope 数据
      const projectsWithPurposeScope = await Promise.all(
        filtered.map(async (project: any) => {
          try {
            const purposeScopeResp = await axios.get(`${baseUrl}/api/carbon/getPurposeScopeDataById?projectId=${project.id}`);
            if (purposeScopeResp.data?.code === 200) {
              const purposeScope = purposeScopeResp.data.data;
              return {
                ...project,
                referenceFlowValue: purposeScope.referenceFlowValue ?? null,
                referenceFlowUnit: purposeScope.referenceFlowUnit ?? null,
                accountingBasis: purposeScope.accountingBasis ?? null,
                accountingMethod: purposeScope.accountingMethod ?? null
              };
            }
          } catch (error) {
            console.error(`获取项目 ${project.id} 的 purposeScope 失败:`, error);
          }
          return {
            ...project,
            referenceFlowValue: null,
            referenceFlowUnit: null,
            accountingBasis: null,
            accountingMethod: null
          };
        })
      );

      filteredProjects.value = projectsWithPurposeScope;
    } else {
      filteredProjects.value = [];
    }
  } catch (e) {
    console.error("加载项目列表失败:", e);
    filteredProjects.value = [];
  }
};

// 钩住现有 openDialog，不覆盖其定义。如果已定义则不重复定义
// 这里用微任务延迟调用，避免和原有 initFormData 冲突
setTimeout(() => {
  if (typeof (openDialog as any) === "function") {
    const originalOpen = openDialog as any;
    (openDialog as any) = (row: any) => {
      originalOpen(row);
      // 弹窗已打开后加载项目列表
      loadAndFilterProjects();
    };
  }
}, 0);

// 打开弹窗的方法
let openDialog = (row: any) => {
  dialogVisible.value = true;
  currentRow.value = row;
  currentStep.value = 0;
  selectedLayer.value = "0";
  selectedProject.value = null;
  adjustedPCF.value = null;
  conversionInfo.value = null;
  initFormData();
  loadAndFilterProjects?.();
};

const initFormData = async () => {
  try {
    const response = await axios.get(baseUrl + "/api/carbon/getAllFactors");
    if (response.data && response.data.code === 200) {
      emissionFactorList.value = response.data.data;
    } else {
      const errorMsg = response.data.msg || "获取请求列表失败";
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("获取请求列表出错:", error);
    ElMessage.error("获取请求列表失败，可能是因为参数错误或网络问题");
  }
};

// 确定按钮逻辑
const confirm = async () => {
  if (selectedLayer.value === "1") {
    if (!inputValue.value || inputValue.value === "") {
      // 如果输入框为空，提示用户
      alert("输入框不能为空！");
    } else {
      emits("submit", Number(inputValue.value), currentRow.value); // 将数据传给父组件
      nextStep(); // Move to the next step
    }
  } else {
    // Check that at least one AD value is provided with its emission factor
    const hasValidInput =
      (adValueNG.value && carbonSourceSubtype_NG.value) ||
      (adValueWater.value && carbonSourceSubtype_Water.value) ||
      (adValueDiesel.value && carbonSourceSubtype_Diesel.value) ||
      (adValueEle.value && carbonSourceSubtype_Ele.value);

    if (!hasValidInput) {
      alert("请至少填写一种能源的AD值和对应的碳排放因子！");
      return;
    }

    // Create an object to store all AD data
    const adData = {
      naturalGas: {
        value: adValueNG.value ? parseFloat(adValueNG.value) : 0,
        factor: carbonSourceSubtype_NG.value ? parseFloat(carbonSourceSubtype_NG.value) : 0,
        unit: "m3",
        emission: 0
      },
      water: {
        value: adValueWater.value ? parseFloat(adValueWater.value) : 0,
        factor: carbonSourceSubtype_Water.value ? parseFloat(carbonSourceSubtype_Water.value) : 0,
        unit: "L",
        emission: 0
      },
      diesel: {
        value: adValueDiesel.value ? parseFloat(adValueDiesel.value) : 0,
        factor: carbonSourceSubtype_Diesel.value ? parseFloat(carbonSourceSubtype_Diesel.value) : 0,
        unit: "L",
        emission: 0
      },
      electricity: {
        value: adValueEle.value ? parseFloat(adValueEle.value) : 0,
        factor: carbonSourceSubtype_Ele.value ? parseFloat(carbonSourceSubtype_Ele.value) : 0,
        unit: "kwh",
        emission: 0
      }
    };

    // Calculate emissions for each source
    let totalEmission = 0;

    (Object.keys(adData) as Array<keyof typeof adData>).forEach(key => {
      const source = adData[key];
      if (source.value && source.factor) {
        source.emission = parseFloat((source.value * source.factor).toFixed(4));
        totalEmission += source.emission;
      }
    });
    await EncryptInformation(adData);

    // Emit the data to parent component
    emits("submit", Number(totalEmission.toFixed(2)), currentRow.value);
    nextStep(); // Move to the next step
  }
};

// 加密信息
const EncryptInformation = async (adData: any) => {
  try {
    const response = await axios.post(
      baseUrl + "/api/carbon/encryptADData?projectId=" + currentRow.value.projectId + "&productId=" + currentRow.value.productId,
      adData
    );
    if (response.data && response.data.code !== 200) {
      console.error("后端错误：", response.data.msg || response.data.message || "未知错误");
    } else {
      EncryptList.value = response.data.data || {};
    }
  } catch (error) {
    console.error("请求异常：", error);
  }
};

// 取消按钮逻辑
const cancel = () => {
  inputValue.value = ""; // 清空输入框
  dialogVisible.value = false;
};

const nextStep = async () => {
  // 如果选择第三种录入方式：在本系统计算产品碳足迹
  if (selectedLayer.value === "3") {
    try {
      // 获取PCF申请的详细信息
      const response = await axios.get(`${baseUrl}/api/carbon/getPCFRequestByProjectId?projectId=${currentRow.value.projectId}`);

      if (response.data?.code === 200) {
        const pcfRequestData = response.data.data.pcfRequest;
        const materialInfo = response.data.data.materialInfo;

        // 查询mppair表获取产品信息
        const mppairResponse = await axios.post(`${baseUrl}/api/carbon/getMaterialToProduct`, {
          materialId: materialInfo.id
        });

        let productId = null;
        if (mppairResponse.data?.code === 200) {
          productId = mppairResponse.data.data.productId;
        }

        // 准备传递给新建项目的数据
        const projectData = {
          productId: productId,
          batchNo: pcfRequestData.batchNo,
          // 目的与范围的数据
          purposeScopeData: {
            systemBoundary: pcfRequestData.systemBoundary,
            functionalUnit: pcfRequestData.functionalUnit,
            accountingBasis: pcfRequestData.accountingBasis,
            accountingMethod: pcfRequestData.accountingMethod,
            dataPrinciple: pcfRequestData.dataPrinciple,
            dataQuality: pcfRequestData.dataMethod,
            referenceFlowValue: pcfRequestData.referenceFlowValue,
            referenceFlowUnit: pcfRequestData.referenceFlowUnit
          }
        };

        // 将数据存储到localStorage供新建项目使用
        localStorage.setItem("newProjectData", JSON.stringify(projectData));
        localStorage.setItem("autoCreateProject", "true");

        // 关闭当前对话框
        dialogVisible.value = false;

        // 跳转到项目管理界面
        router.push("/project/index");

        ElMessage.success("正在跳转到项目管理界面...");
      } else {
        ElMessage.error("获取申请信息失败");
      }
    } catch (error) {
      console.error("处理申请信息失败:", error);
      ElMessage.error("处理申请信息失败");
    }
  } else {
    // 原有的下一步逻辑
    currentStep.value++;
  }
};

const previewstep = () => {
  currentStep.value = 0;
};

const exitBox = () => {
  // Reset form and close dialog
  adValueNG.value = "";
  adValueWater.value = "";
  adValueDiesel.value = "";
  adValueEle.value = "";
  carbonSourceSubtype_NG.value = "";
  carbonSourceSubtype_Water.value = "";
  carbonSourceSubtype_Diesel.value = "";
  carbonSourceSubtype_Ele.value = "";
  inputValue.value = ""; // 清空输入框
  selectedProject.value = null;
  adjustedPCF.value = null;
  conversionInfo.value = null;
  dialogVisible.value = false;
};

// 暴露方法供父组件调用
defineExpose({ openDialog });
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: right;
  margin-top: 20px; /* 添加上方间距 */
}
.input-item {
  margin-top: 20px; /* 使输入框向下移动 */
}
.steps-container {
  display: flex;
  justify-content: center;
  width: 100%;
  padding: 20px 0 5px;
  margin-top: 10px;
}
.custom-steps {
  width: 50%;
}
.custom-steps :deep(.el-step__head.is-process) {
  color: #009688;
  border-color: #009688;
}
.custom-steps :deep(.el-step__head.is-success) {
  color: #009688;
  border-color: #009688;
}
.custom-steps :deep(.el-step__title.is-process) {
  color: #009688;
}
.custom-steps :deep(.el-step__title.is-success) {
  color: #009688;
}
.custom-steps :deep(.el-step__line) {
  background-color: #e6f5f3;
}
.custom-steps :deep(.el-step__line.is-process) {
  background-color: #009688;
}
.custom-steps :deep(.el-step__icon.is-text) {
  background-color: #e6f5f3;
  border-color: #009688;
}
.custom-steps :deep(.el-step__icon.is-text.is-process) {
  background-color: #009688;
}
.custom-steps :deep(.el-step__icon.is-text.is-success) {
  background-color: #009688;
}
.custom-steps :deep(.el-step__icon-inner) {
  font-weight: bold;
}
.custom-steps :deep(.el-step.is-success) .el-step__line {
  background-color: #009688 !important;
}
.layer-selection {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  padding: 5px;
}
.layer-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 600px;
  margin-top: 5px;
}
.layer-option {
  position: relative;
  display: flex;
  align-items: center;
  padding: 8px 12px;
  cursor: pointer;
  background: #ffffff;
  border: 1px solid #e6f5f3;
  border-radius: 8px;
  transition: all 0.3s;
}
.layer-option:hover {
  border-color: #009688;
  box-shadow: 0 2px 12px rgb(0 0 0 / 10%);
  transform: translateY(-2px);
}
.layer-option.selected {
  background: #e6f5f3;
  border-color: #009688;
}
.layer-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin-right: 20px;
  background: #e6f5f3;
  border-radius: 8px;
}
.layer-info {
  flex: 1;
}
.layer-info h4 {
  margin-bottom: 8px;
  font-size: 15px;
  color: #303133;
}
.layer-info p {
  margin: 0;
  font-size: 13px;
  color: #909399;
}
.layer-number {
  margin-left: 20px;
  font-size: 20px;
  font-weight: bold;
  color: #e6f5f3;
}
.layer-option.selected .layer-number {
  color: #009688;
}
.static-text-field {
  position: relative;
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 15px;
  overflow: hidden;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  background-color: #ffffff;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  box-shadow: inset 0 1px 2px rgb(0 0 0 / 3%);
  transition: all 0.3s;
}
.step-content {
  position: relative;
  height: 450px; /* 增加高度 */
  overflow-y: auto; /* 启用垂直滚动 */
}
:deep(.pcf-dialog .el-dialog) {
  min-height: 800px;

  /* 确保对话框垂直居中 */
  margin-top: 5vh !important;
  margin-bottom: 5vh !important;
}
:deep(.pcf-dialog .el-dialog__body) {
  min-height: 500px;
  padding: 20px 20px 10px;
}
</style>
