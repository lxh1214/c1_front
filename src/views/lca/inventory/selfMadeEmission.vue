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
      <!-- 输入弹出窗口 -->
      <el-dialog v-model="isInputModalOpen" title="输入" width="400px">
        <el-form :model="inputForm" :rules="inputRules" ref="inputRuleFormRef" style="margin-top: 20px">
          <el-form-item label="能源类型" prop="source" :label-width="formLabelWidth">
            <el-select v-model="inputForm.source" placeholder="请选择能源类型">
              <el-option v-for="item in factorType" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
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

      <el-drawer v-model="isDetailOpen" :destroy-on-close="true" size="450px" :title="'查看详情'">
        <el-form label-width="100px" label-suffix=" :" :disabled="true" :model="detailForm">
          <el-form-item label="工序编号">
            <el-input v-model="detailForm.processId" clearable></el-input>
          </el-form-item>
          <el-form-item label="工序名称">
            <el-input v-model="detailForm.processName" clearable></el-input>
          </el-form-item>
          <el-form-item label="所属设备">
            <el-input v-model="detailForm.equipmentName" clearable></el-input>
          </el-form-item>
          <el-form-item label="工序描述">
            <el-input type="textarea" v-model="detailForm.description" clearable :rows="5"></el-input>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button type="primary" @click="isDetailOpen = false">关闭</el-button>
        </template>
      </el-drawer>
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
import { onMounted, onBeforeUnmount, reactive, ref, nextTick, watch } from "vue";
import { VueFlow, type Node, type Edge } from "@vue-flow/core";
import { Background } from "@vue-flow/background";
// import { MiniMap } from "@vue-flow/minimap";
// import { Controls } from "@vue-flow/controls";
import toolBarDefault from "@/views/proTable/components/toolBarDNode.vue";
import toolBarInput from "@/views/proTable/components/toolBarINode.vue";
import toolBarOutput from "@/views/proTable/components/toolBarONode.vue";
import { ElMessage, ElMessageBox, FormInstance } from "element-plus";
import { Document, CirclePlus } from "@element-plus/icons-vue";
import { factorType, outputType } from "@/utils/serviceDict";
// import { materialList, processList, flowChartList, processNodeList, energyAllocationResponse } from "@/assets/mock/mockData";
import { processList, flowChartList, assemblyProcessList } from "@/assets/mock/mockData";
import { useRoute, useRouter } from "vue-router";
import AllocationWindow from "./components/allocationWindow.vue";
import { getMaterialListData } from "@/utils/localStorageHandler";

import {
  createNewNode,
  createNewEdge,
  initializeFlowChart,
  realignIONodes,
  initializeIONodes,
  saveFlowChart
} from "@/utils/flowPositionHandler";
// import axios from "axios";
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
// test工艺名称列表
const processIds = ref<string[]>([]);
const materialOrProductName = ref<string>("");
const inputRuleFormRef = ref<FormInstance>();
const outputRuleFormRef = ref<FormInstance>();
const materialList = ref(getMaterialListData());
const inputForm = reactive({
  source: ""
});
const outputForm = reactive({
  output: "",
  label: ""
});
const detailForm = reactive({
  processId: "", // 工艺编号
  processName: "", // 工艺名称
  equipmentName: "", // 所属设备
  description: "" // 工艺描述
});

const isComponentMounted = ref(false);
const isDataProcessing = ref(false); // 添加数据处理状态标志

//获取物料名称
const fetchProcessIds = (typeId: string, currentId: string) => {
  // 如果是物料类型
  const material = materialList.value.find(item => item.id === currentId);
  if (material && material.processIds) {
    processIds.value = material.processIds;
    materialOrProductName.value = material.materialName || ""; // 获取物料名称
  } else {
    processIds.value = [];
    materialOrProductName.value = ""; // 没找到物料时清空名称
  }
};

const inputRules = reactive({
  source: [{ required: true, message: "请选择能源类型", trigger: "blur" }] // 工艺编号
});
const outputRules = reactive({
  output: [{ required: true, message: "请选择输出类型", trigger: "blur" }], // 输出类型
  label: [{ required: true, message: "请输入输出名称", trigger: "blur" }] // 输出名称
});

const isInputModalOpen = ref(false);
const isOutputModalOpen = ref(false);
const isDetailOpen = ref(false);

const addInputNode = () => {
  inputRuleFormRef.value!.validate(async valid => {
    if (!valid) return;
    const currentNode = nodes.value.find(node => node.id === currentNodeId.value);
    if (!currentNode) {
      ElMessage.error("未找到对应的节点！");
      return;
    }

    const newNodeId = (Math.max(...nodes.value.map(node => parseInt(node.id))) + 1).toString();

    // 使用 handler 创建新节点
    const newNode = createNewNode(newNodeId, "output", {
      label: inputForm.source,
      isEmission: 1,
      output: inputForm.source
    });

    // 使用 handler 创建新边
    const newEdge = createNewEdge(newNodeId, currentNodeId.value || "");

    nodes.value.push(newNode);
    edges.value.push(newEdge);

    // 重新计算所有节点位置
    realignIONodes(nodes.value, edges.value, currentNodeId.value || "");

    inputForm.source = "";
    isInputModalOpen.value = false;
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
      // 从 localStorage 获取 purposeScopeData
      const purposeScopeDataStr = localStorage.getItem(`purposeScopeData_${projectId}`);
      if (!purposeScopeDataStr) {
        ElMessage.warning("未找到项目范围数据");
        return;
      }

      // 解析数据获取产品ID
      const purposeScopeData = JSON.parse(purposeScopeDataStr);
      const productId = purposeScopeData.id;

      // 从 assemblyProcessList 获取对应产品的装配流程数据
      const assembly = assemblyProcessList.value.find(item => item.productId === productId);

      if (!assembly) {
        ElMessage.warning("未找到装配流程数据");
        return;
      }

      // 使用 handler 初始化节点和边
      const { nodes: newNodes, edges: newEdges } = initializeFlowChart(assembly.processIds || [], processList.value);

      nodes.value = newNodes;
      edges.value = newEdges;
    } else if (typeId === "1") {
      // 使用 handler 初始化节点和边
      const { nodes: newNodes, edges: newEdges } = initializeFlowChart(processIds.value, processList.value);

      nodes.value = newNodes;
      edges.value = newEdges;
    }

    // 使用 handler 初始化输入输出节点，不传入 isProcessFlow 参数（默认为 false）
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

const openInputModal = () => {
  isInputModalOpen.value = true;
  inputForm.source = "";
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

const handleToolbarAction = (action: string, nodeId: string, type?: string) => {
  currentNodeId.value = nodeId;
  if (action === "添加输入") {
    openInputModal();
  } else if (action === "添加输出") {
    openOutputModal();
  } else if (action === "查看详情") {
    const currentNode = nodes.value.find(node => node.id === nodeId);
    if (currentNode) {
      detailForm.processId = currentNode.data.processId || "";
      detailForm.processName = currentNode.data.label || "";
      detailForm.equipmentName = currentNode.data.equipmentName || "";
      detailForm.description = currentNode.data.description || "";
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
  }
};

const save = () => {
  try {
    saveFlowChart(nodes.value, edges.value, projectId, typeId, id, flowChartList.value, { isProcessFlow: false });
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
    router.back();
  }, 100);
};

onMounted(async () => {
  isComponentMounted.value = true;
  console.log("组件挂载，开始初始化...");

  await fetchProcessIds(typeId, id);

  // 确保 processIds 已经获取到后再初始化节点
  if (processIds.value && processIds.value.length > 0) {
    console.log("直接初始化节点和边");
    await initializeNodesAndEdges();
  } else {
    console.log("等待下一个 tick 初始化节点和边");
    await nextTick();
    await initializeNodesAndEdges();
  }
});

// 监听 processIds 的变化
watch(processIds, async newIds => {
  console.log("processIds 发生变化:", newIds);
  if (newIds && newIds.length > 0) {
    console.log("重新初始化节点和边");
    await initializeNodesAndEdges();
  }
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
const init = () => {
  console.log("重新初始化组件...");
  isComponentMounted.value = true;
  fetchProcessIds(typeId, id);
  nextTick(() => {
    initializeNodesAndEdges();
  });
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
</style>
