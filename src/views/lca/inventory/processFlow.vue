<template>
  <div style="height: 100vh" v-if="isComponentMounted">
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
    <allocation-window ref="allocationWindowRef" />
    <!-- 输入弹出窗口 -->
    <el-dialog v-model="isInputModalOpen" title="输入" width="400px">
      <el-form :model="inputForm" :rules="inputRules" ref="inputRuleFormRef">
        <el-form-item label="能源类型" prop="source" :label-width="formLabelWidth">
          <el-select v-model="inputForm.source" placeholder="请选择能源类型">
            <el-option v-for="item in factorType" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="消耗量" prop="consumption" :label-width="formLabelWidth">
          <el-input
            v-model="inputForm.consumption"
            placeholder="请输入消耗量"
            @input="validateNumber('consumption', inputForm)"
          />
        </el-form-item>
        <el-form-item label="单位" prop="unit" :label-width="formLabelWidth">
          <el-select v-model="inputForm.unit" placeholder="请选择单位">
            <el-option v-for="item in IOUnitType" :key="item.value" :label="item.label" :value="item.value" />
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
      <el-form :model="outputForm" :rules="outputRules" ref="outputRuleFormRef">
        <el-form-item label="输出类型" prop="output" :label-width="formLabelWidth">
          <el-select v-model="outputForm.output" placeholder="请选择输出类型">
            <el-option v-for="item in outputType" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="输出名称" prop="label" :label-width="formLabelWidth">
          <el-input v-model="outputForm.label" placeholder="请输入输出名称" />
        </el-form-item>
        <el-form-item label="数量" prop="amount" :label-width="formLabelWidth">
          <el-input v-model="outputForm.amount" placeholder="请输入数量" @input="validateNumber('amount', outputForm)" />
        </el-form-item>
        <el-form-item label="单位" prop="unit" :label-width="formLabelWidth">
          <el-select v-model="outputForm.unit" placeholder="请选择单位">
            <el-option v-for="item in IOUnitType" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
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
        <el-form-item label="工艺编号">
          <el-input v-model="detailForm.processId" clearable></el-input>
        </el-form-item>
        <el-form-item label="工艺名称">
          <el-input v-model="detailForm.processName" clearable></el-input>
        </el-form-item>
        <el-form-item label="所属设备">
          <el-input v-model="detailForm.equipmentName" clearable></el-input>
        </el-form-item>
        <el-form-item label="工艺描述">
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

    <!-- 数据来源选择对话框 -->
    <el-dialog v-model="dataSourceDialogVisible" title="选择数据来源" width="500px" append-to-body>
      <div class="data-source-options">
        <div
          v-for="source in dataSources"
          :key="source.value"
          class="data-source-option"
          @click="handleDataSourceSelect(source.value)"
        >
          <div class="source-icon">
            <el-icon :size="24">
              <component :is="source.icon" />
            </el-icon>
          </div>
          <div class="source-info">
            <h4>{{ source.label }}</h4>
            <p>{{ source.description }}</p>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script lang="tsx" setup>
import { onMounted, onBeforeUnmount, reactive, ref, nextTick, watch, computed } from "vue";
import { VueFlow, type Node, type Edge, Position, MarkerType } from "@vue-flow/core";
import { Background } from "@vue-flow/background";
// import { MiniMap } from "@vue-flow/minimap";
// import { Controls } from "@vue-flow/controls";
import toolBarDefault from "@/views/proTable/components/toolBarDNode.vue";
import toolBarInput from "@/views/proTable/components/toolBarINode.vue";
import toolBarOutput from "@/views/proTable/components/toolBarONode.vue";
import { ElMessage, ElMessageBox, FormInstance } from "element-plus";
import {
  Edit,
  Document,
  Connection,
  Share,
  Platform,
  CirclePlus
} from "@element-plus/icons-vue";
import { factorType, IOUnitType, outputType } from "@/utils/serviceDict";
// import { materialList, processList, flowChartList, processNodeList, energyAllocationResponse } from "@/assets/mock/mockData";
import { materialList, processList, flowChartList, processNodeList } from "@/assets/mock/mockData";
import { useRoute, useRouter } from "vue-router";
import AllocationWindow from "./components/allocationWindow.vue";
import { FlowChart } from "@/api/interface";
// import axios from "axios";
import { allocationList } from "@/assets/mock/mockData"; // 确保引入 allocationList
import axios from "axios";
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
  source: "",
  consumption: "",
  unit: ""
});
const outputForm = reactive({
  output: "",
  label: "",
  amount: "",
  unit: ""
});
const detailForm = reactive({
  processId: "", // 工艺编号
  processName: "", // 工艺名称
  equipmentName: "", // 所属设备
  description: "" // 工艺描述
});

const isComponentMounted = ref(false);
const isDataProcessing = ref(false); // 添加数据处理状态标志

//获取物料或产品名称。 待修改。。。
const fetchProcessIds = (typeId: string, currentId: string) => {
  if (typeId === "1") {
    // 如果是物料类型
    const material = materialList.value.find(item => item.id === currentId);
    if (material && material.processIds) {
      processIds.value = material.processIds;
      materialOrProductName.value = material.materialName || ""; // 获取物料名称
    } else {
      processIds.value = [];
      materialOrProductName.value = ""; // 没找到物料时清空名称
    }
  } else if (typeId === "2") {
    // 直接从 processNodeList 获取产品名称
    const processData = processNodeList.value.find(item => item.productId === currentId);
    if (processData) {
      materialOrProductName.value = processData.productName || ""; // 获取产品名称

      // 存储产品名称到 localStorage
      const projectId = route.params.projectId; // 获取项目ID
      localStorage.setItem(`productName_${projectId}`, materialOrProductName.value); // 存储产品名称
    } else {
      materialOrProductName.value = ""; // 没找到产品时清空名称
    }
  }
};

const inputRules = reactive({
  source: [{ required: true, message: "请选择能源类型", trigger: "blur" }], // 工艺编号
  consumption: [{ required: true, message: "请输入能源消耗量", trigger: "blur" }], // 工艺名称
  unit: [{ required: true, message: "请选择单位", trigger: "blur" }] // 所需设备
});
const outputRules = reactive({
  output: [{ required: true, message: "请选择输出类型", trigger: "blur" }], // 输出类型
  label: [{ required: true, message: "请输入输出名称", trigger: "blur" }], // 输出名称
  amount: [{ required: true, message: "请输入数量", trigger: "blur" }], // 数量
  unit: [{ required: true, message: "请选择单位", trigger: "blur" }] // 单位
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
      data: { label: inputForm.source, toolbarPosition: Position.Left, consumption: inputForm.consumption, unit: inputForm.unit },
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
    inputForm.consumption = "";
    inputForm.unit = "";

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
        amount: outputForm.amount, // 输出数量
        unit: outputForm.unit, // 输出单位
        toolbarPosition: Position.Right // 工具栏位置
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
    outputForm.amount = "";
    outputForm.unit = "";

    isOutputModalOpen.value = false;

    // 清除表单验证
    outputRuleFormRef.value!.clearValidate();
  });
};

const initializeNodesAndEdges = async () => {
  isDataProcessing.value = true;
  const containerWidth = window.innerWidth;
  const nodeSpacing = 200;
  const startX = containerWidth * 0.4;

  try {
    if (typeId === "2") {
      // 从 processNodeList 获取产品对应的工艺节点数据
      const processData = processNodeList.value.find(item => item.productId === id);
      // 检查是否存在工艺节点数据，以及是否所有节点都有 order
      if (!processData || processData.nodes.every(node => node.order === undefined)) {
        // ElMessage({
        //   type: "warning",
        //   message: "对象未在基础数据管理中完成工艺建模"
        // });
        return;
      }

      const sortedNodes = processData.nodes.filter(node => node.order !== undefined).sort((a, b) => a.order! - b.order!);

      if (sortedNodes.length === 0) {
        return;
      }

      const newNodes: Node[] = sortedNodes.map((node, index) => {
        console.log(`创建工艺节点: ${node.process.processName}`);
        return {
          id: (index + 1).toString(),
          type: "default",
          data: {
            id: node.process.id,
            label: node.process.processName,
            toolbarPosition: Position.Bottom,
            processId: node.process.processId,
            equipmentId: node.equipment?.equipmentId || "",
            equipmentName: node.equipment?.equipmentName || "",
            description: node.process.description,
            createTime: node.process.createTime
          },
          position: {
            x: startX,
            y: index * nodeSpacing + 50
          }
        };
      });

      // 生成边
      const newEdges: Edge[] = sortedNodes.slice(0, -1).map((_, index) => ({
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
    } else if (typeId === "0") {
      if (projectId === "2") {
        // 变压器特殊处理：获取第5到第12个节点
        const transformerProcess = processNodeList.value.find(item => item.productId === "8");

        if (!transformerProcess) {
          ElMessage({
            type: "warning",
            message: "未找到变压器工艺节点"
          });
          return;
        }

        // 获取第5到第12个节点
        const selectedNodes = transformerProcess.nodes
          .filter(node => {
            const nodeIdNum = parseInt(node.nodeId);
            return nodeIdNum >= 5 && nodeIdNum <= 12;
          })
          .sort((a, b) => parseInt(a.nodeId) - parseInt(b.nodeId));

        if (selectedNodes.length === 0) {
          ElMessage({
            type: "warning",
            message: "未找到指定范围的工艺节点"
          });
          return;
        }

        // 创建节点
        const newNodes: Node[] = selectedNodes.map((node, index) => ({
          id: (index + 1).toString(),
          type: "default",
          data: {
            id: node.process.id,
            label: node.process.processName,
            toolbarPosition: Position.Bottom,
            processId: node.process.processId,
            description: node.process.description,
            createTime: node.process.createTime
          },
          position: {
            x: startX,
            y: index * nodeSpacing + 50
          }
        }));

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
        // 保持原有的装配节点逻辑不变
        const allProcessNodes = processNodeList.value.flatMap(product => product.nodes);
        const assemblyNode = allProcessNodes.find(node => node.process.processName === "装配");

        if (!assemblyNode) {
          ElMessage({
            type: "warning",
            message: "未找到装配工艺节点"
          });
          return;
        }

        nodes.value = [
          {
            id: "1",
            type: "default",
            data: {
              id: assemblyNode.process.id,
              label: assemblyNode.process.processName,
              toolbarPosition: Position.Bottom,
              processId: assemblyNode.process.processId,
              description: assemblyNode.process.description,
              createTime: assemblyNode.process.createTime
            },
            position: {
              x: startX,
              y: nodeSpacing + 50
            }
          }
        ];
        edges.value = [];
      }
    } else {
      // 原有的物料工艺建模逻辑保持不变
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
            // equipmentId: process ? process.equipmentId : "",
            description: process ? process.description : "",
            createTime: process ? process.createTime : ""
          },
          position: {
            x: startX,
            y: index * nodeSpacing + 50
          }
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
    if (typeId === "2" || typeId === "0") {
      key = `flowChart_${projectId}_${typeId}`;
    } else {
      key = `flowChart_${projectId}_${typeId}_${id}`;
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
      console.log("保存的工艺顺序:", savedProcessIds);

      // 检查数组是否完全相等
      const isSequenceMatch =
        currentProcessIds.length === savedProcessIds.length &&
        currentProcessIds.every((id, index) => id === savedProcessIds[index]);

      console.log("工艺顺序是否匹配:", isSequenceMatch);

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
          flowNode.inputNodes.forEach(
            (input: { inputType: any; inputConsumption: any; inputUnit: any; XLocation: any; YLocation: any }) => {
              const newNodeId = (Math.max(...nodes.value.map(node => parseInt(node.id))) + 1).toString();
              const inputNode: Node = {
                id: newNodeId,
                type: "output",
                data: {
                  label: input.inputType,
                  consumption: input.inputConsumption,
                  unit: input.inputUnit,
                  toolbarPosition: Position.Left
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
            }
          );

          // 添加输出节点（type="input"）
          flowNode.outputNodes.forEach(
            (output: {
              outputName: any;
              outputType: any;
              outputConsumption: any;
              outputUnit: any;
              XLocation: any;
              YLocation: any;
            }) => {
              const newNodeId = (Math.max(...nodes.value.map(node => parseInt(node.id))) + 1).toString();
              const outputNode: Node = {
                id: newNodeId,
                type: "input",
                data: {
                  label: output.outputName,
                  output: output.outputType,
                  amount: output.outputConsumption,
                  unit: output.outputUnit,
                  toolbarPosition: Position.Right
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
            }
          );
        }
      });
    }

    console.log("节点初始化完成。总节点数:", nodes.value.length);
    console.log("边初始化完成。总边数:", edges.value.length);
  } finally {
    isDataProcessing.value = false;
  }
};

// 动态添加新节点的函数
const isInputModalOpen = ref(false); // 控制模态框显示
const isOutputModalOpen = ref(false); // 控制模态框显示
const isDetailOpen = ref(false);

const openInputModal = () => {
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

// 数据来源选项
const dataSources = computed(() => {
  const baseOptions = [
    {
      label: "手工录入",
      value: "manual",
      icon: Edit,
      description: "手工录入数据"
    },
    {
      label: "环境数据库",
      value: "database",
      icon: Document,
      description: "从环境数据库中获取"
    },
    {
      label: "物联网系统",
      value: "iot",
      icon: Connection,
      description: "从物联网设备实时获取数据"
    },
    {
      label: "企业信息系统",
      value: "enterpriseSystem",
      icon: Platform,
      description: "从企业信息系统中获取"
    }
  ];
  
  // 只在 typeId 为 2 时添加分配获取选项
  if (typeId === "2") {
    baseOptions.splice(3, 0, {
      label: "分配获取",
      value: "allocation",
      icon: Share,
      description: "从分配数据中获取"
    });
  }
  
  return baseOptions;
});

const dataSourceDialogVisible = ref(false);

// 处理数据来源选择
const handleDataSourceSelect = (sourceType: string) => {
  dataSourceDialogVisible.value = false;
  switch (sourceType) {
    case "manual":
      openInputModal();
      break;
    case "database":
      ElMessage.info("数据库获取功能开发中");
      break;
    case "iot":
      ElMessage.info("物联网设备获取功能开发中");
      break;
    case "allocation":
      handleAllocationData();
      break;
    case "enterpriseSystem":
      ElMessage.info("企业信息系统获取功能开发中");
      break;
  }
};

// 处理分配数据的方法
const handleAllocationData = async () => {
  const projectId = route.params.projectId as string;
  const objectType = "2"; // 假设 objectType 是 2
  let currentAllocation: any = null;

  // 从 localStorage 查找 currentAllocation
  const storedAllocation = localStorage.getItem(`currentAllocation_${projectId}_2`);

  if (storedAllocation) {
    // 如果存在，直接解析并使用
    currentAllocation = JSON.parse(storedAllocation);
    console.log("从 localStorage 获取到的分配数据:", JSON.stringify(currentAllocation));
  } else {
    // 如果不存在，根据 projectId 和 objectType 查找分配数据
    currentAllocation = allocationList.value.find(
      allocation => allocation.projectId === projectId && allocation.objectType === objectType
    );

    if (currentAllocation) {
      // 保存到 localStorage
      localStorage.setItem(`currentAllocation_${projectId}_2`, JSON.stringify(currentAllocation));
      console.log("当前分配数据:", JSON.stringify(currentAllocation));
    } else {
      console.error("请输入分配数据");
      return; // 如果没有找到分配数据，直接返回
    }
  }

  // 找到分配节点
  const currentNode = nodes.value.find(node => node.id === currentNodeId.value);
  if (!currentNode) {
    return; // 如果未找到节点，直接返回
  }

  // 获取分配节点的工艺名称
  currentAllocation.processName = currentNode.data.label;
  console.log("拿到分配的数据:", JSON.stringify(currentAllocation));

  // 发送请求并等待结果
  try {
    const res = await axios.post("http://127.0.0.1:8888/api/carbon/productAllocation", currentAllocation);
    console.log("res!:", res);
    console.log("res.data.code", res.data.code);
    localStorage.setItem("allocationData_" + currentNode.data.label, JSON.stringify(res.data.data));
    console.log("分配得到的结果是:", res.data.data);
  } catch (error) {
    //不是2xx
    console.error("Error:", error);
    ElMessage.warning("未找到该工艺的分配数据");
    return;
  }

  // 获取分配结果
  const allocationData = JSON.parse(localStorage.getItem("allocationData_" + currentNode.data.label) || "{}");
  console.log("找到的分配数据:", allocationData);

  if (!allocationData || allocationData == null) {
    ElMessage.warning("未找到该工艺的分配数据");
    return;
  }
  // 检查是否存在输入节点
  const existingInputEdges = edges.value.filter(
    edge => edge.target === currentNodeId.value && nodes.value.find(node => node.id === edge.source)?.type === "output"
  );

  if (existingInputEdges.length > 0) {
    ElMessageBox.confirm("该节点已有输入数据，分配获取将清空现有输入节点，是否继续？", "警告", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    })
      .then(() => {
        // 使用 filter 方法一次性更新边和节点
        const edgesToRemove = new Set(existingInputEdges.map(edge => edge.id));
        const nodesToRemove = new Set(existingInputEdges.map(edge => edge.source));

        edges.value = edges.value.filter(edge => !edgesToRemove.has(edge.id));
        nodes.value = nodes.value.filter(node => !nodesToRemove.has(node.id));

        console.log("删除后的边:", edges.value);
        console.log("删除后的节点:", nodes.value);

        // 添加新的分配数据节点
        addAllocationNodes(currentNode, allocationData);
      })
      .catch(() => {
        // 用户取消操作
        return;
      });
  } else {
    // 直接添加新的分配数据节点
    addAllocationNodes(currentNode, allocationData);
  }
};

// 添加分配数据节点的方法
const addAllocationNodes = (currentNode: Node, allocationData: any) => {
  console.log("开始添加分配节点，当前节点:", currentNode);
  console.log("分配数据:", allocationData);

  // 过滤掉 inputConsumption 为 "0.00" 的节点
  const filteredInputs = allocationData.allocationInput.filter((input: any) => input.inputConsumption !== "0.00");

  filteredInputs.forEach((input: any, index: number) => {
    const newNodeX = currentNode.position.x - 300; // 新节点的X坐标
    const yOffset = 40; // 每个节点之间的偏移量

    // 计算新节点的Y坐标
    let newNodePosition;
    if (filteredInputs.length === 1) {
      // 如果只有一个输入节点，Y轴位置为 currentNode.position.y + 12
      newNodePosition = {
        x: newNodeX,
        y: currentNode.position.y + 12
      };
    } else if (filteredInputs.length === 2) {
      newNodePosition = {
        x: newNodeX,
        y: currentNode.position.y + index * yOffset - 12 // 根据索引调整Y坐标
      };
    } else {
      newNodePosition = {
        x: newNodeX,
        y: currentNode.position.y + index * yOffset - 37 // 根据索引调整Y坐标
      };
    }

    const newNodeId = (Math.max(...nodes.value.map(node => parseInt(node.id))) + 1).toString();
    console.log("新节点ID:", newNodeId);

    const newNode: Node = {
      id: newNodeId,
      type: "output",
      data: {
        label: input.inputType,
        toolbarPosition: Position.Left,
        consumption: input.inputConsumption,
        unit: input.inputUnit
      },
      position: newNodePosition
    };
    console.log("创建的新节点:", newNode);

    nodes.value.push(newNode);
    console.log("添加节点后的所有节点:", nodes.value);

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
    console.log("创建的新边:", newEdge);

    edges.value.push(newEdge);
    console.log("添加边后的所有边:", edges.value);
  });

  ElMessage.success("分配数据添加成功！");
};

const handleToolbarAction = (action: string, nodeId: string, type: string) => {
  if (action === "添加输入") {
    currentNodeId.value = nodeId;
    dataSourceDialogVisible.value = true;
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

const save = () => {
  try {
    const defaultNodes = nodes.value.filter(node => node.type === "default");
    console.log("开始保存流程图...");
    console.log("默认节点:", defaultNodes);

    const flowChartData: Partial<FlowChart.ResFlowChart> = {
      projectId,
      objectId: id,
      objectType: typeId,
      nodes: defaultNodes.map(defaultNode => {
        // 获取与当前 default 节点相连的 input 和 output 节点
        const connectedInputs = nodes.value.filter(
          node => node.type === "input" && edges.value.some(edge => edge.target === node.id && edge.source === defaultNode.id)
        );

        const connectedOutputs = nodes.value.filter(
          node => node.type === "output" && edges.value.some(edge => edge.target === defaultNode.id && edge.source === node.id)
        );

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
            inputConsumption: node.data?.consumption || 0,
            inputUnit: node.data?.unit || 1,
            XLocation: node.position.x,
            YLocation: node.position.y
          })),
          outputNodes: connectedInputs.map(node => ({
            outputType: node.data?.output || 1,
            outputConsumption: node.data?.amount || 0,
            outputName: node.data?.label || "",
            outputUnit: node.data?.unit || 1,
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
    if (typeId === "2" || typeId === "0") {
      key = `flowChart_${projectId}_${typeId}`;
    } else {
      key = `flowChart_${projectId}_${typeId}_${id}`;
    }
    localStorage.setItem(key, JSON.stringify(flowChartData));
    ElMessage({
      type: "success",
      message: "保存成功！"
    });
  } catch (error) {
    console.error("保存流程图数据到 localStorage 失败:", error);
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
const handleBack = async () => {
  console.log("开始处理返回操作");

  // 如果正在处理数据，等待处理完成
  if (isDataProcessing.value) {
    console.log("等待数据处理完成...");
    await new Promise(resolve => {
      const unwatch = watch(isDataProcessing, newVal => {
        if (!newVal) {
          unwatch();
          resolve(true);
        }
      });
    });
  }

  // 确保状态清理完成
  isComponentMounted.value = false;
  nodes.value = [];
  edges.value = [];
  await nextTick();

  // 根据 typeId 判断返回到哪个页面
  const path = typeId === "2" ? "productIndex" : "materialIndex";
  router.push(`/lca/inventory/${path}/${projectId}`);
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

  handleAllocationData(); // 在组件挂载时调用处理分配数据的方法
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
    if (route.name === "processFlow") {
      init();
    }
  }
);

// 添加数字验证方法
const validateNumber = (field: string, formData: any) => {
  if (isNaN(Number(formData[field]))) {
    formData[field] = formData[field].replace(/[^0-9.]/g, "");
  }
  // 移除开头的零
  formData[field] = formData[field].replace(/^0+(?=\d)/, "");
};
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
