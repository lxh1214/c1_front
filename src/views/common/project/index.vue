<template>
  <div class="table-box">
    <ProTable ref="proTable" title="项目列表" :columns="columns" :data="fetchedProjectList" :pagination="false">
      <!-- 表格 header 按钮 -->
      <template #tableHeader="scope">
        <el-button type="primary" :icon="CirclePlus" @click="openDrawerStatic('新增')">新增项目</el-button>
        <el-button
          type="primary"
          :icon="DataAnalysis"
          plain
          @click="compareProjects(scope.selectedListIds)"
          :disabled="scope.selectedListIds.length < 2"
        >
          项目对比分析
        </el-button>
      </template>
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <!-- 根据项目状态显示不同按钮 -->
        <!-- <template v-if="scope.row.status === 3">
          <el-button type="primary" link :icon="EditPen" @click="recalculateProject(scope.row)">重新核算</el-button>
        </template>
        <template v-else>
          <el-button type="primary" link :icon="EditPen" @click="openAnalysis(scope.row)">
            {{ scope.row.status === 1 ? "开始核算" : "继续核算" }}
          </el-button>
        </template> -->
        <el-button type="primary" link :icon="EditPen" @click="openAnalysis(scope.row)">开始核算</el-button>
        <!-- 已完成的项目显示结果展示按钮 -->
        <el-button v-if="scope.row.status === 3" type="primary" link :icon="EditPen" @click="openResult(scope.row)"
        >结果展示</el-button
        >
        <!-- <el-button type="primary" link :icon="EditPen" @click="openBlockchain(scope.row)">区块链信息</el-button> -->
        <!-- <el-button type="primary" link :icon="DataAnalysis" @click="openDynamicAnalysis(scope.row)">动态性分析</el-button> -->
        <el-button type="primary" link :icon="Document" @click="generatePcfReport(scope.row)">碳足迹报告生成</el-button>
        <el-button type="primary" link :icon="Delete" @click="deleteAccount(scope.row)">删除</el-button>
      </template>
    </ProTable>
    <ProjectDrawer ref="drawerRef" @submit="handleSubmit" />
    <ImportExcel ref="dialogRef" />

    <!-- 选择工序 Dialog -->
    <el-dialog
      v-model="processDialogVisible"
      class="uniform-dialog"
      :width="dialogSize.width"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      destroy-on-close
    >
      <template #header>选择工序</template>
      <div class="dialog-body" :style="{ height: dialogSize.bodyHeight }">
        <el-input
          v-model="searchProcess"
          size="small"
          placeholder="请输入工序名称"
          clearable
          :prefix-icon="Search"
          style="margin-bottom: 20px"
        />
        <el-table
          :data="filteredProcessList"
          style="width: 100%"
          height="100%"
          border
          :header-cell-style="{
            background: '#f5f7fa',
            color: '#606266',
            height: '45px',
            fontWeight: 600
          }"
          :cell-style="{
            height: '45px'
          }"
          @row-click="handleProcessRowClick"
        >
          <el-table-column width="55">
            <template #default="scope">
              <el-radio v-model="selectedProcessId" :label="scope.row.dbProcessId">
                <span></span>
              </el-radio>
            </template>
          </el-table-column>
          <el-table-column prop="processId" label="工序编号" min-width="120" />
          <el-table-column prop="processName" label="工序名称" min-width="240" />
        </el-table>
      </div>
      <template #footer>
        <div style="text-align: center">
          <el-button @click="processDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleProcessNext" :disabled="!selectedProcessId">下一步</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 选择获取方式 Dialog -->
    <el-dialog
      v-model="acquisitionMethodDialogVisible"
      class="uniform-dialog highlight-green"
      :width="dialogSize.width"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      append-to-body
    >
      <template #header>选择获取方式</template>
      <div class="dialog-body" :style="{ height: dialogSize.bodyHeight }">
        <div class="allocation-level-options">
          <div
            v-for="method in acquisitionMethods"
            :key="method.value"
            :class="['allocation-level-option', { selected: selectedAcquisitionMethod === method.value }]"
            @click="handleAcquisitionMethodSelect(method.value)"
          >
            <div class="level-icon">
              <el-icon :size="24">
                <component :is="method.icon" />
              </el-icon>
            </div>
            <div class="level-info">
              <h4>{{ method.label }}</h4>
              <p>{{ method.description }}</p>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div style="text-align: center">
          <el-button @click="handleAcquisitionMethodBack">上一步</el-button>
          <el-button type="primary" @click="handleAcquisitionMethodNext" :disabled="!selectedAcquisitionMethod">
            下一步
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 选择起始层次 Dialog -->
    <el-dialog
      v-model="allocationLevelDialogVisible"
      class="uniform-dialog highlight-green"
      :width="dialogSize.width"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      append-to-body
    >
      <template #header>选择起始层次</template>
      <div class="dialog-body" :style="{ height: dialogSize.bodyHeight }">
        <div class="allocation-level-options">
          <div
            v-for="level in allocationLevels"
            :key="level.value"
            :class="['allocation-level-option', { selected: selectedAllocationLevel === level.value }]"
            @click="handleAllocationLevelSelect(level.value)"
          >
            <div class="level-icon">
              <el-icon :size="24">
                <component :is="level.icon" />
              </el-icon>
            </div>
            <div class="level-info">
              <h4>{{ level.label }}</h4>
              <p>{{ level.description }}</p>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <div style="text-align: center">
          <el-button @click="handleAllocationLevelBack">上一步</el-button>
          <el-button type="primary" @click="handleAllocationLevelNext" :disabled="!selectedAllocationLevel"> 下一步 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="tsx" name="useProTable">
import { onMounted, ref, computed, reactive } from "vue";
import { Project } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { CirclePlus, Delete, EditPen, Search, Document, Connection, Platform, Edit } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import ProjectDrawer from "@/views/proTable/components/projectDrawer.vue";
import { getProjectsListApi, deleteProjectApi, /*recalculateProjectApi */ } from "@/api/modules/project";
import { updateUserActiveProjectIdApi } from "@/api/modules/user";
import { useRouter } from "vue-router";
// import axios from "axios";
import { getPcfReportApi } from "@/api/modules/PCFReport";
import { exportPcfWord, type PcfReportImages, generateProcessFlowChart } from "@/utils/PCFReportUtils";
import { projectStatus } from "@/utils/serviceDict";

const router = useRouter();
/**实际使用的项目列表 */
const fetchedProjectList = ref<Partial<Project.ResProject>[]>([]);
/**当前用户 */
const userName = ref("");
/**当前表格实例 */
const proTable = ref<ProTableInstance>();
/**选择工序 Dialog 相关 */
const processDialogVisible = ref(false);
const processList = ref<any[]>([]);
const selectedProcessId = ref("");
const searchProcess = ref("");
const currentProjectForProcess = ref<Partial<Project.ResProject> | null>(null);

// 过滤工序列表
const filteredProcessList = computed(() => {
  if (!searchProcess.value) {
    return processList.value;
  }
  return processList.value.filter(
    process =>
      process.processId.toLowerCase().includes(searchProcess.value.toLowerCase()) ||
      process.processName.toLowerCase().includes(searchProcess.value.toLowerCase())
  );
});

/**选择获取方式 Dialog 相关 */
const acquisitionMethodDialogVisible = ref(false);
const selectedAcquisitionMethod = ref("");

// 获取方式选项
const acquisitionMethods = computed(() => [
  {
    label: "直接录入",
    value: "直接录入",
    icon: Edit,
    description: "手动输入工序数据"
  },
  {
    label: "分配获取",
    value: "分配获取",
    icon: Connection,
    description: "通过分配方式获取数据"
  }
]);

/**选择起始层次 Dialog 相关 */
const allocationLevelDialogVisible = ref(false);
const selectedAllocationLevel = ref("");

// 起始层次选项
const allocationLevels = computed(() => [
  {
    label: "组织层",
    value: "组织层",
    icon: Document,
    description: "从组织进行分配"
  },
  {
    label: "产线层",
    value: "产线层",
    icon: Connection,
    description: "按产线进行分配"
  },
  {
    label: "设备层",
    value: "设备层",
    icon: Platform,
    description: "按设备进行分配"
  }
]);

// 统一对话框尺寸配置
const dialogSize = reactive({
  width: "760px",
  bodyHeight: "440px" // 不含header/footer的内容区高度
});

/**表格配置项 */
const columns: ColumnProps<Project.ResProject>[] = [
  { type: "selection", fixed: "left", width: 80 },
  {
    prop: "id",
    label: "项目编号"
  },
  {
    // prop: "productId",
    prop: "productName",
    label: "产品名称",
    width: 200
  },
  {
    prop: "batchNo",
    label: "批次号",
    width: 150
  },
  {
    prop: "projectStart",
    label: "计算起始时间"
  },
  {
    prop: "projectEnd",
    label: "计算结束时间"
  },
  {
    prop: "status",
    label: "项目状态",
    width: 120,
    // 字典数据
    enum: projectStatus,
    fieldNames: { label: "label", value: "value" },
    tag: true
  },
  {
    prop: "totalPCF",
    label: "碳足迹计算结果",
    width: 160,
    render: row => {
      const pcf = row.row.totalPCF;
      return pcf !== null && pcf !== undefined ? `${Number(pcf).toFixed(2)} kgCO₂eq` : "未计算";
    }
  },
  { prop: "operation", label: "操作", fixed: "right", width: 450 }
];
// const baseUrl = import.meta.env.VITE_BASE_URL;

onMounted(async () => {
  await initFormData();
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  if (userInfo.userName) {
    userName.value = userInfo.userName;
  }
  const autoCreateProject = localStorage.getItem("autoCreateProject");
  if (autoCreateProject === "true") {
    localStorage.removeItem("autoCreateProject");
    setTimeout(() => openDrawerStatic("新增"), 0);
  }
});

const initFormData = async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0; // 如果没有 id，则使用默认值 0
    //数据库
    const response = await getProjectsListApi({ userId: userId });
    fetchedProjectList.value = Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    console.error("获取设备列表出错:", error);
    ElMessage.error("获取设备列表失败，可能是因为参数错误或网络问题");
  }
};

/**进入项目区块链信息查看界面 */
const openAnalysis = async (row: Partial<Project.ResProject> = {}) => {
  //let savedTxId = "";
  //try {
  //  const response = await axios.get(`${baseUrl}/api/carbon/getTxId?projectId=${row.id}`);
  //  if (response.data && response.data.code === 200) {
  //    savedTxId = response.data.data.txId;
  //    console.log("获取到的txId:", savedTxId);
  //  } else {
  //    console.warn("获取txId失败：", response.data?.msg || "未知错误");
  //  }
  //} catch (error) {
  //  console.error("请求txId出错：", error);
  //}
  // 如果有保存的交易ID，尝试查询区块链信息
  //if (savedTxId !== "") {
  //  ElMessage({
  //    type: "warning",
  //    message: "该项目已分析完毕，请直接查看结果!"
  //  });
  //  return;
  //}

  // 更新用户的 activeProjectId
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id);
  const projectId = Number(row.id);
  if (userId && projectId) {
    try {
      await updateUserActiveProjectIdApi({ userId, projectId });
    } catch (error) {
      console.error("更新 activeProjectId 失败:", error);
    }
  }

  const clientType = userInfo?.clientType || "";
  if (clientType === "main") {
    router.push(`/mainCompany/lca/purposeScope/${row.id}`);
  } else {
    router.push(`/lca/purposeScope/${row.id}`);
  }
};

//删除静态数组
const deleteAccount = async (params: Project.ResProject) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning", // 使用字符串形式的类型
    draggable: true
  })
    .then(async () => {
      const projectId = Number(params.id);
      if (!projectId) {
        ElMessage.error("项目编号异常，无法删除");
        return;
      }
      try {
        const response = await deleteProjectApi({ id: projectId });
        if (Number(response.code) === 200) {
          ElMessage({
            type: "success",
            message: "删除项目成功!"
          });
          await initFormData(); // 删除成功后刷新列表
        } else {
          const errMsg = response.msg || "删除失败";
          ElMessage.error(errMsg);
        }
      } catch (error) {
        console.error("删除项目出错:", error);
        ElMessage.error("删除项目失败，可能是因为参数错误或网络问题");
      }
    })
    .catch(() => {
      // 如果用户取消了操作，则不做任何处理
    });
};

// 重新核算项目
// const recalculateProject = async (row: Partial<Project.ResProject> = {}) => {
//   ElMessageBox.confirm("重新核算将删除该项目所有数据并重建，是否继续？", "温馨提示", {
//     confirmButtonText: "确定",
//     cancelButtonText: "取消",
//     type: "warning",
//     draggable: true
//   })
//     .then(async () => {
//       try {
//         const response = await recalculateProjectApi({ projectId: Number(row.id) });
//         if (Number(response.code) === 200) {
//           const newProjectId = response.data?.newProjectId;
//           // 更新用户的 activeProjectId
//           const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
//           const userId = Number(userInfo.id);
//           if (userId && newProjectId) {
//             try {
//               await updateUserActiveProjectIdApi({ userId, projectId: newProjectId });
//             } catch (error) {
//               console.error("更新 activeProjectId 失败:", error);
//             }
//           }
//           ElMessage({
//             type: "success",
//             message: "重新核算成功！"
//           });
//           // 刷新列表
//           await initFormData();
//         } else {
//           ElMessage.error(response.msg || "重新核算失败");
//         }
//       } catch (error) {
//         console.error("重新核算失败:", error);
//         ElMessage.error("重新核算失败，请重试");
//       }
//     })
//     .catch(() => {});
// };

/**项目新增/编辑界面 */
const drawerRef = ref<InstanceType<typeof ProjectDrawer> | null>(null);

/**查看界面 */
const openDrawerStatic = (title: string, row: Partial<Project.ResProject> = {}) => {
  const params = {
    title,
    isView: title === "查看",
    row: { ...row } // 静态模式下仅操作此行数据
  };
  drawerRef.value?.acceptParams(params);
};

const openResult = async (row: Partial<Project.ResProject> = {}) => {
  // 更新用户的 activeProjectId
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  try {
    const userId = Number(userInfo.id);
    const projectId = Number(row.id);
    if (userId && projectId) {
      await updateUserActiveProjectIdApi({ userId, projectId });
    }
  } catch (error) {
    console.error("更新 activeProjectId 失败:", error);
  }

  router.push(`/lca/interpretation/${row.id}`);
};

// const openBlockchain = (row: Partial<Project.ResProject> = {}) => {
//   router.push(`/lca/blockchain/${row.id}`);
// };

// const openDynamicAnalysis = async (row: Partial<Project.ResProject> = {}) => {
//   currentProjectForProcess.value = row;
//   selectedProcessId.value = "";
//   searchProcess.value = "";
//   await fetchProcessList(row.id as string);
//   processDialogVisible.value = true;
// };

// 添加项目对比分析功能
const compareProjects = (ids: string[]) => {
  if (ids.length < 2) {
    ElMessage({
      type: "warning",
      message: "请选择至少两个项目进行对比分析!"
    });
    return;
  }
  // // 检查所有项目是否都已完成分析
  // const uncompletedProjects: string[] = [];

  // for (const id of ids) {
  //   const key = `processCarbonEmission_${id}`;
  //   const data = localStorage.getItem(key);

  //   if (!data) {
  //     const project = fetchedProjectList.value.find(item => item.id === id);
  //     const projectName = project ? fetchedProductList.value.find(p => p.id === project.productId)?.productName || id : id;
  //     uncompletedProjects.push(projectName);
  //   }
  // }

  // // 如果有未完成分析的项目，显示提示消息
  // if (uncompletedProjects.length > 0) {
  //   ElMessage({
  //     type: "error",
  //     message: `无法进行对比分析：以下项目未完成分析：${uncompletedProjects.join(", ")}`
  //   });
  //   return;
  // }

  // 将所有项目ID以逗号分隔，作为查询参数传递
  const projectIdsParam = ids.join(",");

  // 导航到对比分析页面
  router.push({
    path: "/lca/projectCompare",
    query: { projectIds: projectIdsParam }
  });

  // 记录日志
  console.log(
    "对比项目:",
    ids.map(id => fetchedProjectList.value.find(item => item.id === id))
  );
};
const handleSubmit = async () => {
  await initFormData();
};

// 获取工序列表
// const fetchProcessList = async (projectId: string) => {
//   try {
//     const res = await axios.get(`${baseUrl}/api/carbon/getAllFlowcharts`, {
//       params: { projectId }
//     });

//     if (res.data?.code === 200) {
//       const flowchartData = res.data.data || [];
//       console.log("获取到的 flowchart 数据:", flowchartData);
//       // 提取所有工序并去重
//       const allProcesses = extractAllProcesses(flowchartData);
//       processList.value = allProcesses;
//       console.log("提取出的工序列表:", allProcesses);
//     } else {
//       ElMessage.error(res.data.msg || "获取流程图数据失败");
//     }
//   } catch (error) {
//     console.error("获取工序列表失败:", error);
//     ElMessage.error("获取工序列表失败");
//   }
// };

// 从 flowchart 数据中提取所有工序（去重）
// const extractAllProcesses = (flowchartData: any[]): any[] => {
//   const processMap = new Map<string, any>();

//   flowchartData.forEach((flowchart: any) => {
//     (flowchart.nodes || []).forEach((node: any) => {
//       const processId = node.process?.processId || node.processId || "";
//       const processName = node.process?.processName || node.processName || "";
//       const dbProcessId = node.process?.id || node.id || 0;

//       // 使用数据库 processId 作为唯一标识，避免重复
//       if (dbProcessId && !processMap.has(dbProcessId.toString())) {
//         processMap.set(dbProcessId.toString(), {
//           processId,
//           processName,
//           dbProcessId
//         });
//       }
//     });
//   });

//   return Array.from(processMap.values());
// };

// 处理行点击事件
const handleProcessRowClick = (row: any) => {
  selectedProcessId.value = row.dbProcessId; // 使用数据库ID而不是工序编号
};

// 处理工序选择下一步按钮
const handleProcessNext = () => {
  if (!selectedProcessId.value) {
    ElMessage.warning("请选择一个工序");
    return;
  }

  // 关闭工序选择 dialog，打开获取方式选择 dialog
  processDialogVisible.value = false;
  selectedAcquisitionMethod.value = "";
  acquisitionMethodDialogVisible.value = true;
};

// 获取方式选择相关处理
const handleAcquisitionMethodSelect = (method: string) => {
  selectedAcquisitionMethod.value = method;
};

const handleAcquisitionMethodBack = () => {
  acquisitionMethodDialogVisible.value = false;
  processDialogVisible.value = true;
};

const handleAcquisitionMethodNext = () => {
  if (!selectedAcquisitionMethod.value) {
    ElMessage.warning("请选择获取方式");
    return;
  }

  // 关闭获取方式选择 dialog，打开起始层次选择 dialog
  acquisitionMethodDialogVisible.value = false;
  selectedAllocationLevel.value = "";
  allocationLevelDialogVisible.value = true;
};

// 起始层次选择相关处理
const handleAllocationLevelSelect = (level: string) => {
  selectedAllocationLevel.value = level;
};

const handleAllocationLevelBack = () => {
  allocationLevelDialogVisible.value = false;
  acquisitionMethodDialogVisible.value = true;
};

const handleAllocationLevelNext = () => {
  if (!selectedAllocationLevel.value) {
    ElMessage.warning("请选择起始层次");
    return;
  }

  allocationLevelDialogVisible.value = false;

  // 跳转到动态性分析的分配方法选择页面，传递项目ID、工序ID和起始层次
  router.push(
    `/dynamicAnalysis/directAllocation/${currentProjectForProcess.value?.id}?processId=${selectedProcessId.value}&level=${selectedAllocationLevel.value}`
  );
};

/**
 * 生成 PCF 报告
 */
const generatePcfReport = async (row: Partial<Project.ResProject> = {}) => {
  try {
    const response = await getPcfReportApi({ projectId: row.id });

    ElMessage({
      type: "success",
      message: "碳足迹报告生成成功！"
    });
    console.log("PCF 报告数据:", response.data);

    if (response.data) {
      let assemblyProcessPicBase64 = "";
      const purchEmissionList = response.data.purchEmissionList || [];

      if (purchEmissionList.length > 0) {
        const lastItem = purchEmissionList[purchEmissionList.length - 1];
        const processName = lastItem?.processName || "";

        if (processName && processName.trim() !== "") {
          assemblyProcessPicBase64 = await generateProcessFlowChart(processName);
        }
      }

      const images: PcfReportImages = {
        assemblyProcessPic: assemblyProcessPicBase64
      };

      await exportPcfWord(response.data, images);

      ElMessage({
        type: "success",
        message: "Word 文档导出成功！"
      });
    }
  } catch (error) {
    console.error("生成 PCF 报告失败:", error);
    ElMessage.error("生成报告失败，请稍后重试");
  }
};
</script>

<style scoped>
/* 统一对话框样式 */
.uniform-dialog :deep(.el-dialog) {
  /* width 已用 :width 传参，这里主要做圆角、阴影统一 */
  border-radius: 16px;
}
.uniform-dialog :deep(.el-dialog__header) {
  padding: 14px 18px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}
.uniform-dialog :deep(.el-dialog__footer) {
  padding: 10px 18px;
  border-top: 1px solid var(--el-border-color-lighter);
}
.dialog-body {
  padding: 16px 2px 16px 0; /* 右侧留点空避免贴边滚动条 */

  /* 统一内容区高度与滚动 */
  overflow: auto;
}

/* 分配层次对话框样式 - 复用 allocationIndex.vue 的样式 */
.allocation-level-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
}
.allocation-level-option {
  display: flex;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  background: #ffffff;
  border: 1px solid #e6f5f3;
  border-radius: 8px;
  transition: all 0.3s;
}
.allocation-level-option:hover {
  border-color: #009688;
  box-shadow: 0 2px 12px rgb(0 0 0 / 10%);
  transform: translateY(-2px);
}

/* 在 highlight-green dialog 中，选中的选项卡片高亮 */
.highlight-green .allocation-level-option.selected {
  background-color: #f0fff4;
  border-color: #67c23a;
  box-shadow: 0 2px 12px rgb(103 194 58 / 20%);
}
.highlight-green .allocation-level-option.selected:hover {
  border-color: #67c23a;
  box-shadow: 0 2px 12px rgb(103 194 58 / 30%);
}
.level-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin-right: 16px;
  color: #009688;
  background: #e6f5f3;
  border-radius: 8px;
}
.level-info {
  flex: 1;
}
.level-info h4 {
  margin: 0 0 4px;
  font-size: 16px;
  color: #303133;
}
.level-info p {
  margin: 0;
  font-size: 13px;
  color: #909399;
}

/* 仅在带有 .highlight-green 的 dialog 内启用浅绿色主题 */
.highlight-green :deep(.el-radio) {
  border-radius: 6px;
}
.highlight-green :deep(.el-radio.is-checked) {
  color: #2e7d32; /* 深一点的绿，文字清晰 */

  /* 浅绿色底 + 绿色边框 */
  background-color: #f0fff4; /* 很浅的绿 */
  border-color: #67c23a; /* Element Plus success 绿 */
}

/* 单选圆点的颜色也同步绿 */
.highlight-green :deep(.el-radio__input.is-checked .el-radio__inner) {
  background-color: #67c23a;
  border-color: #67c23a;
}

/* hover 时也用绿色边框，交互一致 */
.highlight-green :deep(.el-radio:not(.is-disabled):hover) {
  border-color: #67c23a;
}

/* 如果第二/第三弹窗里用到的是 Checkbox，也顺带覆盖 */
.highlight-green :deep(.el-checkbox.is-checked) {
  color: #2e7d32;
  background-color: #f0fff4;
  border-color: #67c23a;
}
.highlight-green :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background-color: #67c23a;
  border-color: #67c23a;
}
</style>
