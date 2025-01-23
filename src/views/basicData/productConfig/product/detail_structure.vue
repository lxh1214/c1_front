/** * 该代码用于描述产品的结构信息 */
<template>
  <div style="height: 100vh; position: relative">
    <!-- 原有界面内容 -->
    <div style="height: 100%; position: relative">
      <button @click="openModal_Add">添加节点</button>
      <button @click="openModal_Del">删除节点</button>
      <!-- 弹出添加窗口 -->
      <div v-if="isModalAddOpen" class="modal">
        <div class="modal-content">
          <h4>请选择材料</h4>
          <el-form-item label="所需材料">
            <el-select v-model="selectedNodeType" placeholder="请选择" clearable append-to-body>
              <el-option
                v-for="item in materialList"
                :key="item.id"
                :label="item.materialName"
                :value="item.materialName || ''"
              />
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
      <p><strong>名称：</strong>{{ productName }}</p>
      <p><strong>供应来源：</strong>{{ productFrom }}</p>
      <button
        v-if="isEditButtonVisible"
        style="
          margin-top: 20px;
          padding: 8px 12px;
          border: none;
          background-color: #009688;
          color: white;
          cursor: pointer;
          border-radius: 4px;
        "
      >
        查看详情
      </button>
      <button
        v-if="isEditButtonVisible && isButtonEnabled"
        style="
          margin-top: 20px;
          padding: 8px 12px;
          border: none;
          background-color: #009688;
          color: white;
          cursor: not-allowed;
          border-radius: 4px;
        "
      >
        展开结构信息
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, watchEffect } from "vue";
import { VueFlow, type Node, type Edge } from "@vue-flow/core";
import { Background } from "@vue-flow/background";
import { productTree, materialList, productList } from "@/assets/mock/mockData";
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const productId = route.params.id as string;
const productName = ref("产品名称");
const productFrom = ref("供应来源");
const isEditButtonVisible = ref(false); // 控制“编辑”按钮显示状态的变化
const isButtonEnabled = ref(false); // 控制“编辑”按钮显示状态的变化
// 根据productID找到对应的产品
const product = computed(() => productList.value.find(item => item.productId === productId));
// 根据产品的treeId找到对应的树
const tree = computed(() => productTree.value.find(item => item.id === product.value?.treeId));
type TreeType = typeof tree;
// 产品名称
const rootname = computed(() => product.value?.productName);
// 节点和边的状态
const nodes = ref<Node[]>([]); // 初始化为空
const edges = ref<Edge[]>([]); // 初始化为空
// 动态添加新节点的函数
const isModalAddOpen = ref(false); // 添加框
const isModalDelOpen = ref(false); // 删除框显示
const selectedNodeType = ref(""); // 存储选择的节点类型

//根据id返回材料列表中对应材料的下标
function findMaterialIndexById(id: string | undefined) {
  return materialList.value.findIndex(material => material.id === id);
}

// 节点点击事件：更新右侧信息
function onNodeClick(node: any) {
  productName.value = node.node.label;
  let temp = node.node.data.materialID;
  if (temp === "-1") {
    productFrom.value = "产品";
    return;
  }
  if (materialList.value[findMaterialIndexById(temp)].sourceType === 1) {
    productFrom.value = "自制";
    isButtonEnabled.value = true;
  } else {
    productFrom.value = "外购";
    isButtonEnabled.value = false;
  }
}

//遍历树
function traverseProductTree(tree: TreeType) {
  const queue = []; // 用于存储待处理节点
  const result = []; // 存储遍历结果

  // 将根节点加入队列
  if (tree.value?.tree) {
    queue.push(tree.value?.tree);
  }

  // 循环处理队列中的节点
  while (queue.length > 0) {
    const currentNode: any = queue.shift(); // 取出队首节点
    result.push(currentNode?.index); // 保存当前节点的 index

    // 如果有子节点，将子节点加入队列
    if (currentNode?.children) {
      queue.push(...currentNode.children);
    }
  }
  return result; // 返回层次遍历结果
}

// 提取父子关系，并用index对表示
function getParentChildPairs(node: any, parentIndex = null) {
  const pairs = [];
  if (parentIndex !== null) {
    pairs.push([parentIndex, node.index]);
  }
  if (node.children) {
    node.children.forEach((child: any) => {
      pairs.push(...getParentChildPairs(child, node.index));
    });
  }
  return pairs;
}

/**
 * 获取坐标对，用于美化树的展示
 */
function generateTreeCoordinates(tree: TreeType, rootX = 100, rootY = 100, horizontalSpacing = 200, verticalSpacing = 200) {
  const queue = []; // 用于存储待处理节点
  const result = []; // 存储节点及其坐标信息

  // 将根节点加入队列
  if (tree.value?.tree) {
    queue.push({ node: tree.value.tree, x: rootX, y: rootY });
  }

  // 循环处理队列中的节点
  while (queue.length > 0) {
    const item = queue.shift(); // 取出队首节点
    if (!item) continue;
    const { node, x, y } = item;
    result.push({ id: node.index, x, y }); // 保存当前节点的坐标信息

    // 如果有子节点，计算子节点坐标并加入队列
    if (node.children && node.children.length > 0) {
      const totalWidth = (node.children.length - 1) * horizontalSpacing; // 计算总宽度
      let offsetX = -totalWidth / 2; // 子节点水平偏移的起点

      node.children.forEach(child => {
        queue.push({ node: child, x: x + offsetX, y: y + verticalSpacing });
        offsetX += horizontalSpacing; // 更新水平偏移
      });
    }
  }

  return result; // 返回节点及其坐标信息
}

/**
 * 父子关系对信息
 */
const parentChildPairs = computed(() => {
  if (!tree.value?.tree) {
    return [];
  }
  return getParentChildPairs(tree.value.tree);
});

/**
 * 初始化节点和连线
 */
const initializeNodesAndEdges = () => {
  // 注册树中提到的所有材料
  // 使用层次遍历获取所有index序号
  const leaves = traverseProductTree(tree).slice(1);
  console.log(leaves);
  // 获取节点绘制坐标
  let coordinate = generateTreeCoordinates(tree);
  // 根据序号绘制所有结点
  const newNodes: (Node & { selected?: boolean })[] = leaves.map((nodeid, index) => ({
    id: (index + 2).toString(), // 节点 ID 从 2 开始
    label: materialList.value[findMaterialIndexById(nodeid)].materialName, // 使用物品名称作为节点名称
    position: { x: coordinate[index + 1].x, y: coordinate[index + 1].y }, // 节点垂直排列
    data: { selected: false, materialID: nodeid },
    style: {
      background: "#fff"
    },
    type: "output"
  }));
  nodes.value = newNodes; // 更新节点
  // 在newNodes上方插入产品节点
  // 创建新节点
  const newNode: Node & { selected?: boolean } = {
    id: "1",
    label: rootname.value, // 使用选择的节点类型作为名称
    position: { x: coordinate[0].x, y: coordinate[0].y },
    style: { background: "#fff" },
    data: { selected: false, materialID: "-1" },
    type: "structureNode"
  };
  // 添加新节点到节点数组
  nodes.value.unshift(newNode);

  //根据index对获得id对
  // 用于查找 materialID 对应的所有 id
  const materialToIdsMap = nodes.value.reduce((map: Record<string, string[]>, node) => {
    if (!map[node.data.materialID]) {
      map[node.data.materialID] = [];
    }
    map[node.data.materialID].push(node.id);
    return map;
  }, {});
  // 生成 id 对
  const idPairs: [string, string][] = [];
  parentChildPairs.value.forEach(([parentMaterialID, childMaterialID]) => {
    const parentIds = materialToIdsMap[parentMaterialID] || [];
    const childIds = materialToIdsMap[childMaterialID] || [];
    parentIds.forEach(parentId => {
      childIds.forEach(childId => {
        idPairs.push([parentId, childId]);
      });
    });
  });

  const newEdges = idPairs.map(([source, target], index) => ({
    id: `e${index + 1}`, // 连线 ID，格式可以按需调整
    source: source, // 源节点 ID
    target: target // 目标节点 ID
  }));

  // 更新 edges.value
  edges.value = newEdges;
};

/**
 * 实现点击节点变色，点击空白部分重置
 */
watchEffect(() => {
  let temp = true; // 初始化 temp 为 true
  nodes.value.forEach(node => {
    if (typeof node.style === "object") {
      node.style.background = (node as Node & { selected?: boolean }).selected ? "#ccc" : "#fff"; // 动态更新背景色
    }
    if ((node as Node & { selected?: boolean }).selected) {
      temp = false; // 如果有一个节点的 selected 为 true，则 temp 设为 false
    }
  });
  isEditButtonVisible.value = !temp; // 更新 isEditButtonVisible 的值
  if (!isEditButtonVisible.value) {
    productName.value = "";
    productFrom.value = "";
  }
});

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

/**
 * 添加节点
 */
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

  // // 创建普通边，连接新节点与 ID 最大的节点
  // const newEdge: Edge = {
  //   id: `e${maxNode.id}-${newNodeId}`,
  //   source: maxNode.id,
  //   target: newNodeId
  // };

  // // 添加新边到边数组
  // edges.value.push(newEdge);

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
