<template>
  <div class="data-results">
    <!-- 修改存证按钮样式 -->
    <div class="table-container">
      <div class="table-header">
        <span class="table-title">区块链存证</span>
      </div>
      <div class="blockchain-content">
        <template v-if="isLCAResultCreated">
          <span style="display: flex; align-items: center; gap: 8px">
            <el-icon color="#67C23A" size="20"><CircleCheckFilled /></el-icon>
            核算结果已存证到区块链
          </span>
          <div class="button-wrapper">
            <el-button type="success" plain size="default" @click="handleViewBlockchainInfo"> 查看存证信息 </el-button>
          </div>
        </template>
        <template v-else>
          <span>确定核算结果无误，存证到区块链</span>
          <div class="button-wrapper">
            <el-button type="primary" size="default" @click="handleSaveToBlockchain" :loading="isSaving">
              存证到区块链
            </el-button>
          </div>
        </template>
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

    <!-- 单元过程碳排放值 -->
    <div class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">单元过程碳排放值</span>
      </div>
      <div ref="echartsRef_Process" class="echarts" />
    </div>

    <!-- 内外比例碳排放值 -->
    <div v-if="projectRange !== '从大门到大门'" class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">内外碳排放值对比</span>
      </div>
      <div ref="echartsRef_InandOut" class="echarts" />
    </div>
    <!-- 外购材料碳排放值对比 -->
    <div v-if="projectRange !== '从大门到大门'" class="table-container" style="margin-top: 20px">
      <div class="table-header">
        <span class="table-title">外购碳排放值对比</span>
      </div>
      <div ref="echartsRef_outMaterial" class="echarts" />
    </div>

    <!-- <div class="table-container" style="margin-top: 20px">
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
    </div> -->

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

    <!-- 区块链详细信息对话框 -->
    <el-dialog v-model="blockchainDetailVisible" title="区块链存证详情" width="50%" top="5vh" class="custom-dialog-width">
      <div v-if="parsedDocData" class="blockchain-detail-content">
        <el-descriptions title="基本信息" :column="1" border class="custom-descriptions">
          <el-descriptions-item label="交易哈希">{{ currentTxId }}</el-descriptions-item>
          <el-descriptions-item label="数据哈希">{{ currentDocHash }}</el-descriptions-item>
          <el-descriptions-item label="项目名称">{{ parsedDocData.projectName }}</el-descriptions-item>
          <el-descriptions-item label="产品名称">{{ parsedDocData.productName }}</el-descriptions-item>
          <el-descriptions-item label="所属企业">{{ parsedDocData.owner }}</el-descriptions-item>
          <el-descriptions-item label="核算周期">{{ parsedDocData.projectStart }} 至 {{ parsedDocData.projectEnd }}</el-descriptions-item>
          <el-descriptions-item label="系统边界">{{ parsedDocData.systemBoundary }}</el-descriptions-item>
          <el-descriptions-item label="功能单位">{{ parsedDocData.functionalUnit }}</el-descriptions-item>
          <el-descriptions-item label="核算依据">{{ parsedDocData.accountingBasis }}</el-descriptions-item>
          <el-descriptions-item label="核算方法">{{ parsedDocData.accountingMethod }}</el-descriptions-item>
          <el-descriptions-item label="数据取舍原则">{{ parsedDocData.dataPrinciple }}</el-descriptions-item>
          <el-descriptions-item label="数据质量要求">{{ parsedDocData.dataQuality }}</el-descriptions-item>
          <el-descriptions-item label="碳足迹总量">
            <span style="font-weight: bold; color: #009688; font-size: 16px">{{ parsedDocData.aggregatedPCF }}</span>
            {{ parsedDocData.aggregatedPCFUnit }}
          </el-descriptions-item>
        </el-descriptions>

        <div style="margin-top: 20px">
          <h4 style="margin-bottom: 10px; border-left: 4px solid #409EFF; padding-left: 10px;">外购物料数据</h4>
          <el-table :data="parsedDocData.outMaterialData" border style="width: 100%" height="200">
            <el-table-column prop="materialName" label="物料名称" />
             <el-table-column prop="PCF" label="碳足迹 (kgCO2eq)" />
          </el-table>
        </div>

        <div style="margin-top: 20px">
          <h4 style="margin-bottom: 10px; border-left: 4px solid #409EFF; padding-left: 10px;">工序过程数据</h4>
          <el-table :data="parsedDocData.processData" border style="width: 100%" height="250">
            <el-table-column prop="processName" label="工序名称" width="150" />
            <el-table-column label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="row.type === 'input' ? '' : 'success'">{{ row.type === 'input' ? '输入' : '输出' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="materialName" label="关联物料/产品" />
            <el-table-column label="碳排放/足迹">
               <template #default="{ row }">
                 {{ row.inputPCF !== undefined ? row.inputPCF : row.outputPCF }}
               </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180" />
          </el-table>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="blockchainDetailVisible = false">关闭</el-button>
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
import { ref, onMounted, nextTick, watch, onBeforeUnmount } from "vue";
import * as echarts from "echarts";
import { useRoute } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { Check, CircleCheckFilled } from "@element-plus/icons-vue";
import axios from "axios";
import { updateProjectStatusApi } from "@/api/modules/project";
// 未使用的导入
// import { sendMaxKBChatApi, type AgentSections } from "@/api/modules/interpretation";
// import { getPcfReportApi } from "@/api/modules/PCFReport";
// import { formatPurchDataCollection } from "@/utils/PCFReportUtils";

const route = useRoute();
// const echarts1Ref = ref<HTMLElement>();
// const echarts2Ref = ref<HTMLElement>();
const echartsRef_Process = ref<HTMLElement>();
/**用于内外比例饼状图 */
const echartsRef_InandOut = ref<HTMLElement>();
/**用于外购材料比较饼状图 */
const echartsRef_outMaterial = ref<HTMLElement>();
const purposeScopeData = ref();
const eachProcessPCF = ref<{ name: string; value: number }[]>([]);
let myChart_Process: echarts.ECharts | null = null;
let myChart_InandOut: echarts.ECharts | null = null;
let myChart_outMaterial: echarts.ECharts | null = null;

const processTotal = ref<number>(0);
const outMaterialTotal = ref<number>(0);
/**外购材料PCF值 */
const PCFs_outMaterial = ref();
const projectRange = ref("");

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
  await getProductInfo(); // 获取更多项目详情、流程图和物料清单
  await getProposeScope();
  await getOutMaterialPCF();
  await fetchTotalPCF();
  await checkBlockchainStatus(); // 检查区块链状态
  await nextTick();
  initChart_Process();
  initChart_InandOut();
  initChart_outMaterial();
});

const initFormData = async () => {
  const projectId = route.params.projectId as string;
  //数据库
  const response = await axios.get(baseUrl + "/api/carbon/getPurposeScopeDataById?projectId=" + projectId);
  if (response) {
    purposeScopeData.value = response.data.data;
  }
};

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

const getOutMaterialPCF = async () => {
  const projectId = route.params.projectId as string;
  if (!projectId) return;

  try {
    //数据库
    const response = await axios.get(baseUrl + "/api/carbon/getOutMaterialPCF?projectId=" + projectId);
    if (response.data && response.data.code === 200) {
      PCFs_outMaterial.value = response.data.data;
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

const baseUrl = import.meta.env.VITE_BASE_URL;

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

    // 计算总PCF
    const totalPCF = (processTotal.value || 0) + (outMaterialTotal.value || 0);
    // 如果totalPCF不为0，且项目状态还不是已完成，则更新项目状态为已完成（3）
    if (totalPCF !== 0 && totalPCF !== null && totalPCF !== undefined) {
      try {
        // 先获取项目信息，检查当前状态
        const projectInfoResponse = await axios.get(`${baseUrl}/api/carbon/getProjectInfo?projectId=${projectId}`);
        if (projectInfoResponse.data && projectInfoResponse.data.code === 200) {
          const currentStatus = projectInfoResponse.data.data?.status;
          // 只有当状态不是已完成时更新状态
          if (currentStatus !== undefined && currentStatus !== 3) {
            await updateProjectStatusApi({
              projectId: Number(projectId),
              status: 3
            });
          }
        } else {
          // 如果项目不存在，不进行更新
          console.warn("项目不存在，跳过状态更新");
        }
      } catch (error: any) {
        // 如果获取项目信息失败（如404），不进行更新
        if (error.response?.status === 404) {
          console.warn("项目不存在，跳过状态更新");
        } else {
          console.error("更新项目状态失败:", error);
        }
      }
    }

    // 获取到数据后重新渲染图表
    window.requestAnimationFrame(() => {
      initChart_Process();
      initChart_InandOut();
    });
  } catch (error) {
    console.error("获取总碳足迹失败:", error);
    ElMessage.error("获取总碳足迹失败");
  }
};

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

// 计算PCF最高的材料名称
// const highPCFMaterial = computed(() => {
//   const list = Array.isArray(PCFs_outMaterial.value) ? PCFs_outMaterial.value : [];
//   if (list.length === 0) return { materialName: "未知", PCF: 0 };
//   return list.reduce((max: any, current: any) => (current.PCF > max.PCF ? current : max), list[0]);
// });

// 提取高PCF的材料名称和数值
// const highPCFMaterialName = computed(() => highPCFMaterial.value.materialName);
// const highPCFValue = computed(() => highPCFMaterial.value.PCF);

/**初始化图表_外购材料 */
// const initChart_outMaterial = () => {
//   if (!echarts1Ref.value) return;
//   if (!PCFs_outMaterial.value || !Array.isArray(PCFs_outMaterial.value) || PCFs_outMaterial.value.length === 0) {
//     return;
//   }
//   const myChart = echarts.init(echarts1Ref.value);
//   const option = {
//     tooltip: {
//       trigger: "axis",
//       axisPointer: {
//         type: "shadow"
//       }
//     },
//     grid: {
//       left: "3%",
//       right: "10%",
//       bottom: "15%",
//       containLabel: true
//     },
//     xAxis: {
//       type: "category",
//       data: PCFs_outMaterial.value.map((item: any) => item.materialName),
//       axisLabel: {
//         interval: 0,
//         rotate: 45,
//         fontSize: 12
//       }
//     },
//     yAxis: {
//       type: "value",
//       name: "kgCO2eq",
//       nameLocation: "middle",
//       nameGap: 40
//     },
//     series: [
//       {
//         type: "bar",
//         barWidth: "45px",
//         data: PCFs_outMaterial.value.map((item: any) => item.PCF),
//         itemStyle: {
//           color: "#C5D8FF",
//           borderRadius: [12, 12, 0, 0]
//         },
//         emphasis: {
//           itemStyle: {
//             color: "#6B9DFE"
//           }
//         },
//         label: {
//           show: true,
//           position: "top",
//           formatter: "{c} kgCO2eq"
//         }
//       }
//     ]
//   };
//   useEcharts(myChart, option);
// };

/**初始化内部外部供应商PCF对比图 */
// const initChart_inAndOut = () => {
//   // 确保容器和数据都存在
//   if (!echarts2Ref.value || !PCFs_outMaterial.value) {
//     console.warn("容器或数据未就绪");
//     return;
//   }
//   if (echarts2Ref.value.clientWidth === 0 || echarts2Ref.value.clientHeight === 0) {
//     setTimeout(initChart_inAndOut, 100);
//     return;
//   }

//   const myChart = echarts.init(echarts2Ref.value);

//   // 计算内部和外部供应商的PCF总和
//   let internalSupplierPCF = 0;
//   let externalSupplierPCF = 0;

//   if (Array.isArray(PCFs_outMaterial.value)) {
//     PCFs_outMaterial.value.forEach((item: any) => {
//       if (item.supplierType === "内部供应商") {
//         internalSupplierPCF += parseFloat(item.PCF || 0);
//       } else if (item.supplierType === "外部供应商") {
//         externalSupplierPCF += parseFloat(item.PCF || 0);
//       }
//     });
//   }

//   // 数据来源
//   const pieData = [
//     { name: "内部供应商", value: internalSupplierPCF },
//     { name: "外部供应商", value: externalSupplierPCF }
//   ];

//   const option = {
//     tooltip: {
//       trigger: "item",
//       formatter: "{b}: {c} kgCO₂eq ({d}%)"
//     },
//     legend: {
//       orient: "horizontal",
//       bottom: "5%"
//     },
//     series: [
//       {
//         type: "pie",
//         radius: ["40%", "70%"], // 形成环形饼图
//         label: {
//           show: true,
//           position: "outside",
//           formatter: "{b}: {c} kgCO₂eq ({d}%)"
//         },
//         data: pieData,
//         emphasis: {
//           itemStyle: {
//             color: "#6B9DFE"
//           }
//         }
//       }
//     ]
//   };

//   useEcharts(myChart, option);
// };

// 区块链相关状态
const blockchainInfo = ref<any>(null);
const isLCAResultCreated = ref(false);
const isCreateLCARequestInProgress = ref(false);
const processData = ref<any[]>([]);
const materialList = ref<any[]>([]);
const project = ref<any>(null);
const productName = ref<string>("");

// 区块链详情弹窗状态
const blockchainDetailVisible = ref(false);
const parsedDocData = ref<any>(null);
const currentTxId = ref("");
const currentDocHash = ref("");

// 从后端获取项目信息
const fetchProjectDetails = async (projectId: string) => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;

    const res = await axios.post(`${baseUrl}/api/carbon/getProjectById?projectId=${projectId}`, {
      userId: userId
    });
    if (res.data?.code === 200) {
      return res.data.data;
    }
    return null;
  } catch (error) {
    console.error("获取项目信息失败:", error);
    return null;
  }
};

// 获取产品流程图数据
const getFlowChartData = async (projectId: string) => {
  try {
    const response = await axios.post(`${baseUrl}/api/carbon/getNodePCF`, { projectId: Number(projectId) });
    if (response.data.code === 200) {
      processData.value = response.data.data || [];
    }
  } catch (error) {
    console.error("获取流程图数据失败:", error);
  }
};

// 获取产品信息和物料清单
const getProductInfo = async () => {
  const projectId = route.params.projectId?.toString() || "";
  if (!projectId) return;

  const details = await fetchProjectDetails(projectId);
  if (details) {
    project.value = details;
    productName.value = details.productName || "未知产品";
    // 获取物料清单
    try {
      const res = await axios.post(baseUrl + "/api/carbon/getMaterialsByProductId?productId=" + details.productId, {
        userId: details.userId
      });
      if (res.data && res.data.code === 200) {
        materialList.value = res.data.data;
      } else {
        materialList.value = [];
      }
    } catch (e) {
      materialList.value = [];
    }
  }

  // 获取流程图数据
  await getFlowChartData(projectId);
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
    } 
  } catch (error) {
    console.error("请求txId出错：", error);
  }

  if (savedTxId !== "") {
    const blockchainData = await queryBlockchainInfo(savedTxId);
    if (blockchainData) {
      isLCAResultCreated.value = true;
      blockchainInfo.value = blockchainData; // 确保更新状态
      return blockchainData;
    }
  }

  let newTxId = "";
  if (!isLCAResultCreated.value && !isCreateLCARequestInProgress.value) {
    newTxId = await createLCAProjectResult();
  } else {
    while (isCreateLCARequestInProgress.value) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  if (!newTxId) return null;

  const blockchainData = await queryBlockchainInfo(newTxId);
  if (blockchainData) {
     blockchainInfo.value = blockchainData;
     return blockchainData;
  }
  return null;
};

/**根据txId查询区块链信息 */
const queryBlockchainInfo = async (txId: string) => {
  if (!txId) return null;
  try {
    const response = await axios.get(baseUrl + `/api/carbon/queryBlockchainDocument?txId=${txId}`);
    if (response.data && response.data.code === 200) {
      blockchainInfo.value = response.data.data;
      return response.data.data;
    }
    return null;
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
  // 确保PCF已汇总
  // await fetchTotalPCF(); // 在handleSaveToBlockchain里通常已经获取了

  if (isLCAResultCreated.value || isCreateLCARequestInProgress.value) return;

  try {
    isCreateLCARequestInProgress.value = true;
    const result: any[] = [];
    
    // 获取工艺信息
    processData.value.forEach((item: any) => {
      const materialName =
        item.objectType === "0"
          ? "产品装配"
          : materialList.value.find((m: any) => m.id === Number(item.objectId))?.materialName || "——";
      console.log("处理工序数据:", item.nodes);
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
      aggregatedPCF: String((processTotal.value || 0) + (outMaterialTotal.value || 0)),
      aggregatedPCFUnit: "kgCO2eq",
      projectName: purposeScopeData.value?.projectName || "",
      systemBoundary: purposeScopeData.value?.systemBoundary || "",
      functionalUnit: purposeScopeData.value?.functionalUnit || "",
      accountingBasis: purposeScopeData.value?.accountingBasis || "",
      accountingMethod: purposeScopeData.value?.accountingMethod || "",
      dataPrinciple: purposeScopeData.value?.dataPrinciple || "",
      dataQuality: purposeScopeData.value?.dataQuality || "",
      outMaterialData: Array.isArray(PCFs_outMaterial.value)
        ? PCFs_outMaterial.value.map((item: any) => ({
            materialName: item.materialName,
            PCF: item.PCF
          }))
        : [],
      processData: result
    };
    
    const stringifyData = JSON.stringify(requestData);
    
    const response = await axios.post(baseUrl + "/api/carbon/saveBlockchainDocument", {
      type: "LCA",
      docData: stringifyData,
      Sender: project.value.companyName,
      Recipient: project.value.companyName,
      docID: "", // 由后端生成或留空
      inDocs: ""
    });

    if (response.data.code === 200) {
      isLCAResultCreated.value = true;
      const txId = response.data.data.txId;
      if (txId) {
        try {
          await axios.post(`${baseUrl}/api/carbon/saveTxId?projectId=${project.value.id}`, { TxId: txId });
          return txId;
        } catch (e) {
          console.warn("保存txId到后端失败", e);
        }
      }
    } else {
      console.error("创建LCA项目结果失败:", response.data.message);
    }
  } catch (error) {
    console.error("调用创建LCA项目结果接口出错:", error);
  } finally {
    isCreateLCARequestInProgress.value = false;
  }
};

// 页面加载时检查区块链状态（仅查询，不创建）
const checkBlockchainStatus = async () => {
  const projectId = route.params.projectId?.toString();
  if (!projectId) return;

  try {
    const response = await axios.get(`${baseUrl}/api/carbon/getTxId?projectId=${projectId}`);
    if (response.data?.code === 200 && response.data.data?.txId) {
      const txId = response.data.data.txId;
      // 这里的 queryBlockchainInfo 复用已有的函数
      const info = await queryBlockchainInfo(txId);
      if (info) {
        isLCAResultCreated.value = true;
        blockchainInfo.value = info;
        transactionHash.value = info.dataHash || info.txId || txId;
      }
    }
  } catch (error) {
    console.error("检查区块链状态失败:", error);
  }
};

// 查看区块链存证信息
const handleViewBlockchainInfo = () => {
   if (blockchainInfo.value) {
    // 兼容数组或对象（根据实际接口返回）
    const info = Array.isArray(blockchainInfo.value) ? blockchainInfo.value[0] : blockchainInfo.value;
    
    if (info) {
        currentTxId.value = info.txId || "";
        currentDocHash.value = info.docHash || "";
        
        if (info.docData) {
            try {
                // 如果是字符串则解析，如果是对象则直接使用
                parsedDocData.value = typeof info.docData === 'string' ? JSON.parse(info.docData) : info.docData;
                blockchainDetailVisible.value = true;
            } catch (e) {
                console.error("解析存证数据失败", e);
                ElMessage.error("解析存证数据失败");
            }
        } else {
             ElMessage.warning("存证数据内容为空");
        }
    } else {
       ElMessage.warning("未获取到有效的存证信息");
    }
  } else {
     ElMessage.warning("暂无详细存证信息，请刷新重试");
  }
};

// 新增方法：处理存证到区块链
const handleSaveToBlockchain = async () => {
  try {
    // 弹出确认框
    await ElMessageBox.confirm("确认将核算结果存证到区块链吗？此操作不可撤销。", "确认存证", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    isSaving.value = true;
    
    // 使用 ensureBlockchainInfo 来处理存证或获取存证
    const blockchainData = await ensureBlockchainInfo();
    console.log("区块链存证信息:", blockchainInfo.value);
    if (blockchainData) {
       if (blockchainInfo.value) {
            // 优先显示 dataHash，或者如果有 txId 也可以
            transactionHash.value = blockchainInfo.value[0].docHash || "查询成功";
       }
       successDialogVisible.value = true;
       ElMessage.success("存证信息确认成功！");
    } else {
       ElMessage.error("未能获取或创建区块链存证信息");
    }

  } catch (error: any) {
    if (error === "cancel") {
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

/* 控制弹窗内容区域最大高度，超过展示滚动条 */
.blockchain-detail-content {
  max-height: 65vh;
  overflow-y: auto;
  padding-right: 10px; /* 防止滚动条遮挡内容 */
}

/* 解决基本信息长文本溢出问题 */
:deep(.custom-descriptions .el-descriptions__content) {
  word-break: break-all;
  white-space: normal;
}

/* 适配不同屏幕尺寸 */
@media screen and (width <= 1400px) {
  .custom-dialog-width {
    --el-dialog-width: 60% !important;
  }
}

@media screen and (width <= 992px) {
  .custom-dialog-width {
    --el-dialog-width: 80% !important;
  }
}
</style>
