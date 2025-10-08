<template>
  <div style="display: flex; flex-direction: column; height: 100%" v-if="isComponentMounted">
    <div class="header">
      <button class="back-button" @click="handleBack">返回</button>
      <span class="title">产品生产装配碳排放值收集 / {{ materialOrProductName }}</span>
      <div class="header-buttons">
        <el-button type="primary" link :icon="CirclePlus" @click="openAllocationWindow" v-if="typeId === '2'"
        >设定分配数据</el-button
        >
        <el-button type="primary" link :icon="Document" @click="save">保存</el-button>
      </div>
    </div>
    <div style="position: relative; flex: 1; overflow: hidden">
      <allocation-window ref="allocationWindowRef" />
      <DatabaseImportDialog ref="databaseImportDialogRef" @insert-success="onDbImportSuccess" />
      <!-- 选择输入类型对话框 -->
      <el-dialog v-model="inputTypeDialogVisible" title="选择输入类型" width="500px" append-to-body>
        <div class="input-type-options">
          <div v-for="type in inputTypes" :key="type.value" class="input-type-option" @click="handleInputTypeSelect(type.value)">
            <div class="type-icon">
              <el-icon :size="24">
                <component :is="type.icon" />
              </el-icon>
            </div>
            <div class="type-info">
              <h4>{{ type.label }}</h4>
              <p>{{ type.description }}</p>
            </div>
          </div>
        </div>
      </el-dialog>

      <!-- 输入弹出窗口 -->
      <el-dialog v-model="isInputModalOpen" title="输入" width="400px">
        <el-form :model="inputForm" :rules="inputRules" ref="inputRuleFormRef" style="margin-top: 20px">
          <!-- 能耗输入表单 -->
          <template v-if="inputForm.inputCategory === 1">
            <el-form-item label="能耗类型" prop="source" :label-width="formLabelWidth">
              <el-select v-model="inputForm.source" placeholder="请选择能耗类型">
                <el-option v-for="item in energyTypes" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="绑定设备" prop="equipmentId" :label-width="formLabelWidth">
              <el-select v-model="inputForm.equipmentId" placeholder="请选择设备">
                <el-option v-for="item in inputEquipmentOptions" :key="item.id" :label="item.equipmentName" :value="item.id" />
              </el-select>
            </el-form-item>
          </template>

          <!-- 水资源输入表单 -->
          <template v-if="inputForm.inputCategory === 2">
            <el-form-item label="水资源类型" prop="source" :label-width="formLabelWidth">
              <el-select v-model="inputForm.source" placeholder="请选择水资源类型">
                <el-option v-for="item in waterTypes" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="绑定设备" prop="equipmentId" :label-width="formLabelWidth">
              <el-select v-model="inputForm.equipmentId" placeholder="请选择设备">
                <el-option v-for="item in inputEquipmentOptions" :key="item.id" :label="item.equipmentName" :value="item.id" />
              </el-select>
            </el-form-item>
          </template>

          <!-- 原辅材料输入表单 -->
          <template v-if="inputForm.inputCategory === 3">
            <el-form-item label="原辅材料名称" prop="materialId" :label-width="formLabelWidth">
              <el-select v-model="inputForm.materialId" placeholder="请选择原辅材料" filterable>
                <el-option v-for="item in materialOptions" :key="item.id" :label="item.materialName" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="绑定设备" prop="equipmentId" :label-width="formLabelWidth">
              <el-select v-model="inputForm.equipmentId" placeholder="请选择设备">
                <el-option v-for="item in inputEquipmentOptions" :key="item.id" :label="item.equipmentName" :value="item.id" />
              </el-select>
            </el-form-item>
          </template>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="isInputModalOpen = false">取消</el-button>
            <el-button type="primary" @click="addInputNode()"> 确定 </el-button>
          </div>
        </template>
      </el-dialog>

      <!-- 输出弹出窗口 -->
      <el-dialog v-model="isOutputModalOpen" title="输出" width="400px">
        <el-form :model="outputForm" :rules="outputRules" ref="outputRuleFormRef" style="margin-top: 20px">
          <el-form-item label="输出类型" prop="output" :label-width="formLabelWidth">
            <el-select v-model="outputForm.output" placeholder="请选择输出类型">
              <el-option v-for="item in outputType" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="输出名称" prop="label" :label-width="formLabelWidth">
            <el-input v-model="outputForm.label" placeholder="请输入输出名称" />
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="isOutputModalOpen = false">取消</el-button>
            <el-button type="primary" @click="addOutputNode()"> 确定 </el-button>
          </div>
        </template>
      </el-dialog>

      <!-- 设备绑定弹窗（查看详情） -->
      <el-dialog v-model="isDetailOpen" title="查看详情" width="860px" :close-on-click-modal="false">
        <!-- 只读信息 -->
        <el-descriptions :column="1" size="default" border>
          <el-descriptions-item label="工序编号" :label-style="{ width: '80px' }">
            {{ detailForm.processId }}
          </el-descriptions-item>

          <el-descriptions-item label="工序名称" :label-style="{ width: '80px' }">
            {{ detailForm.processName }}
          </el-descriptions-item>

          <el-descriptions-item label="工序描述" :label-style="{ width: '80px' }">
            {{ detailForm.description }}
          </el-descriptions-item>

          <el-descriptions-item label="工序类型" :label-style="{ width: '80px' }">
            {{ detailForm.isMulti === 1 ? "委托工序" : "自制工序" }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 所属设备 (仅在非复合工序时显示) -->
        <template v-if="!isCurrentNodeMulti">
          <h4 style="margin: 20px 0 10px; font-weight: 600">所属设备</h4>

          <!-- 设备绑定表格 -->
          <el-table
            :data="equipmentBindings"
            style="width: 100%"
            max-height="400px"
            border
            :header-cell-style="{ background: '#f5f7fa', color: '#606266', height: '50px', fontWeight: 600 }"
            :cell-style="{ height: '45px' }"
            ref="equipTable"
            @header-dragend="equipTable!.doLayout()"
          >
            <el-table-column type="index" label="序号" align="center" min-width="60" />
            <el-table-column label="设备名称" align="center" min-width="180">
              <template #default="{ row }">
                <el-select
                  v-model="row.equipmentId"
                  placeholder="选择设备"
                  filterable
                  remote
                  :remote-method="queryEquipments"
                  style="width: 180px"
                >
                  <el-option v-for="item in equipmentOptions" :key="item.id" :label="item.equipmentName" :value="item.id" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" fixed="right" min-width="100">
              <template #default="{ $index }">
                <el-button link type="danger" @click="removeBinding($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 10px">
            <!-- 添加设备按钮：最多两条 -->
            <el-button type="primary" link @click="addBinding" :disabled="equipmentBindings.length >= 2"
            >+ 添加所属设备</el-button
            >

            <!-- 右侧操作按钮 -->
            <div>
              <el-button @click="isDetailOpen = false">取消</el-button>
              <el-button type="primary" @click="confirmBindings">确认</el-button>
            </div>
          </div>
        </template>

        <!-- 复合工序时只显示确认按钮 -->
        <template v-else>
          <div style="display: flex; align-items: center; justify-content: flex-end; margin-top: 20px">
            <el-button @click="isDetailOpen = false">取消</el-button>
            <el-button type="primary" @click="confirmBindings">确认</el-button>
          </div>
        </template>
      </el-dialog>
      <!-- 输入节点详情编辑对话框 -->
      <el-dialog v-model="inputNodeDetailDialogVisible" title="详情" width="500px" :close-on-click-modal="false">
        <el-form :model="inputNodeForm" label-width="100px">
          <!-- 能耗输入表单 -->
          <template v-if="inputNodeForm.inputCategory === 1">
            <el-form-item label="能耗类型">
              <el-select v-model="inputNodeForm.source" placeholder="请选择能耗类型" style="width: 100%">
                <el-option v-for="item in energyTypes" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="绑定设备">
              <el-select v-model="inputNodeForm.equipmentId" placeholder="请选择绑定设备" style="width: 100%">
                <el-option v-for="item in inputEquipmentOptions" :key="item.id" :label="item.equipmentName" :value="item.id" />
              </el-select>
            </el-form-item>
          </template>

          <!-- 水资源输入表单 -->
          <template v-if="inputNodeForm.inputCategory === 2">
            <el-form-item label="水资源类型">
              <el-select v-model="inputNodeForm.source" placeholder="请选择水资源类型" style="width: 100%">
                <el-option v-for="item in waterTypes" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="绑定设备">
              <el-select v-model="inputNodeForm.equipmentId" placeholder="请选择绑定设备" style="width: 100%">
                <el-option v-for="item in inputEquipmentOptions" :key="item.id" :label="item.equipmentName" :value="item.id" />
              </el-select>
            </el-form-item>
          </template>

          <!-- 原辅材料输入表单 -->
          <template v-if="inputNodeForm.inputCategory === 3">
            <el-form-item label="原辅材料名称">
              <el-select v-model="inputNodeForm.materialId" placeholder="请选择原辅材料" filterable style="width: 100%">
                <el-option v-for="item in materialOptions" :key="item.id" :label="item.materialName" :value="item.id" />
              </el-select>
            </el-form-item>
            <el-form-item label="绑定设备">
              <el-select v-model="inputNodeForm.equipmentId" placeholder="请选择绑定设备" style="width: 100%">
                <el-option v-for="item in inputEquipmentOptions" :key="item.id" :label="item.equipmentName" :value="item.id" />
              </el-select>
            </el-form-item>
          </template>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="inputNodeDetailDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="updateInputNodeDetail">确定</el-button>
          </div>
        </template>
      </el-dialog>

      <div class="process-flow-container">
        <VueFlow
          v-model:nodes="nodes"
          v-model:edges="edges"
          :default-viewport="{ x: 0, y: 0, zoom: 1 }"
          fit-view-on-init
          class="confirm-flow"
          :min-zoom="0.2"
          :max-zoom="4"
          :nodes-draggable="false"
          :fit-view-options="{ padding: 0.2 }"
        >
          <Background color="#3eaea4" />
          <template #node-default="props">
            <toolBarDefault :id="props.id" :data="props.data" @toolbar-action="handleToolbarAction" />
          </template>
          <template #node-output="props">
            <toolBarInput :id="props.id" :data="props.data" @toolbar-action="handleToolbarAction" />
          </template>
          <template #node-input="props">
            <toolBarOutput :id="props.id" :data="props.data" @toolbar-action="handleToolbarAction" />
          </template>
        </VueFlow>
      </div>
    </div>
  </div>
</template>

<script lang="tsx" setup>
import { onMounted, onBeforeUnmount, reactive, ref, watch, computed } from "vue";
import { VueFlow, type Node, type Edge } from "@vue-flow/core";
import { Background } from "@vue-flow/background";
import toolBarDefault from "@/views/proTable/components/toolBarDNode.vue";
import toolBarInput from "@/views/proTable/components/toolBarINode.vue";
import toolBarOutput from "@/views/proTable/components/toolBarONode.vue";
import { ElMessage, ElMessageBox, FormInstance } from "element-plus";
import { Document, CirclePlus, Lightning, Pear, Box } from "@element-plus/icons-vue";
import { outputType } from "@/utils/serviceDict";
import axios from "axios";
import { useRoute, useRouter } from "vue-router";
import AllocationWindow from "./components/allocationWindow.vue";
import DatabaseImportDialog from "./components/DatabaseImportDialog.vue";
import { useTabsStore } from "@/stores/modules/tabs";
const tabStore = useTabsStore();

import {
  createNewNode,
  createNewEdge,
  initializeFlowChart,
  realignIONodes,
  initializeIONodes,
  saveFlowChart
} from "@/utils/flowPositionHandler";

import { ElTable } from "element-plus";
const equipTable = ref<InstanceType<typeof ElTable> | null>(null);
// 设备映射：id -> name
const equipmentNameMap = ref<Record<number, string>>({});

const formLabelWidth = "80px";
const currentNodeId = ref<string | null>(null); // 当前操作的节点 ID
const nodes = ref<Node[]>([]);
const edges = ref<Edge[]>([]);
const route = useRoute();
const router = useRouter();
const projectId = route.params.projectId as string;
const typeId = route.params.typeId as string;
const id = route.params.id as string;
const allocationWindowRef = ref<InstanceType<typeof AllocationWindow> | null>(null);
const databaseImportDialogRef = ref<InstanceType<typeof DatabaseImportDialog> | null>(null);
// 后端获取的流程图数据列表
const flowChartList = ref<any[]>([]);
// 后端基础地址
const baseUrl = import.meta.env.VITE_BASE_URL;
const materialOrProductName = ref<string>("");
const inputRuleFormRef = ref<FormInstance>();
const outputRuleFormRef = ref<FormInstance>();
const inputForm = reactive({
  source: "", // 能源类型
  inputCategory: null as number | null, // 输入分类
  consumableName: "", // 消耗品名称
  materialId: "", // 原辅材料ID
  equipmentId: "" // 绑定设备
});

// 能耗类型选项（inputType: 1=电、2=水、3=气、4=油）
const energyTypes = [
  { label: "电能", value: 1 },
  { label: "天然气", value: 3 },
  { label: "柴油", value: 4 }
];

// 水资源类型选项
const waterTypes = [{ label: "水能", value: 2 }];

// 原辅材料选项
const materialOptions = ref<any[]>([]);

// 输入弹窗绑定设备下拉选项
const inputEquipmentOptions = ref<any[]>([]);
const outputForm = reactive({
  output: "",
  label: ""
});
const detailForm = reactive({
  processId: "", // 工艺编号
  processName: "", // 工艺名称
  equipmentName: "", // 所属设备
  description: "", // 工艺描述
  title: "" // 标题
});

// 设备绑定数据与合计
const equipmentBindings = ref<any[]>([]);
const isComponentMounted = ref(false);
const isDataProcessing = ref(false); // 添加数据处理状态标志

// 计算当前节点是否为复合工序
const isCurrentNodeMulti = computed(() => {
  if (!currentNodeId.value) return false;
  const currentNode = nodes.value.find(node => node.id === currentNodeId.value);
  return currentNode?.data?.isMulti === 1;
});

const inputRules = reactive({
  source: [{ required: true, message: "请选择类型", trigger: "blur" }],
  materialId: [{ required: true, message: "请选择原辅材料", trigger: "blur" }],
  equipmentId: [{ required: true, message: "请选择绑定设备", trigger: "blur" }]
});
const outputRules = reactive({
  output: [{ required: true, message: "请选择输出类型", trigger: "blur" }], // 输出类型
  label: [{ required: true, message: "请输入输出名称", trigger: "blur" }] // 输出名称
});

const isInputModalOpen = ref(false);
const isOutputModalOpen = ref(false);
const isDetailOpen = ref(false);
// 添加输入节点详情对话框控制
const inputNodeDetailDialogVisible = ref(false);
// 添加选择输入类型对话框控制
const inputTypeDialogVisible = ref(false);
const inputNodeForm = reactive({
  source: "",
  inputCategory: null as number | null,
  consumableName: "",
  materialId: "",
  equipmentId: ""
});

// 输入类型选项
const inputTypes = computed(() => [
  {
    label: "能耗输入",
    value: 1,
    icon: Lightning,
    description: "电能、天然气、柴油等能源消耗"
  },
  {
    label: "水资源输入",
    value: 2,
    icon: Pear,
    description: "自来水、工业用水等水资源消耗"
  },
  {
    label: "原辅材料输入",
    value: 3,
    icon: Box,
    description: "原材料、辅料等物质消耗"
  }
]);

const addInputNode = () => {
  // 根据输入分类动态设置验证规则
  const currentRules = { ...inputRules };
  if (inputForm.inputCategory === 3) {
    // 原辅材料输入：验证材料ID和设备
    currentRules.source = [];
    currentRules.materialId = [{ required: true, message: "请选择原辅材料", trigger: "blur" }];
  } else {
    // 能耗和水资源输入：验证类型和设备
    currentRules.source = [{ required: true, message: "请选择类型", trigger: "blur" }];
    currentRules.materialId = [];
  }
  // 临时设置验证规则
  const originalRules = inputRuleFormRef.value!.rules;
  inputRuleFormRef.value!.rules = currentRules;
  inputRuleFormRef.value!.validate(async valid => {
    if (!valid) return;
    const currentNode = nodes.value.find(node => node.id === currentNodeId.value);
    if (!currentNode) {
      ElMessage.error("未找到对应的节点！");
      return;
    }

    const newNodeId = (Math.max(...nodes.value.map(node => parseInt(node.id))) + 1).toString();

    const equipId = Number(inputForm.equipmentId);
    const equipName = equipmentNameMap.value[equipId] || `设备${equipId}`;

    // 根据输入分类设置不同的标签
    let label = "";
    if (inputForm.inputCategory === 1) {
      // 能耗输入
      const energyType = energyTypes.find(item => item.value === inputForm.source);
      label = energyType ? energyType.label : "";
    } else if (inputForm.inputCategory === 2) {
      // 水资源输入
      const waterType = waterTypes.find(item => item.value === inputForm.source);
      label = waterType ? waterType.label : "";
    } else if (inputForm.inputCategory === 3) {
      // 原辅材料输入
      const material = materialOptions.value.find(item => item.id === Number(inputForm.materialId));
      label = material ? material.materialName : "";
    }

    const newNode = createNewNode(newNodeId, "output", {
      label: label,
      isEmission: 1,
      output: label,
      inputType: inputForm.inputCategory === 3 ? 0 : inputForm.source, // 原辅材料设为0，其他使用具体类型
      inputCategory: inputForm.inputCategory, // 存储输入分类（1=能耗、2=水耗、3=原辅材料消耗）
      consumableName: label, // 原辅材料名称（用于显示）
      materialId: inputForm.inputCategory === 3 ? Number(inputForm.materialId) : null, // 原辅材料ID
      equipmentId: equipId,
      equipmentName: equipName,
      samplingNote: "" // 初始化取样程序表述字段
    });

    // 使用 handler 创建新边
    const newEdge = createNewEdge(newNodeId, currentNodeId.value || "");

    nodes.value.push(newNode);
    edges.value.push(newEdge);

    // 重新计算所有节点位置
    realignIONodes(nodes.value, edges.value, currentNodeId.value || "");

    inputForm.source = "";
    inputForm.inputCategory = null;
    inputForm.consumableName = "";
    inputForm.materialId = "";
    inputForm.equipmentId = "";
    isInputModalOpen.value = false;

    // 恢复原始验证规则
    inputRuleFormRef.value!.rules = originalRules;
  });
};

const addOutputNode = () => {
  outputRuleFormRef.value!.validate(async valid => {
    if (!valid) return;
    const currentNode = nodes.value.find(node => node.id === currentNodeId.value);
    if (!currentNode) {
      ElMessage.error("未找到对应的节点！");
      return;
    }

    const newNodeId = (Math.max(...nodes.value.map(node => parseInt(node.id))) + 1).toString();

    // 使用 handler 创建新节点
    const newNode = createNewNode(newNodeId, "input", {
      label: outputForm.label,
      isEmission: 1,
      output: outputForm.output,
      outputLabel: outputForm.label
    });

    // 使用 handler 创建新边
    const newEdge = createNewEdge(currentNodeId.value || "", newNodeId);

    nodes.value.push(newNode);
    edges.value.push(newEdge);

    // 重新计算所有节点位置
    realignIONodes(nodes.value, edges.value, currentNodeId.value || "");

    outputForm.output = "";
    outputForm.label = "";
    isOutputModalOpen.value = false;
  });
};

const initializeNodesAndEdges = async () => {
  isDataProcessing.value = true;

  try {
    if (typeId === "0") {
      await initializeAssemblyProcess();
    } else if (typeId === "1") {
      await initializeMaterialProcess();
    }

    // 初始化输入输出节点
    const { nodes: updatedNodes, edges: updatedEdges } = initializeIONodes(
      projectId,
      typeId,
      id,
      nodes.value,
      edges.value,
      flowChartList.value,
      { isProcessFlow: false }
    );
    nodes.value = updatedNodes;
    edges.value = updatedEdges;
  } catch (error) {
    console.error("初始化节点和边时出错:", error);
    ElMessage.error("初始化失败");
  } finally {
    isDataProcessing.value = false;
  }
};

// 获取装配流程数据（按项目过滤，objectType 固定为 0 => 装配流程）
const fetchAssemblyProcesses = async (projId: number) => {
  try {
    const res = await axios.get(`${baseUrl}/api/carbon/getProjectProcessesEquipment`, {
      params: { projectId: projId }
    });
    console.log("获取装配流程数据:", res.data);
    if (res.data?.code === 200) {
      return res.data.data || [];
    }
    ElMessage.warning(res.data?.msg || "获取装配流程数据失败");
    return [];
  } catch (error) {
    console.error("获取装配流程数据失败:", error);
    if (isComponentMounted.value) {
      ElMessage.error("获取装配流程数据失败");
    }
    return [];
  }
};

// 从后端获取项目信息
// const fetchProjectDetails = async (projectId: string) => {
//   try {
//     const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
//     const userId = Number(userInfo.id) || 0;

//     const res = await axios.post(`${baseUrl}/api/carbon/getProjectById?projectId=${projectId}`, {
//       userId: userId
//     });
//     console.log("从后端获取项目信息:", res.data);
//     if (res.data?.code === 200) {
//       return res.data.data;
//     }
//     ElMessage.warning(res.data?.msg || "获取项目信息失败");
//     return null;
//   } catch (error) {
//     console.error("获取项目信息失败:", error);
//     ElMessage.error("获取项目信息失败");
//     return null;
//   }
// };

// 初始化装配流程
const initializeAssemblyProcess = async () => {
  // 获取项目信息
  // const projectInfo = await fetchProjectDetails(projectId);
  // if (!projectInfo) {
  //   return;
  // }
  // const productId = projectInfo.productId;
  // if (!productId) {
  //   ElMessage.warning("项目未关联产品");
  //   return;
  // }
  const processData = await fetchAssemblyProcesses(Number(projectId));
  if (processData.length === 0) {
    nodes.value = [];
    edges.value = [];
    return;
  }

  const { nodes: newNodes, edges: newEdges } = initializeFlowChart(processData, {
    spacing: 170,
    isEmission: 1
  });
  nodes.value = newNodes;
  edges.value = newEdges;
};

// 初始化物料流程
const initializeMaterialProcess = async () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;
  const materialId = Number(id);

  // 获取物料详情
  await fetchMaterialDetail(userId, materialId);
  // 获取物料工序数据
  const processes = await fetchMaterialProcesses(materialId);

  if (processes.length === 0) {
    nodes.value = [];
    edges.value = [];
    return;
  }

  // 初始化节点和边
  const { nodes: newNodes, edges: newEdges } = initializeFlowChart(processes, {
    spacing: 170,
    isEmission: 1
  });

  nodes.value = newNodes;
  edges.value = newEdges;
};

// 获取物料详情
const fetchMaterialDetail = async (userId: number, materialId: number) => {
  try {
    const detailRes = await axios.post(`${baseUrl}/api/carbon/getMaterialById?materialId=${materialId}`, {
      userId: userId
    });
    if (detailRes.data?.code === 200) {
      materialOrProductName.value = detailRes.data.data?.materialName || "";
    }
  } catch (error) {
    console.error("获取物料详情失败", error);
  }
};

// 获取物料工序数据
const fetchMaterialProcesses = async (materialId: number) => {
  try {
    const res = await axios.get(`${baseUrl}/api/carbon/getMaterialProcessesEquipment`, {
      params: { projectId, materialId }
    });
    console.log("获取物料流程(含设备):", res.data);
    if (res.data?.code === 200) {
      return res.data.data || [];
    }
    ElMessage.warning(res.data?.msg || "获取物料流程数据失败");
    return [];
  } catch (error) {
    console.error("获取物料流程数据失败:", error);
    ElMessage.error("获取物料流程数据失败");
    return [];
  }
};

const openInputTypeDialog = () => {
  inputTypeDialogVisible.value = true;
};

const handleInputTypeSelect = (inputCategory: number) => {
  inputTypeDialogVisible.value = false;
  // 设置输入分类
  inputForm.inputCategory = inputCategory;
  // 打开输入详情对话框
  openInputModal();
};

const openInputModal = async () => {
  const currentNode = nodes.value.find(node => node.id === currentNodeId.value);
  if (!currentNode) {
    ElMessage.error("未找到对应的节点！");
    return;
  }

  // 保证映射表最新
  await queryEquipments("");

  // 从当前默认节点的 data.equipments 中提取设备列表
  const equips = currentNode.data.equipments || [];
  inputEquipmentOptions.value = equips.map((e: any) => {
    const idNum = Number(e.equipmentId);
    return {
      id: idNum,
      equipmentName: equipmentNameMap.value[idNum] || `设备${idNum}`
    };
  });

  isInputModalOpen.value = true;
  inputForm.source = "";
  inputForm.equipmentId = "";
  if (inputRuleFormRef.value) {
    inputRuleFormRef.value.clearValidate();
  }
};

const openOutputModal = () => {
  isOutputModalOpen.value = true;
  outputForm.output = "";
  outputForm.label = "";
  if (outputRuleFormRef.value) {
    outputRuleFormRef.value.clearValidate();
  }
};

const openDetailModal = () => {
  isDetailOpen.value = true;
};

const openAllocationWindow = () => {
  if (allocationWindowRef.value) {
    allocationWindowRef.value.openDialog({
      projectId,
      typeId,
      id
    });
  }
};

const handleToolbarAction = async (action: string, nodeId: string, type?: string) => {
  currentNodeId.value = nodeId;
  console.log("Toolbar action:", action, "Node ID:", nodeId, "Type:", type);

  if (action === "添加输入") {
    openInputTypeDialog();
  } else if (action === "添加输出") {
    openOutputModal();
  } else if (action === "详情") {
    const currentNode = nodes.value.find(node => node.id === nodeId);
    if (!currentNode) return;

    // 生成绑定设备下拉选项
    // 保证设备映射最新
    await queryEquipments("");

    // 查找当前输入节点所连接的默认（工序）节点
    const edge = edges.value.find(e => e.source === nodeId || e.target === nodeId);
    let defaultNode: Node | undefined;
    if (edge) {
      const defaultNodeId = edge.source === nodeId ? edge.target : edge.source;
      defaultNode = nodes.value.find(n => n.id === defaultNodeId);
    }

    if (defaultNode && defaultNode.data?.equipments) {
      inputEquipmentOptions.value = (defaultNode.data.equipments || []).map((e: any) => {
        const idNum = Number(e.equipmentId);
        return {
          id: idNum,
          equipmentName: equipmentNameMap.value[idNum] || `设备${idNum}`
        };
      });
    } else {
      // 回退全部设备
      inputEquipmentOptions.value = equipmentOptions.value.map((item: any) => ({
        id: item.id,
        equipmentName: item.equipmentName
      }));
    }

    // 确保当前节点绑定的设备在选项中
    const currentEquipId = Number(currentNode.data.equipmentId);
    if (currentEquipId && !inputEquipmentOptions.value.some(opt => Number(opt.id) === currentEquipId)) {
      inputEquipmentOptions.value.push({
        id: currentEquipId,
        equipmentName: equipmentNameMap.value[currentEquipId] || `设备${currentEquipId}`
      });
    }

    // 初始化表单
    inputNodeForm.inputCategory = currentNode.data.inputCategory || null;
    inputNodeForm.source = currentNode.data.inputType || "";
    inputNodeForm.consumableName = currentNode.data.consumableName || "";
    inputNodeForm.materialId = currentNode.data.materialId || "";
    inputNodeForm.equipmentId =
      Number(currentNode.data.equipmentId) || (inputEquipmentOptions.value.length ? inputEquipmentOptions.value[0].id : "");
    inputNodeDetailDialogVisible.value = true;
  } else if (action === "查看详情") {
    const currentNode = nodes.value.find(node => node.id === nodeId);
    if (!currentNode) return;
    await queryEquipments("");

    detailForm.processId = currentNode.data.processId || "";
    detailForm.processName = currentNode.data.label || "";
    detailForm.description = currentNode.data.description || "";
    detailForm.isMulti = currentNode.data.isMulti || 0;

    equipmentBindings.value = currentNode.data.equipments ? JSON.parse(JSON.stringify(currentNode.data.equipments)) : [];
    if (equipmentBindings.value.length === 0) {
      equipmentBindings.value.push({ equipmentId: "" });
    }

    // 根据设备绑定信息，设置设备名称（如果存在）
    if (equipmentBindings.value.length > 0) {
      const equip = equipmentBindings.value[0];
      const idNum = Number(equip.equipmentId);
      detailForm.equipmentName = equipmentNameMap.value[idNum] || `设备${idNum}`;
    } else {
      detailForm.equipmentName = "";
    }
    openDetailModal();
  } else if (action === "删除") {
    ElMessageBox.confirm("是否删除所选项?", "温馨提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      draggable: true
    }).then(() => {
      if (type === "input") {
        deleteInputNode(nodeId);
        ElMessage.success("删除成功!");
      } else if (type === "output") {
        deleteOutputNode(nodeId);
        ElMessage.success("删除成功!");
      }
    });
  } else if (action === "数据库导入输入/输出") {
    if (databaseImportDialogRef.value) {
      databaseImportDialogRef.value.openDialog(nodeId, id, projectId);
    }
  }
};

const save = async () => {
  // 过滤出需要验证设备绑定的节点：default类型且非复合工序(isMulti !== 1)
  const unboundNodes = nodes.value.filter(
    n => n.type === "default" && n.data?.isMulti !== 1 && (!n.data.equipments || n.data.equipments.length === 0)
  );

  if (unboundNodes.length > 0) {
    ElMessage.warning("存在未绑定设备的工序节点，请先选择设备后再保存！");
    return;
  }

  try {
    await saveFlowChart(nodes.value, edges.value, Number(projectId), typeId, id, flowChartList.value, { isProcessFlow: false });
    ElMessage.success("保存成功");
  } catch (error) {
    ElMessage.error("保存失败");
  }
};

const deleteInputNode = (nodeId: string) => {
  // 找到要删除节点的父节点
  const edge = edges.value.find(e => e.source === nodeId || e.target === nodeId);
  const parentNodeId = edge?.target === nodeId ? edge.source : edge?.target;

  // 删除节点和相关的边
  nodes.value = nodes.value.filter(node => node.id !== nodeId);
  edges.value = edges.value.filter(edge => edge.source !== nodeId && edge.target !== nodeId);

  // 重新计算剩余节点的位置
  if (parentNodeId) {
    realignIONodes(nodes.value, edges.value, parentNodeId);
  }
};

const deleteOutputNode = (nodeId: string) => {
  // 找到要删除节点的父节点
  const edge = edges.value.find(e => e.source === nodeId || e.target === nodeId);
  const parentNodeId = edge?.source === nodeId ? edge.target : edge?.source;

  // 删除节点和相关的边
  nodes.value = nodes.value.filter(node => node.id !== nodeId);
  edges.value = edges.value.filter(edge => edge.source !== nodeId && edge.target !== nodeId);

  // 重新计算剩余节点的位置
  if (parentNodeId) {
    realignIONodes(nodes.value, edges.value, parentNodeId);
  }
};

// 返回按钮处理函数
const handleBack = () => {
  // 添加短暂延迟后再返回
  setTimeout(() => {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.back();
  }, 100);
};

// ====================== 获取流程图数据 ======================
const fetchFlowChartList = async () => {
  try {
    const res = await axios.get(`${baseUrl}/api/carbon/getFlowchart`, {
      params: { projectId, objectId: id }
    });
    console.log("获取流程图数据:", res.data);
    if (res.data && res.data.code === 200) {
      flowChartList.value = res.data.data?.nodes || [];
      console.log("flowChartList:", flowChartList.value);
    } else {
      ElMessage.error(res.data.msg || "获取流程图失败");
    }
  } catch (error) {
    console.error("获取流程图出错:", error);
    ElMessage.error("获取流程图失败");
  }
};

// 获取设备列表
const equipmentOptions = ref<any[]>([]);
const queryEquipments = async (keyword: string) => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;

  try {
    const res = await axios.post(`${baseUrl}/api/carbon/getAllEquipments`, {
      userId
    });

    if (res.data?.code === 200) {
      const list = res.data.data || [];
      // 构建映射表：id -> name
      list.forEach((item: any) => {
        equipmentNameMap.value[item.id] = item.equipmentName;
      });

      equipmentOptions.value = keyword ? list.filter((item: any) => item.equipmentName.includes(keyword)) : list;
    } else {
      equipmentOptions.value = [];
    }
  } catch (error) {
    console.error("查询设备失败:", error);
    equipmentOptions.value = [];
  }
};

// 获取原辅材料列表（只获取materialType为3的原材料）
const fetchMaterials = async () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;
  try {
    const res = await axios.post(`${baseUrl}/api/carbon/getAllMaterialsWithoutFilter`, {
      userId
    });
    if (res.data?.code === 200) {
      // 过滤出materialType为3的原材料
      materialOptions.value = (res.data.data || []).filter((item: any) => item.materialType === 3);
    } else {
      materialOptions.value = [];
    }
  } catch (error) {
    console.error("获取原辅材料列表失败:", error);
    materialOptions.value = [];
  }
};

// 添加设备绑定
const addBinding = () => {
  if (equipmentBindings.value.length >= 2) {
    ElMessage.warning("最多只能绑定两个设备");
    return;
  }

  equipmentBindings.value.push({
    equipmentId: ""
  });
};

// 移除设备绑定
const removeBinding = (index: number) => {
  equipmentBindings.value.splice(index, 1);
};

// 确认设备绑定
const confirmBindings = () => {
  // 更新当前节点的数据
  const targetNode = nodes.value.find(n => n.id === currentNodeId.value);
  if (targetNode) {
    targetNode.data = {
      ...targetNode.data,
      equipments: JSON.parse(JSON.stringify(equipmentBindings.value)),
      equipmentName:
        equipmentBindings.value.length > 0
          ? (() => {
              const idNum = Number(equipmentBindings.value[0].equipmentId);
              return equipmentNameMap.value[idNum] || `设备${idNum}`;
            })()
          : ""
    };
  }
  isDetailOpen.value = false;
};

// 更新输入节点详情
const updateInputNodeDetail = () => {
  const currentNode = nodes.value.find(node => node.id === currentNodeId.value);
  if (currentNode) {
    const equipIdNum = Number(inputNodeForm.equipmentId);

    // 根据输入分类设置不同的标签
    let label = "";
    if (inputNodeForm.inputCategory === 1) {
      // 能耗输入
      const energyType = energyTypes.find(item => item.value === inputNodeForm.source);
      label = energyType ? energyType.label : "";
    } else if (inputNodeForm.inputCategory === 2) {
      // 水资源输入
      const waterType = waterTypes.find(item => item.value === inputNodeForm.source);
      label = waterType ? waterType.label : "";
    } else if (inputNodeForm.inputCategory === 3) {
      // 原辅材料输入
      const material = materialOptions.value.find(item => item.id === Number(inputNodeForm.materialId));
      label = material ? material.materialName : "";
    }

    // 更新节点数据
    currentNode.data = {
      ...currentNode.data,
      label: label,
      output: label,
      inputType: inputNodeForm.inputCategory === 3 ? 0 : inputNodeForm.source, // 原辅材料设为0，其他使用具体类型
      source: inputNodeForm.inputCategory === 3 ? "" : inputNodeForm.source, // 存储选择的类型值
      inputCategory: inputNodeForm.inputCategory, // 存储输入分类（1=能耗、2=水耗、3=原辅材料消耗）
      consumableName: label, // 原辅材料名称
      materialId: inputNodeForm.inputCategory === 3 ? Number(inputNodeForm.materialId) : null, // 原辅材料ID
      equipmentId: equipIdNum,
      equipmentName: equipmentNameMap.value[equipIdNum] || `设备${equipIdNum}`
    };

    inputNodeDetailDialogVisible.value = false;
    ElMessage.success("更新成功");
  }
};

const onDbImportSuccess = async (payload: any) => {
  try {
    const targetNodeId = String(payload?.params?.nodeId ?? currentNodeId.value ?? "");
    if (!targetNodeId) {
      ElMessage.warning("未找到目标节点，无法插入节点");
      return;
    }
    const targetNode = nodes.value.find(n => n.id === targetNodeId);
    if (!targetNode) {
      ElMessage.warning("目标节点不存在");
      return;
    }

    // 提取后端数据
    const data = payload?.data?.data || {};
    const inList: any[] = Array.isArray(data.in) ? data.in : [];
    const outList: any[] = Array.isArray(data.out) ? data.out : [];

    if (inList.length === 0 && outList.length === 0) {
      ElMessage.warning("没有可插入的数据");
      return;
    }

    // 生成新节点ID
    const nextId = () =>
      (nodes.value.length
        ? Math.max(...nodes.value.map(n => Number(n.id) || 0)) + 1
        : 1
      ).toString();

    // 标签选择：中文优先，其次英文，最后 UUID
    const pickLabel = (item: any) => {
      const zh = String(item?.NameZH ?? "").trim();
      const en = String(item?.NameEN ?? "").trim();
      const uuid = String(item?.UUID ?? "").trim();
      return zh || en || uuid || "未命名";
    };

    let inAdded = 0;
    let outAdded = 0;

    // 可选去重：避免同一目标节点下重复 UUID（输入/输出共用一套去重）
    const existingUuidSet = new Set<string>();
    const childrenIdsFromProcess = edges.value
      .filter(e => e.source === targetNodeId)
      .map(e => e.target);
    const parentIdsToProcess = edges.value
      .filter(e => e.target === targetNodeId)
      .map(e => e.source);

    [...childrenIdsFromProcess, ...parentIdsToProcess].forEach(cid => {
      const n = nodes.value.find(nn => nn.id === cid);
      if (n?.data?.lciUuid) existingUuidSet.add(String(n.data.lciUuid));
    });

    // 1) 处理输入 in -> 创建 输入节点（type: "output"），边：新节点 -> 工序节点
    // inList.forEach(item => {
    //   const uuid = String(item?.UUID ?? "").trim();
    //   if (!uuid || existingUuidSet.has(uuid)) return;

    //   const label = pickLabel(item);
    //   const newNodeId = nextId();

    //   const newNode = createNewNode(newNodeId, "output", {
    //     // 与 addInputNode 保持一致的字段
    //     label,
    //     isEmission: 1,
    //     output: label,          // 该字段在输入节点里用于显示
    //     inputType: 0,           // 原辅材料类型固定为 0
    //     inputCategory: 3,       // 3 = 原辅材料
    //     consumableName: label,
    //     materialId: null,       // 无本地物料ID，置空
    //     equipmentId: "",        // 设备编号设为空
    //     equipmentName: "",      // 设备名空
    //     samplingNote: "",
    //     // 溯源
    //     lciUuid: uuid,
    //     lciItem: item
    //   });

    //   const newEdge = createNewEdge(newNodeId, targetNodeId);
    //   nodes.value.push(newNode);
    //   edges.value.push(newEdge);
    //   existingUuidSet.add(uuid);
    //   inAdded++;
    // });

    // 2) 处理输出 out -> 创建 输出节点（type: "input"），边：工序节点 -> 新节点
    outList.forEach(item => {
      const uuid = String(item?.UUID ?? "").trim();
      if (!uuid || existingUuidSet.has(uuid)) return;

      const label = pickLabel(item);
      const newNodeId = nextId();

      const newNode = createNewNode(newNodeId, "input", {
        label,
        isEmission: 1,
        output: 1,             // 若有具体类型可替换
        outputLabel: label,
        // 溯源
        lciUuid: uuid,
        lciItem: item
      });

      const newEdge = createNewEdge(targetNodeId, newNodeId);
      nodes.value.push(newNode);
      edges.value.push(newEdge);
      existingUuidSet.add(uuid);
      outAdded++;
    });

    if (inAdded + outAdded > 0) {
      realignIONodes(nodes.value, edges.value, targetNodeId);
      ElMessage.success(`已插入 输入${inAdded} 个，输出${outAdded} 个`);
    } else {
      ElMessage.warning("无新增可插入的节点");
    }
  } catch (e) {
    console.error("处理导入结果失败:", e);
    ElMessage.error("插入节点失败");
  }
};

onMounted(async () => {
  isComponentMounted.value = true;
  console.log("组件挂载，开始初始化...");
  await fetchFlowChartList();
  await fetchMaterials(); // 获取原辅材料列表
  await initializeNodesAndEdges();
});

onBeforeUnmount(async () => {
  // 等待数据处理完成
  if (isDataProcessing.value) {
    await new Promise(resolve => {
      const unwatch = watch(isDataProcessing, newVal => {
        if (!newVal) {
          unwatch();
          resolve(true);
        }
      });
    });
  }

  isComponentMounted.value = false;
  nodes.value = [];
  edges.value = [];
});

// 添加路由进入的钩子
const init = async () => {
  console.log("重新初始化组件...");
  isComponentMounted.value = true;
  await fetchFlowChartList();
  await initializeNodesAndEdges();
};

// 监听路由变化
watch(
  () => route.fullPath,
  () => {
    if (route.name === "selfMadeEmission") {
      init();
    }
  }
);
</script>

<style>
.header {
  display: flex;

  /* 左右分布 */
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  background-color: #ffffff;
  border-bottom: 1px solid #dddddd;
  border-radius: 8px;
}
.header-buttons {
  display: flex;
  gap: 10px;
  margin-left: auto;
}
.back-button {
  padding: 8px 12px;
  margin-right: 20px;
  font-size: 14px;
  color: white;
  cursor: pointer;
  background-color: #009688;
  border: none;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}
.back-button:hover {
  background-color: #007d6a;
}
.title {
  font-size: 18px;
  font-weight: bold;
  color: #333333;
}
.el-button {
  padding: 8px 12px;
  font-size: 14px;
}
.modal-content {
  z-index: 10000;
  width: 300px;
  padding: 20px;
  text-align: center;
  background: white;
  border-radius: 5px;
}
select {
  width: 100%;
  padding: 8px;
  margin: 10px 0;
  border: 1px solid #cccccc;
  border-radius: 4px;
}
.modal {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 1000;
  width: 400px;
  max-width: 90%;
  height: auto;
  padding: 20px;
  background-color: white;
  border-radius: 8px;
  transform: translate(-50%, -50%);
}
.vue-flow__node-toolbar {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  padding: 8px;
  background-color: #2d3748;
  border-radius: 8px;
  box-shadow: 0 0 10px rgb(0 0 0 / 50%);
}
.vue-flow__node-toolbar button {
  padding: 0.5rem 1rem;
  color: white;
  cursor: pointer;
  background: #4a5568;
  border: none;
  border-radius: 8px;
}
.vue-flow__node-toolbar button.selected {
  background: #009688;
}
.vue-flow__node-toolbar button:hover {
  background: #009688;
}
.vue-flow__node-default {
  padding: 20px;
  color: #009688;
  background: #e6f5f3;
  border: 1px solid #009688;
  border-radius: 4px;
  box-shadow: 0 0 10px rgb(0 0 0 / 20%);
}
.vue-flow__node-default.selected {
  box-shadow: 0 0 0 0.1px #009688;
}
.vue-flow__node-output {
  width: 200px;
  padding: 8px;
  color: #0078d4;
  background: #dff5fd;
  border: 1px solid #0078d4;
  border-radius: 8px;
  box-shadow: 0 0 10px rgb(0 0 0 / 20%);
}
.vue-flow__node-output.selected {
  box-shadow: 0 0 0 0.1px #0078d4;
}
.vue-flow__node-input {
  width: 200px;
  padding: 8px;
  color: #d4237a;
  background: #fff6fc;
  border: 1px solid #d4237a;
  border-radius: 8px;
  box-shadow: 0 0 10px rgb(0 0 0 / 20%);
}
.vue-flow__node-input.selected {
  box-shadow: 0 0 0 0.1px #d4237a;
}
.data-source-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
}
.data-source-option {
  display: flex;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  background: #ffffff;
  border: 1px solid #e6f5f3;
  border-radius: 8px;
  transition: all 0.3s;
}
.data-source-option:hover {
  border-color: #009688;
  box-shadow: 0 2px 12px rgb(0 0 0 / 10%);
  transform: translateY(-2px);
}
.source-icon {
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
.source-info {
  flex: 1;
}
.source-info h4 {
  margin: 0 0 4px;
  font-size: 16px;
  color: #303133;
}
.source-info p {
  margin: 0;
  font-size: 13px;
  color: #909399;
}
.process-flow-container {
  position: relative;
  width: 100%;
  height: calc(100vh - 100px); /* 减去头部高度 */
}
.confirm-flow {
  width: 100%;
  height: 100%;
}

/* 确保节点容器有正确的尺寸 */
.vue-flow__container {
  width: 100%;
  height: 100%;
}

/* 确保节点视图区域正确定位 */
.vue-flow__viewport {
  width: 100%;
  height: 100%;
}

/* 仅作用于弹窗内部的 descriptions 标签列 */
.el-dialog .el-descriptions__label {
  width: 80px; /* 想要多窄改这里 */
  min-width: 80px; /* 防止被拉伸 */
  padding-right: 8px; /* 适当留一点间距 */
}

/* 输入类型选择对话框样式 */
.input-type-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
}
.input-type-option {
  display: flex;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  background: #ffffff;
  border: 1px solid #e6f5f3;
  border-radius: 8px;
  transition: all 0.3s;
}
.input-type-option:hover {
  border-color: #009688;
  box-shadow: 0 2px 12px rgb(0 0 0 / 10%);
  transform: translateY(-2px);
}
.type-icon {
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
.type-info {
  flex: 1;
}
.type-info h4 {
  margin: 0 0 4px;
  font-size: 16px;
  color: #303133;
}
.type-info p {
  margin: 0;
  font-size: 13px;
  color: #909399;
}
</style>
