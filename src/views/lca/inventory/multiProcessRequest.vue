<template>
  <div class="app-container" style="display: flex; flex-direction: column; height: calc(80vh)">
    <!-- Header 区域 -->
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="(step, index) in steps" :key="index" :class="['step-box', { active: index === currentStepIndex }]">
          {{ step }}
        </div>
      </div>
      <button class="nav-button" @click="goToNextStep">下一步</button>
    </div>
    <OutProcess_Information ref="OutProcessWindowRef" />
    <!-- 表格部分 -->
    <div class="table-container">
      <div class="table-header">
        <span class="table-title">委托工艺状态</span>
      </div>
      <el-table :data="multiProcessList" style="width: 100%" border>
        <el-table-column prop="multiProcessId" label="委托工艺id" fixed="left">
          <template #default="{ row }">
            <div class="process-cell">
              <span>{{ row.multiProcessId || "——" }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="multiProcessName" label="委托工艺名称" fixed="left">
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
import { ref, onMounted, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import axios from "axios";
import { ElMessage, ElMessageBox } from "element-plus";
import { useTabsStore } from "@/stores/modules/tabs";
import OutProcess_Information from "./components/outProcess_Information.vue";
const tabStore = useTabsStore();
const steps = ref(["产品碳排放源分析", "外购零部件碳排放值收集", "委托工艺碳排放值收集", "产品生产装配碳排放值收集"]);
const router = useRouter();
const route = useRoute();
const baseUrl = import.meta.env.VITE_BASE_URL;
/**当前指定的project编号 */
const currentProjectId = route.params.projectId as string;
const OutProcessWindowRef = ref<InstanceType<typeof OutProcess_Information> | null>(null);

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

onMounted(async () => {
  await fetchMultiProcessList();
});

const fetchMultiProcessList = async () => {
  try {
    const res = await axios.get(baseUrl + `/api/carbon/getMultiProcessPCF?projectId=${currentProjectId}`);
    const msg = res.data.msg;
    if (msg === "该项目无委托工艺") {
      ElMessage.warning("该项目无委托工艺");
    }
    multiProcessList.value = res.data.data;
    console.log("multiProcessList:", multiProcessList.value);
  } catch (error) {
    console.error("Error:", error);
    ElMessage.warning("获取委托工艺信息失败");
    return;
  }
};

// 工艺列表
interface MultiProcessItem {
  multiProcessId: string;
  multiProcessName: string;
  status: number;
}
const multiProcessList = ref<MultiProcessItem[]>([]);

// 当前步骤索引
const currentStepIndex = ref(2);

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
  router.push(`/lca/inventory/structureTree/${currentProjectId}`);
};
/**下一步跳转 */
const goToNextStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/inventory/materialIndex/${currentProjectId}`);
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
  background-color: #e6f5f3 !important;
  border-color: #009688;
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
.action-cell {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
}
</style>
