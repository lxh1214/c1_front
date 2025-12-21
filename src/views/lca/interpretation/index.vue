<template>
  <div class="data-results">
    <!-- 修改存证按钮样式 -->
    <div class="table-container">
      <div class="table-header">
        <span class="table-title">区块链存证</span>
      </div>
      <div class="blockchain-content">
        <span>确定核算结果无误，存证到区块链</span>
        <div class="button-wrapper">
          <el-button type="primary" size="default" @click="handleSaveToBlockchain" :loading="isSaving"> 存证到区块链 </el-button>
        </div>
      </div>
    </div>

    <!-- <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">结果解释与减排建议智能生成</span>
      </div>
      <div class="blockchain-content">
        <span>基于 AI 对碳足迹核算结果进行深度分析，生成完整性、一致性、不确定性分析和减排建议</span>
        <div class="button-wrapper">
          <el-button type="primary" size="default" @click="handleGenerateInterpretation" :loading="isGenerating">
            一键生成
          </el-button>
        </div>
      </div>
    </div> -->

    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">项目基本信息</span>
      </div>
      <el-descriptions :column="1" border class="custom-descriptions">
        <el-descriptions-item label="项目名称">{{ purposeScopeData?.projectName || "未知项目" }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ purposeScopeData?.productName || "未知产品" }}</el-descriptions-item>
        <el-descriptions-item label="项目目的">{{ purposeScopeData?.purpose || "未设定" }}</el-descriptions-item>
        <el-descriptions-item label="系统边界">{{ purposeScopeData?.systemBoundary || "未设定" }}</el-descriptions-item>
        <el-descriptions-item label="功能单位">{{ purposeScopeData?.functionalUnit || "未设定" }}</el-descriptions-item>
        <el-descriptions-item label="核算依据">{{ purposeScopeData?.accountingBasis || "未设定" }}</el-descriptions-item>
        <el-descriptions-item label="核算方法">{{ purposeScopeData?.accountingMethod || "未设定" }}</el-descriptions-item>
        <el-descriptions-item label="数据取舍原则">{{ purposeScopeData?.dataPrinciple || "未设定" }}</el-descriptions-item>
        <el-descriptions-item label="数据质量要求">{{ purposeScopeData?.dataQuality || "未设定" }}</el-descriptions-item>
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
        <span class="table-title">内部外部供应商PCF对比分析</span>
      </div>
      <div ref="echarts2Ref" class="echarts"></div>
    </div>

    <!-- 添加成功提示弹框 -->
    <el-dialog v-model="successDialogVisible" title="存证成功" width="30%" center>
      <div style="padding: 20px; text-align: center">
        <el-icon color="#67C23A" size="60"><Check /></el-icon>
        <p style="margin-top: 15px; font-size: 16px">核算结果已成功存证到区块链！</p>
        <p style="margin-top: 10px; color: #909399">交易哈希: {{ transactionHash }}</p>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="successDialogVisible = false">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 结果解释对话框 -->
    <!-- <el-dialog
      v-model="agentDialogVisible"
      title="结果解释与减排建议"
      width="80%"
      :before-close="handleCloseAgentDialog"
      top="5vh"
    >
      <div class="agent-dialog-content">
        <div v-if="agentSections.integrity" class="agent-section">
          <h3 class="section-title">完整性分析</h3>
          <div class="section-content">{{ agentSections.integrity }}</div>
        </div>
        <div v-if="agentSections.consistency" class="agent-section">
          <h3 class="section-title">一致性分析</h3>
          <div class="section-content">{{ agentSections.consistency }}</div>
        </div>
        <div v-if="agentSections.uncertainty" class="agent-section">
          <h3 class="section-title">不确定性分析</h3>
          <div class="section-content">{{ agentSections.uncertainty }}</div>
        </div>
        <div v-if="agentSections.conclusion" class="agent-section">
          <h3 class="section-title">减排建议</h3>
          <div class="section-content">{{ agentSections.conclusion }}</div>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="agentDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog> -->
  </div>
</template>

<script setup lang="ts" name="useProtable">
import { ref, onMounted, computed, nextTick } from "vue";
import * as echarts from "echarts";
import { useEcharts } from "@/hooks/useEcharts";
import { useRoute } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { Check } from "@element-plus/icons-vue";
import axios from "axios";
// 暂时注释掉未使用的导入
// import { sendMaxKBChatApi, type AgentSections } from "@/api/modules/interpretation";
// import { getPcfReportApi } from "@/api/modules/PCFReport";
// import { formatPurchDataCollection } from "@/utils/PCFReportUtils";

const route = useRoute();
const echarts1Ref = ref<HTMLElement>();
const echarts2Ref = ref<HTMLElement>();
const purposeScopeData = ref();
const PCFs_outMaterial = ref();

// 新增状态
const isSaving = ref(false);
const successDialogVisible = ref(false);
const transactionHash = ref("");
// 暂时注释掉未使用的变量
// const isGenerating = ref(false);
// const agentDialogVisible = ref(false);
// const agentSections = ref<AgentSections>({
//   integrity: "",
//   consistency: "",
//   uncertainty: "",
//   conclusion: ""
// });

// 挂载函数
onMounted(async () => {
  // 初始化项目
  await initFormData();
  await nextTick();
  initChart_outMaterial();
  initChart_inAndOut();
});

const initFormData = async () => {
  const projectId = route.params.projectId as string;
  //数据库
  const response = await axios.get(baseUrl + "/api/carbon/getPurposeScopeDataById?projectId=" + projectId);
  if (response) {
    purposeScopeData.value = response.data.data;
  }
  try {
    //数据库
    const response = await axios.get(baseUrl + "/api/carbon/getOutMaterialPCF?projectId=" + projectId);
    if (response.data && response.data.code === 200) {
      PCFs_outMaterial.value = response.data.data || [];
    } else {
      // 处理后端返回的错误信息
      const errorMsg = response.data.msg || "获取外购材料PCF失败";
      console.error("获取外购材料PCF错误:", errorMsg);
      ElMessage.error(errorMsg);
      PCFs_outMaterial.value = [];
    }
  } catch (error) {
    console.error("获取外购材料PCF出错:", error);
    ElMessage.error("获取外购材料PCF失败，可能是因为参数错误或网络问题");
    PCFs_outMaterial.value = [];
  }
};

const baseUrl = import.meta.env.VITE_BASE_URL;

// 计算PCF最高的材料名称
const highPCFMaterial = computed(() => {
  const list = Array.isArray(PCFs_outMaterial.value) ? PCFs_outMaterial.value : [];
  if (list.length === 0) return { materialName: "未知", PCF: 0 };
  return list.reduce((max: any, current: any) => (current.PCF > max.PCF ? current : max), list[0]);
});

// 提取高PCF的材料名称和数值
const highPCFMaterialName = computed(() => highPCFMaterial.value.materialName);
const highPCFValue = computed(() => highPCFMaterial.value.PCF);

/**初始化图表_外购材料 */
const initChart_outMaterial = () => {
  if (!echarts1Ref.value) return;
  if (!PCFs_outMaterial.value || !Array.isArray(PCFs_outMaterial.value) || PCFs_outMaterial.value.length === 0) {
    return;
  }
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
  useEcharts(myChart, option);
};

/**初始化内部外部供应商PCF对比图 */
const initChart_inAndOut = () => {
  // 确保容器和数据都存在
  if (!echarts2Ref.value || !PCFs_outMaterial.value) {
    console.warn("容器或数据未就绪");
    return;
  }
  if (echarts2Ref.value.clientWidth === 0 || echarts2Ref.value.clientHeight === 0) {
    setTimeout(initChart_inAndOut, 100);
    return;
  }

  const myChart = echarts.init(echarts2Ref.value);

  // 计算内部和外部供应商的PCF总和
  let internalSupplierPCF = 0;
  let externalSupplierPCF = 0;

  if (Array.isArray(PCFs_outMaterial.value)) {
    PCFs_outMaterial.value.forEach((item: any) => {
      if (item.supplierType === "内部供应商") {
        internalSupplierPCF += parseFloat(item.PCF || 0);
      } else if (item.supplierType === "外部供应商") {
        externalSupplierPCF += parseFloat(item.PCF || 0);
      }
    });
  }

  // 数据来源
  const pieData = [
    { name: "内部供应商", value: internalSupplierPCF },
    { name: "外部供应商", value: externalSupplierPCF }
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

// 新增方法：处理存证到区块链
const handleSaveToBlockchain = async () => {
  const projectId = route.params.projectId as string;

  try {
    // 弹出确认框
    await ElMessageBox.confirm("确认将核算结果存证到区块链吗？此操作不可撤销。", "确认存证", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    isSaving.value = true;

    // 调用后端接口存证到区块链
    const response = await axios.post(baseUrl + "/api/carbon/saveToBlockchain", {
      projectId: projectId
    });

    if (response.data && response.data.code === 200) {
      // 存证成功
      transactionHash.value = response.data.data.transactionHash || "交易哈希获取失败";
      successDialogVisible.value = true;
      ElMessage.success("存证成功！");
    } else {
      const errorMsg = response.data.msg || "存证失败";
      ElMessage.error(errorMsg);
    }
  } catch (error: any) {
    if (error === "cancel") {
      // 用户取消操作
      return;
    }
    console.error("存证出错:", error);
    ElMessage.error("存证失败，可能是因为网络问题或区块链服务异常");
  } finally {
    isSaving.value = false;
  }
};

// 处理生成结果解释
// const handleGenerateInterpretation = async () => {
//   const projectId = route.params.projectId as string;

//   try {
//     isGenerating.value = true;
//     const pcfReportResponse = await getPcfReportApi({ projectId });
//     if (!pcfReportResponse.data) {
//       ElMessage.error("获取 PCF 报告数据失败");
//       return;
//     }
//     // 构造请求数据，排除布尔类型字段
//     // eslint-disable-next-line @typescript-eslint/no-unused-vars
//     const { isCradleToGrave, isAtomicProduct, showComponentColumn, ...requestData } = pcfReportResponse.data;
//     // 调用 MaxKB API
//     // 字典转换。
//     const payload = {
//       ...requestData,
//       purchDataCollection: formatPurchDataCollection(requestData.purchDataCollection || [])
//     };

//     const maxkbResponse = await sendMaxKBChatApi(payload);
//     if (maxkbResponse.data) {
//       // 存储返回的分析结果
//       agentSections.value = maxkbResponse.data;
//       // 显示对话框
//       agentDialogVisible.value = true;
//       ElMessage.success("分析结果生成成功！");
//     }
//   } catch (error: any) {
//     console.error("调用MaxKB API出错:", error);
//     ElMessage.error("生成分析结果失败，请稍后重试");
//   } finally {
//     isGenerating.value = false;
//   }
// };

// 关闭结果解释对话框
// const handleCloseAgentDialog = () => {
//   agentDialogVisible.value = false;
// };
</script>

<style scoped>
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

/* 新增样式 */
.blockchain-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.description-text {
  flex: 1;
  margin-right: 20px;
  font-size: 17px;
  color: #606266;
}
.button-wrapper {
  flex-shrink: 0;
}

@media (width <= 768px) {
  .blockchain-content {
    flex-direction: column;
    align-items: flex-start;
  }
  .description-text {
    margin-right: 0;
    margin-bottom: 15px;
  }
}

/* 结果解释对话框样式 */
.agent-dialog-content {
  max-height: 60vh;
  padding: 20px;
  overflow-y: auto;
}
.agent-section {
  padding-bottom: 20px;
  margin-bottom: 30px;
  border-bottom: 1px solid var(--el-border-color-light);
}
.agent-section:last-child {
  padding-bottom: 0;
  margin-bottom: 0;
  border-bottom: none;
}
.section-title {
  padding-bottom: 10px;
  margin: 0 0 15px;
  font-size: 18px;
  font-weight: 600;
  color: #009688;
  border-bottom: 2px solid #e6f5f3;
}
.section-content {
  font-size: 14px;
  line-height: 1.8;
  color: var(--el-text-color-primary);
  word-break: break-word;
  white-space: pre-wrap;
}
</style>
