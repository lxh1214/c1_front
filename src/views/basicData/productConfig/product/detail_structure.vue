<template>
  <div style="height: 100vh; position: relative">
    <!-- 原有界面内容 -->
    <div style="height: 100%; position: relative">
      <button @click="openModal_Add">添加节点</button>
      <button @click="openModal_Del">删除节点</button>
      <!-- 弹出添加窗口 -->
      <div v-if="isModalAddOpen" class="modal">
        <div class="modal-content">
          <h4>请选择工艺流程</h4>
          <el-form-item label="所需设备">
            <el-select v-model="selectedNodeType" placeholder="请选择" clearable append-to-body>
              <el-option v-for="item in processList" :key="item.id" :label="item.processName" :value="item.processName || ''" />
            </el-select>
          </el-form-item>
          <button @click="addNode">确定</button>
          <button @click="closeAddModal">取消</button>
        </div>
      </div>
      <!-- 弹出删除窗口 -->
      <div v-if="isModalDelOpen" class="modal">
        <div class="modal-content">
          <h4>确定要删除吗</h4>
          <button @click="addNode">确定</button>
          <button @click="closeDelModal">取消</button>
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
        @node-click="onNodeClick"
      >
        <Background color="white" />
      </VueFlow>
    </div>

    <!-- 浮动白色界面 -->
    <div
      style="
        position: absolute;
        top: 0; /* 让白框从顶部开始 */
        right: 0;
        height: 72%; /* 保持高度 */
        width: 200px; /* 缩小宽度 */
        background-color: white;
        box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
        padding: 20px;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        justify-content: center;
        border-radius: 8px;
      "
    >
      <h3 style="margin-bottom: 10px">产品信息</h3>
      <p><strong>名称：</strong>示例产品名称</p>
      <p><strong>供应商：</strong>示例供应商</p>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, watchEffect } from "vue";
import { VueFlow, type Node, type Edge } from "@vue-flow/core";
import { Background } from "@vue-flow/background";
import { processList, productList } from "@/assets/mock/mockData";
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const productId = route.params.id as string;

// 获取对应产品信息
const product = computed(() => productList.value.find(item => item.id === productId));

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
function onNodeClick(node: any) {
  console.log("这个节点被点击了", node);
}
// 自动初始化节点和连线
const initializeNodesAndEdges = () => {
  const newNodes: Node[] = processNames.value.map((name, index) => ({
    id: (index + 1).toString(), // 节点 ID 从 1 开始
    label: name, // 使用工艺名称作为节点名称
    position: { x: 250, y: index * 100 }, // 节点垂直排列
    data: { selected: false },
    style: {
      background: "#fff"
    }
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
// 检测nodes节点的变化
// 使用 watchEffect 动态监听
watchEffect(() => {
  nodes.value.forEach(node => {
    node.style.background = node.selected ? "#ccc" : "#fff"; // 动态更新背景色
    // console.log(`节点 ${node.id} 的 selected 状态为 ${node.selected}，背景色变为 ${node.style.background}`);
  });
});

// 动态添加新节点的函数
const isModalAddOpen = ref(false); // 添加框
const isModalDelOpen = ref(false); // 删除框显示
const selectedNodeType = ref(""); // 存储选择的节点类型

const openModal_Add = () => {
  isModalAddOpen.value = true;
};
const openModal_Del = () => {
  isModalDelOpen.value = true;
};

const closeAddModal = () => {
  isModalAddOpen.value = false;
  selectedNodeType.value = ""; // 清空选择
};
const closeDelModal = () => {
  isModalDelOpen.value = false;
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
    position: newNodePosition,
    style: { background: "#fff" }
  };

  // 添加新节点到节点数组
  nodes.value.push(newNode);
  console.log(newNode);

  // 创建普通边，连接新节点与 ID 最大的节点
  const newEdge: Edge = {
    id: `e${maxNode.id}-${newNodeId}`,
    source: maxNode.id,
    target: newNodeId
  };

  // 添加新边到边数组
  edges.value.push(newEdge);

  // 关闭模态框
  closeAddModal();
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
.customNode {
  width: 100px;
  height: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 1px solid #ccc;
  border-radius: 4px;
  cursor: pointer;
}
.customNode.selected {
  background-color: #4caf50;
  color: white;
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
