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
import { VueFlow, type Node, type Edge, Position, MarkerType } from "@vue-flow/core";
import { Background } from "@vue-flow/background";
// import { MiniMap } from "@vue-flow/minimap";
// import { Controls } from "@vue-flow/controls";
import toolBarDefault from "@/views/proTable/components/toolBarDNode.vue";
import toolBarInput from "@/views/proTable/components/toolBarINode.vue";
import toolBarOutput from "@/views/proTable/components/toolBarONode.vue";
import { ElMessage, ElMessageBox, FormInstance } from "element-plus";
import { Document, CirclePlus } from "@element-plus/icons-vue";
import { factorType, outputType, inputType } from "@/utils/serviceDict";
// import { materialList, processList, flowChartList, processNodeList, energyAllocationResponse } from "@/assets/mock/mockData";
import {
  materialList,
  processList,
  flowChartList,
  selfMadeEmissionList,
  assemblyProcessList,
  equipmentList
} from "@/assets/mock/mockData";
import { useRoute, useRouter } from "vue-router";
import AllocationWindow from "./components/allocationWindow.vue";
import { FlowChart } from "@/api/interface";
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

const addInputNode = () => {
  inputRuleFormRef.value!.validate(async valid => {
    if (!valid) return;
    const currentNode = nodes.value.find(node => node.id === currentNodeId.value);
    if (!currentNode) {
      ElMessage({
        type: "error",
        message: "未找到对应的节点！"
      });
      return;
    }
    // 获取当前节点的所有目标边（即当前节点被指向的边，且目标节点类型为 output）
    const targetEdges = edges.value.filter(
      edge => edge.target === currentNodeId.value && nodes.value.find(node => node.id === edge.source)?.type === "output"
    );

    const newNodeX = currentNode.position.x - 300;
    let newNodePosition = { x: newNodeX, y: currentNode.position.y + 10 }; // 默认位置
    const yOffset = 40; // 每个节点之间的偏移量
    if (targetEdges.length === 0) {
      newNodePosition = { x: newNodeX, y: currentNode.position.y + 12 };
    } else {
      targetEdges.forEach((targetEdge, index) => {
        const targetNode = nodes.value.find(node => node.id === targetEdge.source);
        if (targetNode && targetNode.type === "output") {
          targetNode.position = {
            x: newNodeX,
            y: currentNode.position.y - yOffset * (targetEdges.length - 1 - index)
          };
        }
      });
      const lastTargetNode =
        targetEdges.length > 0 ? nodes.value.find(node => node.id === targetEdges[targetEdges.length - 1].source) : null;
      if (lastTargetNode && lastTargetNode.type === "output") {
        newNodePosition = { x: newNodeX, y: lastTargetNode.position.y + yOffset }; // 新节点在目标节点下方
      }
    }
    const newNodeId = (Math.max(...nodes.value.map(node => parseInt(node.id))) + 1).toString();

    const newNode: Node = {
      id: newNodeId,
      type: "output",
      data: { label: inputForm.source, toolbarPosition: Position.Left, isEmission: 1 },
      position: newNodePosition
    };

    nodes.value.push(newNode);

    const newEdge: Edge = {
      id: `e${newNodeId}-${currentNodeId.value}`,
      source: newNodeId,
      target: currentNodeId.value || "",
      sourceHandle: "right",
      targetHandle: "left",
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: "#999999"
      },
      style: {
        stroke: "#999999",
        strokeWidth: 1
      }
    };

    edges.value.push(newEdge);
    inputForm.source = "";
    isInputModalOpen.value = false;

    ElMessage({
      type: "success",
      message: "输入节点添加成功！"
    });

    inputRuleFormRef.value!.clearValidate();
  });
};

const addOutputNode = () => {
  outputRuleFormRef.value!.validate(async valid => {
    if (!valid) return;

    // 查找当前节点
    const currentNode = nodes.value.find(node => node.id === currentNodeId.value);
    if (!currentNode) {
      ElMessage({
        type: "error",
        message: "未找到对应的节点！"
      });
      return;
    }

    // 获取当前节点的所有目标边（即当前节点的 target 指向的边）
    // 获取当前节点的所有目标边（即当前节点的 target 指向的边，且目标节点类型为 input）
    const targetEdges = edges.value.filter(
      edge => edge.source === currentNodeId.value && nodes.value.find(node => node.id === edge.target)?.type === "input"
    );

    // 设置新节点的位置（在 currentNode 右侧）
    const newNodeX = currentNode.position.x + 250; // 将新节点放置在当前节点右侧
    let newNodePosition = { x: newNodeX, y: currentNode.position.y }; // 默认位置
    const yOffset = 40; // 每个节点之间的偏移量

    // 如果没有目标节点，设置默认位置
    if (targetEdges.length === 0) {
      newNodePosition.y = currentNode.position.y + 12;
    } else {
      // 如果有目标节点，逐个调整目标节点的位置
      targetEdges.forEach((targetEdge, index) => {
        const targetNode = nodes.value.find(node => node.id === targetEdge.target);
        if (targetNode && targetNode.type === "input") {
          targetNode.position = {
            x: newNodePosition.x,
            y: currentNode.position.y - yOffset * (targetEdges.length - 1 - index) // 调整y坐标
          };
        }
      });

      // 设置新节点位置为目标节点下方
      const lastTargetNode =
        targetEdges.length > 0 ? nodes.value.find(node => node.id === targetEdges[targetEdges.length - 1].target) : null;

      if (lastTargetNode && lastTargetNode.type === "input") {
        newNodePosition.y = lastTargetNode.position.y + yOffset; // 新节点在目标节点下方
      }
    }

    // 获取新节点ID
    const newNodeId = (Math.max(...nodes.value.map(node => parseInt(node.id))) + 1).toString();

    // 创建新节点，类型为 input
    const newNode: Node = {
      id: newNodeId,
      type: "input", // 设置节点类型为 input
      data: {
        label: outputForm.label, // 输出名称
        output: outputForm.output, // 输出类型
        toolbarPosition: Position.Right, // 工具栏位置
        isEmission: 1
      },
      position: newNodePosition
    };

    // 将新节点添加到节点列表
    nodes.value.push(newNode);

    // 创建新边，从 currentNode 指向新节点
    const newEdge: Edge = {
      id: `e${currentNodeId.value}-${newNodeId}`,
      source: currentNodeId.value || "",
      target: newNodeId,
      sourceHandle: "right",
      targetHandle: "left",
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: "#999999"
      },
      style: {
        stroke: "#999999",
        strokeWidth: 1
      }
    };

    // 将新连线添加到边列表
    edges.value.push(newEdge);

    // 清空表单数据
    outputForm.output = "";
    outputForm.label = "";
    isOutputModalOpen.value = false;

    // 清除表单验证
    outputRuleFormRef.value!.clearValidate();
  });
};

const initializeNodesAndEdges = async () => {
  isDataProcessing.value = true;

  try {
    if (typeId === "0") {
      // 从 localStorage 获取 purposeScopeData
      const purposeScopeDataStr = localStorage.getItem(`purposeScopeData_${projectId}`);
      if (!purposeScopeDataStr) {
        ElMessage({
          type: "warning",
          message: "未找到项目范围数据"
        });
        return;
      }

      // 解析数据获取产品ID
      const purposeScopeData = JSON.parse(purposeScopeDataStr);
      const productId = purposeScopeData.id;

      // 从 assemblyProcessList 获取对应产品的装配流程数据
      const assembly = assemblyProcessList.value.find(item => item.productId === productId);

      if (!assembly) {
        ElMessage({
          type: "warning",
          message: "未找到装配流程数据"
        });
        return;
      }

      // 根据 processIds 创建节点
      const newNodes: Node[] = assembly.processIds.map((processId, index) => {
        // 查找对应的工序信息
        const process = processList.value.find(p => p.id === processId);
        // 查找对应的设备信息
        const equipment = process?.equipmentId ? equipmentList.value.find(e => e.id === process.equipmentId) : null;

        return {
          id: (index + 1).toString(),
          type: "default",
          data: {
            id: process?.id || "",
            label: process?.processName || "未知工序",
            toolbarPosition: Position.Bottom,
            processId: process?.processId || "",
            equipmentName: equipment?.equipmentName || "未绑定设备", // 直接存储设备名称
            description: process?.description || "",
            createTime: process?.createTime || "",
            isEmission: 1
          },
          position: { x: 250, y: index * 200 }
        };
      });

      // 生成边
      const newEdges: Edge[] = newNodes.slice(0, -1).map((_, index) => ({
        id: `e${newNodes[index].id}-${newNodes[index + 1].id}`,
        source: newNodes[index].id,
        target: newNodes[index + 1].id,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "#999999"
        },
        style: {
          stroke: "#999999",
          strokeWidth: 1
        },
        sourceHandle: "bottom",
        targetHandle: "top"
      }));

      nodes.value = newNodes;
      edges.value = newEdges;
    } else {
      //对物料进行工艺建模。
      if (!processIds.value || processIds.value.length === 0) {
        // ElMessage({
        //   type: "warning",
        //   message: "对象未在基础数据管理中完成工艺建模"
        // });
        return;
      }

      console.log("物料——————开始初始化节点和边...");
      console.log("当前 processIds:", processIds.value);

      let nodeIdCounter = 1;

      // 遍历 processIds，生成节点
      const newNodes: Node[] = processIds.value.map((id, index) => {
        const process = processList.value.find(p => p.id === id);
        // 查找对应的设备信息
        const equipment = process?.equipmentId ? equipmentList.value.find(e => e.id === process.equipmentId) : null;

        console.log(`创建工艺节点: ${process?.processName || "未知工序"}`);
        const newNodeId = nodeIdCounter++;
        return {
          id: newNodeId.toString(),
          type: "default",
          data: {
            id: process ? process.id : "",
            label: process ? process.processName : "未知工序",
            toolbarPosition: Position.Bottom,
            processId: process ? process.processId : "",
            equipmentName: equipment?.equipmentName || "未绑定设备", // 直接存储设备名称
            description: process ? process.description : "",
            createTime: process ? process.createTime : "",
            isEmission: 1
          },
          position: { x: 250, y: index * 200 }
        };
      });

      // 生成边
      const newEdges: Edge[] = processIds.value.slice(0, -1).map((_, index) => ({
        id: `e${newNodes[index].id}-${newNodes[index + 1].id}`,
        source: newNodes[index].id,
        target: newNodes[index + 1].id,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "#999999"
        },
        style: {
          stroke: "#999999",
          strokeWidth: 1
        },
        sourceHandle: "bottom",
        targetHandle: "top"
      }));

      nodes.value = newNodes;
      edges.value = newEdges;
    }
    let key;
    // 先从 localStorage 中查找流程图数据
    if (typeId === "0") {
      key = `selfMadeEmission_${projectId}_${typeId}`;
    } else {
      key = `selfMadeEmission_${projectId}_${typeId}_${id}`;
    }
    const savedFlowChart = localStorage.getItem(key);
    let existingFlowChart;
    console.log("savedFlowChart", savedFlowChart);

    if (savedFlowChart) {
      // 如果找到本地存储的数据，使用localstorage
      existingFlowChart = JSON.parse(savedFlowChart);
      console.log("从 localStorage 加载流程图数据:", existingFlowChart);
    } else {
      // 如果没有本地存储的数据，从 flowChartList 中查找
      existingFlowChart = flowChartList.value.find(
        item => item.projectId === projectId && item.objectId === id && item.objectType === typeId
      );
      console.log("从 flowChartList 加载流程图数据:", existingFlowChart);
    }

    if (existingFlowChart) {
      console.log("=== 开始检查工艺顺序匹配 ===");
      // 获取当前节点的工艺ID数组
      const currentProcessIds = nodes.value.map((node: Node) => node.data.id);
      // 获取保存的节点的工艺ID数组
      const savedProcessIds = existingFlowChart.nodes.map((node: { process: { id: string } }) => node.process.id);

      console.log("当前工艺顺序:", currentProcessIds);
      console.log("保存的工序顺序:", savedProcessIds);

      // 检查数组是否完全相等
      const isSequenceMatch =
        currentProcessIds.length === savedProcessIds.length &&
        currentProcessIds.every((id, index) => id === savedProcessIds[index]);

      console.log("工序顺序是否匹配:", isSequenceMatch);

      if (!isSequenceMatch) {
        console.log("工艺顺序不匹配，删除保存的数据");
        // 删除 localStorage 中的数据
        localStorage.removeItem(key);
        // 从 flowChartList 中删除数据
        const index = flowChartList.value.findIndex(
          item => item.projectId === projectId && item.objectId === id && item.objectType === typeId
        );
        if (index !== -1) {
          flowChartList.value.splice(index, 1);
        }
        return;
      }

      console.log("工艺顺序匹配，开始生成输入输出节点");
    }

    console.log("找到已保存的流程图数据:", existingFlowChart);

    if (existingFlowChart) {
      existingFlowChart?.nodes?.forEach((flowNode: { nodeId: string; inputNodes: any[]; outputNodes: any[] }) => {
        const defaultNode = nodes.value.find(node => node.id === flowNode.nodeId);
        if (defaultNode) {
          console.log(`为工艺节点 ${defaultNode.data.label} 添加输入输出节点:`);
          console.log("- 输入节点数量:", flowNode.inputNodes.length);
          console.log("- 输出节点数量:", flowNode.outputNodes.length);

          // 添加输入节点（type="output"）
          flowNode.inputNodes.forEach((input: { inputType: any; XLocation: any; YLocation: any }) => {
            const newNodeId = (Math.max(...nodes.value.map(node => parseInt(node.id))) + 1).toString();
            const inputNode: Node = {
              id: newNodeId,
              type: "output",
              data: {
                label: input.inputType,
                toolbarPosition: Position.Left,
                isEmission: 1
              },
              position: {
                x: input.XLocation,
                y: input.YLocation
              }
            };
            nodes.value.push(inputNode);

            // 添加连接边
            edges.value.push({
              id: `e${inputNode.id}-${defaultNode.id}`,
              source: inputNode.id,
              target: defaultNode.id,
              sourceHandle: "right",
              targetHandle: "left",
              markerEnd: {
                type: MarkerType.ArrowClosed,
                color: "#999999"
              },
              style: {
                stroke: "#999999",
                strokeWidth: 1
              }
            });
          });

          // 添加输出节点（type="input"）
          flowNode.outputNodes.forEach((output: { outputName: any; outputType: any; XLocation: any; YLocation: any }) => {
            const newNodeId = (Math.max(...nodes.value.map(node => parseInt(node.id))) + 1).toString();
            const outputNode: Node = {
              id: newNodeId,
              type: "input",
              data: {
                label: output.outputName,
                output: output.outputType,
                toolbarPosition: Position.Right,
                isEmission: 1
              },
              position: {
                x: output.XLocation,
                y: output.YLocation
              }
            };
            nodes.value.push(outputNode);

            // 添加连接边
            edges.value.push({
              id: `e${defaultNode.id}-${outputNode.id}`,
              source: defaultNode.id,
              target: outputNode.id,
              sourceHandle: "right",
              targetHandle: "left",
              markerEnd: {
                type: MarkerType.ArrowClosed,
                color: "#999999"
              },
              style: {
                stroke: "#999999",
                strokeWidth: 1
              }
            });
          });
        }
      });
    }
  } finally {
    isDataProcessing.value = false;
  }
};

// 动态添加新节点的函数
const isInputModalOpen = ref(false); // 控制模态框显示
const isOutputModalOpen = ref(false); // 控制模态框显示
const isDetailOpen = ref(false);

const openInputModal = () => {
  //打开手工输入框。
  isInputModalOpen.value = true;
};
const openOutputModal = () => {
  isOutputModalOpen.value = true;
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

const dataSourceDialogVisible = ref(false);

const handleToolbarAction = (action: string, nodeId: string, type: string) => {
  if (action === "添加输入") {
    currentNodeId.value = nodeId;
    dataSourceDialogVisible.value = true;
    openInputModal();
  } else if (action === "添加输出") {
    currentNodeId.value = nodeId;
    openOutputModal();
  } else if (action === "查看详情") {
    currentNodeId.value = nodeId;
    const currentNode = nodes.value.find(node => node.id === nodeId);

    if (currentNode) {
      // 直接从 currentNode.data 中获取数据
      detailForm.processId = currentNode.data.processId || "";
      detailForm.processName = currentNode.data.label || ""; // 使用 label 作为工艺名称
      detailForm.equipmentName = currentNode.data.equipmentName || ""; // 直接取 equipmentName
      detailForm.description = currentNode.data.description || ""; // 直接取 description
    }

    openDetailModal();
  } else if (action === "删除" && type === "input") {
    currentNodeId.value = nodeId;
    ElMessageBox.confirm("是否删除所选项?", "温馨提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      draggable: true
    }).then(() => {
      deleteInputNode(nodeId); // 调用删除逻辑
      ElMessage({
        type: "success",
        message: "删除成功!"
      });
    });
  } else if (action === "删除" && type === "output") {
    currentNodeId.value = nodeId;
    ElMessageBox.confirm("是否删除所选项?", "温馨提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      draggable: true
    }).then(() => {
      deleteOutputNode(nodeId); // 调用删除逻辑
      ElMessage({
        type: "success",
        message: "删除成功!"
      });
    });
  }
};

// 添加工具函数
const getConnectedNodes = (defaultNode: Node, type: "input" | "output") => {
  const isInput = type === "input";
  return nodes.value.filter(
    node =>
      node.type === type &&
      edges.value.some(edge =>
        isInput
          ? edge.target === node.id && edge.source === defaultNode.id
          : edge.target === defaultNode.id && edge.source === node.id
      )
  );
};

const save = () => {
  try {
    const defaultNodes = nodes.value.filter(node => node.type === "default");
    console.log("开始保存流程图...");
    console.log("默认节点:", defaultNodes);

    // 收集所有节点的输入输出标签
    const allNodeLabels = defaultNodes
      .map(defaultNode => {
        const connectedInputs = getConnectedNodes(defaultNode, "input");
        const connectedOutputs = getConnectedNodes(defaultNode, "output");
        // 收集所有 label
        const inputLabels = connectedInputs.map(node => node.data?.label || "").filter(Boolean);
        const outputLabels = connectedOutputs
          .map(node => {
            const outputValue = node.data?.label;
            return inputType.find(type => type.value === outputValue)?.label || node.data?.label || "";
          })
          .filter(Boolean);
        return [...inputLabels, ...outputLabels];
      })
      .flat()
      .filter((value, index, self) => self.indexOf(value) === index);

    // 用顿号连接所有标签
    const combinedLabels = allNodeLabels.join("、");
    console.log("所有节点的输入输出标签:", combinedLabels);

    // 更新 selfMadeEmissionList
    const emissionIndex = selfMadeEmissionList.value.findIndex(item => item.projectId === projectId && item.processId === id);
    if (emissionIndex >= 0) {
      selfMadeEmissionList.value[emissionIndex].emissions = combinedLabels;
    } else {
      selfMadeEmissionList.value.push({
        projectId,
        processId: id,
        processName: materialOrProductName.value,
        emissions: combinedLabels
      });
    }
    const flowChartData: Partial<FlowChart.ResFlowChart> = {
      projectId,
      objectId: id,
      objectType: typeId,
      nodes: defaultNodes.map(defaultNode => {
        const connectedInputs = getConnectedNodes(defaultNode, "input");
        const connectedOutputs = getConnectedNodes(defaultNode, "output");

        return {
          nodeId: defaultNode.id,
          process: {
            id: defaultNode.data.id,
            processId: defaultNode.data.processId,
            processName: defaultNode.data.label,
            equipmentId: defaultNode.data.equipmentId,
            description: defaultNode.data.description,
            createTime: defaultNode.data.createTime
          },
          equipmentName: defaultNode.data.equipmentName || "",
          inputNodes: connectedOutputs.map(node => ({
            inputType: node.data?.label || "",
            XLocation: node.position.x,
            YLocation: node.position.y
          })),
          outputNodes: connectedInputs.map(node => ({
            outputType: node.data?.output || "",
            outputName: node.data?.label || "",
            XLocation: node.position.x,
            YLocation: node.position.y
          }))
        };
      })
    };

    // 查找并更新或添加数据
    const existingIndex = flowChartList.value.findIndex(
      item => item.projectId === projectId && item.objectId === id && item.objectType === typeId
    );

    if (existingIndex !== -1) {
      flowChartList.value[existingIndex] = flowChartData as FlowChart.ResFlowChart;
    } else {
      flowChartList.value.push(flowChartData as FlowChart.ResFlowChart);
    }

    let key;
    // 保存当前流程图数据到 localStorage
    if (typeId === "0") {
      //装配
      key = `selfMadeEmission_${projectId}_${typeId}`;
    } else {
      //自制物料
      key = `selfMadeEmission_${projectId}_${typeId}_${id}`;
    }
    localStorage.setItem(key, JSON.stringify(flowChartData));
    ElMessage({
      type: "success",
      message: "保存成功！"
    });
  } catch (error) {
    console.error("保存流程图数据失败:", error);
    ElMessage({
      type: "error",
      message: "保存失败，请重试！"
    });
  }
};
const deleteInputNode = (nodeId: string) => {
  const nodeToDelete = nodes.value.find(node => node.id === nodeId);
  if (!nodeToDelete) {
    ElMessage({
      type: "error",
      message: "未找到对应的节点！"
    });
    return;
  }

  const targetEdges = edges.value.filter(edge => edge.source === nodeId);
  const targetNodeId = targetEdges.length > 0 ? targetEdges[0].target : null;

  if (!targetNodeId) {
    ElMessage({
      type: "error",
      message: "没有找到目标节点！"
    });
    return;
  }

  const targetNode = nodes.value.find(node => node.id === targetNodeId);
  if (!targetNode) {
    ElMessage({
      type: "error",
      message: "未找到目标节点！"
    });
    return;
  }

  const sourceEdges = edges.value.filter(edge => edge.target === targetNodeId);
  const sourceNodes = sourceEdges
    .map(edge => nodes.value.find(node => node.id === edge.source))
    .filter(node => node && node.type === "output" && node.id !== nodeId); // 只保留类型为 "output" 的源节点

  const nodeIndex = nodes.value.findIndex(node => node.id === nodeId);
  if (nodeIndex !== -1) {
    nodes.value.splice(nodeIndex, 1);
  }

  targetEdges.forEach(edge => {
    const edgeIndex = edges.value.findIndex(e => e.id === edge.id);
    if (edgeIndex !== -1) {
      edges.value.splice(edgeIndex, 1);
    }
  });

  const yOffset = 40;
  const sourceNodeCount = sourceNodes.length;

  let startY = targetNode.position.y;

  if (sourceNodeCount === 1) {
    startY = targetNode.position.y + 12;
  } else {
    startY = targetNode.position.y - ((sourceNodeCount - 1) * yOffset) / 2;
  }

  sourceNodes.forEach((sourceNode, index) => {
    if (sourceNode) {
      sourceNode.position = {
        x: targetNode.position.x - 300,
        y: startY + index * yOffset
      };
    }
  });
};

const deleteOutputNode = (nodeId: string) => {
  // 1. 查找要删除的目标节点
  const nodeToDelete = nodes.value.find(node => node.id === nodeId);
  if (!nodeToDelete) {
    ElMessage({
      type: "error",
      message: "未找到对应的节点！"
    });
    return;
  }

  // 2. 获取指向当前节点的唯一一条边（即 target === nodeId 的边）
  const targetEdge = edges.value.find(edge => edge.target === nodeId);
  if (!targetEdge) {
    ElMessage({
      type: "error",
      message: "没有找到指向该节点的边！"
    });
    return;
  }

  // 3. 获取源节点
  const sourceNode = nodes.value.find(node => node.id === targetEdge.source);
  if (!sourceNode) {
    ElMessage({
      type: "error",
      message: "没有找到源节点！"
    });
    return;
  }

  // 4. 删除与目标节点相关的边
  const targetEdges = edges.value.filter(edge => edge.target === nodeId);
  targetEdges.forEach(edge => {
    const edgeIndex = edges.value.findIndex(e => e.id === edge.id);
    if (edgeIndex !== -1) {
      edges.value.splice(edgeIndex, 1); // 删除所有指向目标节点的边
    }
  });

  // 5. 删除目标节点
  const nodeIndex = nodes.value.findIndex(node => node.id === nodeId);
  if (nodeIndex !== -1) {
    nodes.value.splice(nodeIndex, 1); // 删除目标节点
  }

  // 6. 获取指向目标节点的所有边，且目标节点为 `input` 的
  const yOffset = 40; // 每个节点之间的偏移量
  const targetEdgesAfterDeletion = edges.value.filter(
    edge => edge.source === sourceNode.id && nodes.value.find(node => node.id === edge.target)?.type === "input"
  );

  let startY = sourceNode.position.y; // 默认是目标节点的y坐标

  // 判断目标节点的数量，按需调整位置
  if (targetEdgesAfterDeletion.length === 1) {
    startY = sourceNode.position.y + 12; // 如果只有一个目标节点，稍微下移
  } else {
    startY = sourceNode.position.y - ((targetEdgesAfterDeletion.length - 1) * yOffset) / 2; // 多个目标节点均匀分布
  }

  // 7. 调整源节点指向的目标节点的位置
  targetEdgesAfterDeletion.forEach((targetEdge, index) => {
    const targetNode = nodes.value.find(node => node.id === targetEdge.target);
    if (targetNode && targetNode.type === "input") {
      targetNode.position = {
        x: sourceNode.position.x + 250, // 确保目标节点在源节点右侧
        y: startY + index * yOffset // 根据索引调整目标节点的y坐标
      };
    }
  });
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
