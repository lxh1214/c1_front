<template>
  <div class="app-container" style="display: flex; flex-direction: column">
    <!-- Header 区域 -->
    <StepNavigation :steps="steps" :current-step-index="currentStepIndex" @previous="goToPreviousStep" @next="goToNextStep" />
    <OutProcess_Information ref="OutProcessWindowRef" />
    <!-- 表格部分 -->
    <div class="table-container">
      <div class="table-header">
        <span class="table-title">外协工艺状态</span>
      </div>
      <el-table :data="multiProcessList" style="width: 100%" border>
        <el-table-column prop="multiProcessId" label="外协工艺id" fixed="left">
          <template #default="{ row }">
            <div class="process-cell">
              <span>{{ row.multiProcessId || "——" }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="multiProcessName" label="外协工艺名称" fixed="left">
          <template #default="{ row }">
            <div class="process-cell">
              <span>{{ row.multiProcessName || "——" }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="数据请求状态">
          <template #default="{ row }">
            <div class="process-cell">
              <span>{{ statusDict[row.status] || "——" }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template #default="{ row }">
            <div class="process-cell">
              <el-button type="primary" size="small" @click="handleMemoClick(row)">{{
                operationDict[row.status] || "——"
              }}</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script lang="tsx" setup name="useProtable">
import { ref, onMounted, watch, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import axios from "axios";
import { ElMessage, ElMessageBox } from "element-plus";
import { useTabsStore } from "@/stores/modules/tabs";
import OutProcess_Information from "@/views/common/lca/components/outProcess_Information.vue";
import StepNavigation from "@/components/StepNavigation/index.vue";
import { calculateSteps, fetchNavigationConfig, getStepNavigation, ALL_STEPS } from "@/utils/stepNavigation";
const tabStore = useTabsStore();

// 导航配置
const navigationConfig = ref({
  projectRange: "",
  hasMultiProcess: false,
  hasAllocation: false,
  hasFirstLevelOutMaterials: false
});

// 动态计算显示的步骤
const steps = computed(() => {
  return calculateSteps(navigationConfig.value);
});

// 动态计算当前步骤索引
const currentStepIndex = computed(() => {
  return steps.value.indexOf(ALL_STEPS.MULTI_PROCESS_COLLECTION);
});

// 计算导航信息
const navigation = computed(() => {
  return getStepNavigation(ALL_STEPS.MULTI_PROCESS_COLLECTION, navigationConfig.value, currentProjectId, lcaPathPrefix.value);
});
const router = useRouter();
const route = useRoute();
const baseUrl = import.meta.env.VITE_BASE_URL;
/**当前指定的project编号 */
const currentProjectId = route.params.projectId as string;
const OutProcessWindowRef = ref<InstanceType<typeof OutProcess_Information> | null>(null);

// 根据路径判断是main还是sub，返回对应的路径前缀
const lcaPathPrefix = computed(() => {
  if (route.path.includes("/mainCompany/")) {
    return "/mainCompany/lca";
  } else {
    return "/lca";
  }
});

const statusDict: Record<number, string> = {
  0: "⏳ 未申请",
  1: "🔎 正在审核",
  2: "✅ 审核通过",
  3: "❌ 审核失败"
};

const operationDict: Record<number, string> = {
  0: "申请PCF",
  1: "取消申请",
  2: "查看PCF结果",
  3: "重新申请PCF"
};

// 加载导航配置
const loadNavigationConfig = async () => {
  const config = await fetchNavigationConfig(currentProjectId);
  navigationConfig.value = config;
};

onMounted(async () => {
  await loadNavigationConfig(); // 加载导航配置
  await fetchMultiProcessList();
});

const fetchMultiProcessList = async () => {
  try {
    const res = await axios.get(`${baseUrl}/api/carbon/getProjectMultiProcessDetails?projectId=${currentProjectId}`);

    if (!res.data || res.data.code !== 200) {
      ElMessage.warning("获取外协工艺信息失败");
      multiProcessList.value = [];
      return;
    }

    const allMultiProcesses = res.data.data || [];

    if (allMultiProcesses.length === 0) {
      multiProcessList.value = [];
      return;
    }

    //查询所有外协工艺的PCF申请状态
    const statusPromises = allMultiProcesses.map(async process => {
      try {
        const statusRes = await axios.get(
          `${baseUrl}/api/carbon/getOutPCFDataByProjectAndProcess?projectId=${currentProjectId}&processId=${process.multiProcessId}`
        );

        let status = 0; // 默认未申请
        if (statusRes.data && statusRes.data.code === 200 && statusRes.data.data) {
          status = statusRes.data.data.status ?? 0;
        }

        return {
          multiProcessId: process.multiProcessId,
          multiProcessName: process.multiProcessName,
          status: status
        };
      } catch (error) {
        // 如果查询失败，默认为未申请状态
        return {
          multiProcessId: process.multiProcessId,
          multiProcessName: process.multiProcessName,
          status: 0
        };
      }
    });

    const processListWithStatus = await Promise.all(statusPromises);

    multiProcessList.value = processListWithStatus;
    console.log("multiProcessList:", multiProcessList.value);
  } catch (error) {
    console.error("Error:", error);
    ElMessage.warning("获取外协工艺信息失败");
    multiProcessList.value = [];
  }
};

// 工艺列表
interface MultiProcessItem {
  multiProcessId: string;
  multiProcessName: string;
  status: number;
}
const multiProcessList = ref<MultiProcessItem[]>([]);

// 监听路由变化
watch(
  () => route.path,
  async () => {
    await fetchMultiProcessList();
  }
);

const goToPreviousStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  if (navigation.value.previousPath) {
    router.push(navigation.value.previousPath);
  }
};

/**下一步跳转 */
const goToNextStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  // 如果是main厂，跳转到dataResults界面
  if (route.path.includes("/mainCompany/")) {
    router.push(`${lcaPathPrefix.value}/impact/dataResults/${currentProjectId}`);
  } else if (navigation.value.nextPath) {
    router.push(navigation.value.nextPath);
  }
};

async function handleMemoClick(row: any) {
  // 处理备注点击事件
  console.log("处理备注点击:", row);
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;
    const response = await axios.get(
      baseUrl + "/api/carbon/getOutPCFDataByProjectAndProcess?projectId=" + currentProjectId + "&processId=" + row.multiProcessId
    );
    if (response.data && response.data.code === 200) {
      let PCF = response.data.data;
      if (PCF.status === 2) openOutProcessWindow(PCF, row.multiProcessName);
      else if (PCF.status === 0 || PCF.status === 3) {
        const response = await axios.post(
          baseUrl + "/api/carbon/createMultiPCFrequest?projectId=" + currentProjectId + "&processId=" + row.multiProcessId,
          {
            userId: userId
          }
        );
        if (response.data && response.data.code === 200) {
          // 获取MPpair信息
          multiProcessList.value.find(node => node.multiProcessId === row.multiProcessId)!.status = 1;
          ElMessage({
            type: "success",
            message: "申请成功!"
          });
        } else {
          const errorMsg = response.data.msg || "申请失败";
          console.error("申请材料信息错误:", errorMsg);
          ElMessage.error(errorMsg);
        }
      } else if (PCF.status === 1) {
        ElMessageBox.confirm("是否撤销申请?", "温馨提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
          draggable: true
        }).then(async () => {
          // 撤销申请
          const response = await axios.post(
            baseUrl + "/api/carbon/revokeMultiPCFrequest?projectId=" + currentProjectId + "&processId=" + row.multiProcessId,
            {
              userId: userId
            }
          );
          if (response.data && response.data.code === 200) {
            // 修改工艺状态
            multiProcessList.value.find(node => node.multiProcessId === row.multiProcessId)!.status = 0;
            ElMessage({
              type: "success",
              message: "撤销成功!"
            });
          } else {
            const errorMsg = response.data.msg || "撤销申请失败";
            console.error("撤销申请错误:", errorMsg);
            ElMessage.error(errorMsg);
          }
        });
      }
    } else {
      // 处理后端返回的错误信息
      const errorMsg = response.data.msg || "获取工艺信息失败";
      console.error("获取工艺信息错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("获取工艺信息出错:", error);
    ElMessage.error("获取工艺信息失败，可能是因为参数错误或网络问题");
  }
}

const openOutProcessWindow = (PCF: any, multiProcessName: string) => {
  if (OutProcessWindowRef.value) {
    OutProcessWindowRef.value.openDialog(PCF, multiProcessName);
  }
};
</script>
<style>
.app-container {
  display: flex;
  flex-direction: column;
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
.action-cell {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
}
</style>
