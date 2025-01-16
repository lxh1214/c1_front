<!-- <template>
  <div class="card content-box">
    <span class="text"> 我是工艺流程页 🍓🍇🍈🍉</span>
    <span class="text">params:{{ productName }}</span>
    <span class="text">工艺流程名称: {{ processNames.join(", ") }}</span>
  </div>
</template>

<script setup lang="ts" name="useTreeFilter">
import { processList, productList } from "@/assets/mock/mockData";
import { computed } from "vue";
import { useRoute } from "vue-router";
// 获取当前路由参数
const route = useRoute();
const productId = route.params.id as string;

// 获取对应产品信息
const product = computed(() => productList.value.find(item => item.id === productId));

// 获取产品名称
const productName = computed(() => product.value?.productName || "未知产品");

// 获取工艺名称列表
const processNames = computed(() => {
  if (!product.value || !product.value.processIds) {
    return []; // 如果产品不存在或没有工艺流程 ID，返回空数组
  }

  return product.value.processIds
    .map(processId => {
      // 根据工艺 ID 查找对应的工艺
      const process = processList.value.find(item => item.processId === `GX00${processId}`); // 假设工艺 ID 格式是 "GX00X"
      return process?.processName || "未知工艺";
    })
    .filter((name): name is string => !!name); // 过滤掉 undefined 和空值
});
</script> -->
<template>
  <div style="height: 100vh">
    <button @click="openModal">添加节点</button>

    <!-- 弹出窗口 -->
    <div v-if="isModalOpen" class="modal">
      <div class="modal-content">
        <h4>请选择工艺流程</h4>
        <!-- <select v-model="selectedNodeType">
          <option value="折弯">折弯</option>
          <option value="焊接">焊接</option>
        </select> -->
        <el-form-item label="所需设备">
          <el-select v-model="selectedNodeType" placeholder="请选择" clearable append-to-body>
            <el-option v-for="item in processList" :key="item.id" :label="item.processName" :value="item.processName || ''" />
          </el-select>
        </el-form-item>
        <button @click="addNode">确定</button>
        <button @click="closeModal">取消</button>
      </div>
    </div>

    <VueFlow
      v-model:nodes="nodes"
      v-model:edges="edges"
      fit-view-on-init
      class="confirm-flow"
      :default-zoom="1.5"
      :min-zoom="0.2"
      :max-zoom="4"
    >
      <Background color="#3eaea4" />
      <MiniMap />
      <Controls />
    </VueFlow>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { VueFlow, type Node, type Edge } from "@vue-flow/core";
import { Background } from "@vue-flow/background";
// import { MiniMap } from "@vue-flow/minimap";
// import { Controls } from "@vue-flow/controls";
import { processList, productList } from "@/assets/mock/mockData";
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const productId = route.params.id as string;

// 获取对应产品信息
const product = computed(() => productList.value.find(item => item.id === productId));

// 获取产品名称
// const productName = computed(() => product.value?.productName || "未知产品");

// 获取工艺名称列表
const processNames = computed(() => {
  if (!product.value || !product.value.processIds) {
    return [];
  }

  return product.value.processIds
    .map(processId => {
      // 根据工艺 ID 查找对应的工艺
      const process = processList.value.find(item => item.processId === `GX00${processId}`); // 假设工艺 ID 格式是 "GX00X"
      return process?.processName || "未知工艺";
    })
    .filter((name): name is string => !!name);
});

// 节点和边的状态
const nodes = ref<Node[]>([]); // 初始化为空
const edges = ref<Edge[]>([]); // 初始化为空

// 自动初始化节点和连线
const initializeNodesAndEdges = () => {
  const newNodes: Node[] = processNames.value.map((name, index) => ({
    id: (index + 1).toString(), // 节点 ID 从 1 开始
    label: name, // 使用工艺名称作为节点名称
    position: { x: 250, y: index * 100 } // 节点垂直排列
  }));

  const newEdges: Edge[] = processNames.value
    .slice(0, -1) // 不包括最后一个节点
    .map((_, index) => ({
      id: `e${index + 1}-${index + 2}`, // 连线 ID
      source: (index + 1).toString(), // 当前节点 ID
      target: (index + 2).toString() // 下一个节点 ID
    }));

  nodes.value = newNodes; // 更新节点
  edges.value = newEdges; // 更新连线
};

// 动态添加新节点的函数
const isModalOpen = ref(false); // 控制模态框显示
const selectedNodeType = ref(""); // 存储选择的节点类型

const openModal = () => {
  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  selectedNodeType.value = ""; // 清空选择
};

const addNode = () => {
  if (!selectedNodeType.value) {
    alert("请选择工序");
    return;
  }

  // 找到 ID 最大的节点
  const maxNode = nodes.value.reduce((max, node) => (parseInt(node.id) > parseInt(max.id) ? node : max), nodes.value[0]);

  // 获取当前最大 ID 并生成新的 ID
  const newNodeId = (parseInt(maxNode.id) + 1).toString();

  // 计算新节点的位置（在当前最大节点的正下方）
  const newNodePosition = {
    x: maxNode.position.x,
    y: maxNode.position.y + 100
  };

  // 创建新节点
  const newNode: Node = {
    id: newNodeId,
    label: selectedNodeType.value, // 使用选择的节点类型作为名称
    position: newNodePosition
  };

  // 添加新节点到节点数组
  nodes.value.push(newNode);

  // 创建普通边，连接新节点与 ID 最大的节点
  const newEdge: Edge = {
    id: `e${maxNode.id}-${newNodeId}`,
    source: maxNode.id,
    target: newNodeId
  };

  // 添加新边到边数组
  edges.value.push(newEdge);

  // 关闭模态框
  closeModal();
};

// 页面加载时初始化节点和连线
onMounted(() => {
  initializeNodesAndEdges();
});
</script>

<style scoped>
/* 简单的模态框样式 */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999; /* 确保弹窗在最上层 */
}

.modal-content {
  background: white;
  padding: 20px;
  border-radius: 5px;
  width: 300px;
  text-align: center;
  z-index: 10000; /* 确保内容在弹窗背景之上 */
}

select {
  width: 100%;
  padding: 8px;
  margin: 10px 0;
  border: 1px solid #ccc;
  border-radius: 4px;
}

button {
  padding: 8px 12px;
  margin: 5px;
  border: none;
  background-color: #009688;
  color: white;
  cursor: pointer;
  border-radius: 4px;
}

button:hover {
  background-color: #009688;
}

.modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 1000;
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  width: 400px;
  max-width: 90%;
  height: auto;
}
</style>
