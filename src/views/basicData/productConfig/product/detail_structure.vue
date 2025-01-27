/** * 该代码用于描述产品的结构信息 */
<template>
  <div style="position: relative; height: 100vh">
    <!-- 原有界面内容 -->
    <div style="position: relative; height: 100%">
      <button @click="openInputWindow">添加节点</button>
      <button @click="openModal_Del">删除节点</button>
      <!-- 添加窗口 -->
      <!-- <div v-if="isModalAddOpen" class="modal">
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
      </div> -->
      <Structure_Input ref="InputWindowRef" @node_add="handleNodeAdd"></Structure_Input>
      <Structure_Information ref="InformationWindowRef"></Structure_Information>
      <!-- 删除窗口 -->
      <div v-if="isModalDelOpen" class="modal">
        <div class="modal-content">
          <h4>确定要删除吗</h4>
          <button @click="deleteNode">确定</button>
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
        @connect-start="onConnect1"
        @connect="onConnect2"
      >
        <Background color="white" />
        <!-- #node后面的东西(这里是input)，使得后续节点type=input时使用该自定义节点，样式沿用input
        #node后面的东西(这里是input)，使得后续节点type=input时使用该自定义节点，样式沿用input
        若此处为#node-aaa="props"，则后续新建节点时type="aaa"，样式需要自己定义，名称为.vue-flow__node-aaa 
        productNode_homeMade里用到的组件样式（例如NodeToolbar）需要在这里定义（如vue-flow__node-toolbar）-->
        <template #node-productNode_homeMade="props">
          <productNode_homeMade :id="props.id" :data="props.data" @toolbar-action="handleToolbarAction" />
        </template>
        <template #node-productNode_outBuy="props">
          <productNode_outBuy :id="props.id" :data="props.data" @toolbar-action="handleToolbarAction" />
        </template>
      </VueFlow>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { VueFlow, type Node, type Edge, useVueFlow } from "@vue-flow/core";
import { Background } from "@vue-flow/background";
import { productTree, materialList, productList } from "@/assets/mock/mockData";
import { computed } from "vue";
import { useRoute } from "vue-router";
import productNode_homeMade from "@/views/proTable/components/productNode_homeMade.vue";
import productNode_outBuy from "@/views/proTable/components/productNode_outBuy.vue";
import Structure_Input from "./components/structure_Input.vue";
import Structure_Information from "./components/structure_Information.vue";
import { ElMessage, ElMessageBox } from "element-plus";
const { addEdges } = useVueFlow();

const route = useRoute();
const productId = route.params.id as string;
// 根据productID找到对应的产品
const product = computed(() => productList.value.find(item => item.productId === productId));
// 根据产品的treeId找到对应的树
const tree = computed(() => productTree.value.find(item => item.id === product.value?.treeId));
// 根据tree填充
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
// 是否打开输入内容
const InputWindowRef = ref<InstanceType<typeof Structure_Input> | null>(null);
const InformationWindowRef = ref<InstanceType<typeof Structure_Information> | null>(null);

//根据id返回材料列表中对应材料的下标
function findMaterialIndexById(id: string | undefined) {
  return materialList.value.findIndex(material => material.id === id);
}

function hasCycle(id1: string, id2: string): boolean {
  const graph = new Map<string, string[]>();

  // 构建图的邻接表表示
  edges.value.forEach(edge => {
    if (!graph.has(edge.source)) {
      graph.set(edge.source, []);
    }
    graph.get(edge.source)!.push(edge.target);
  });

  // 添加新的边
  if (!graph.has(id1)) {
    graph.set(id1, []);
  }
  graph.get(id1)!.push(id2);

  const visited = new Set<string>();
  const stack = new Set<string>();

  function dfs(node: string): boolean {
    if (stack.has(node)) return true; // 如果节点在当前路径中，说明存在回路
    if (visited.has(node)) return false; // 如果节点已经访问过，且不在当前路径中，说明没有回路

    visited.add(node);
    stack.add(node);

    const neighbors = graph.get(node) || [];
    for (const neighbor of neighbors) {
      if (dfs(neighbor)) return true;
    }

    stack.delete(node); // 回溯时移除节点
    return false;
  }

  return dfs(id1);
}

function onConnect1(edge: any) {
  console.log("connected start:", edge);
}
function onConnect2(edge: any) {
  console.log("connected end:", edge);
  console.log(hasCycle(edge.source, edge.target));
  if (hasCycle(edge.source, edge.target)) {
    ElMessage({
      type: "warning",
      message: "不能添加环路!"
    });
    return;
  }
  addEdges(edge);
}

// 节点点击事件：更新右侧信息
function onNodeClick(node: any) {
  console.log(node);
  console.log(edges.value);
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
      const totalHeight = (node.children.length - 1) * verticalSpacing; // 计算总高度
      let offsetY = -totalHeight / 2; // 子节点垂直偏移的起点

      node.children.forEach(child => {
        queue.push({ node: child, x: x + horizontalSpacing, y: y + offsetY });
        offsetY += verticalSpacing; // 更新垂直偏移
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
  // 获取节点绘制坐标
  let coordinate = generateTreeCoordinates(tree);
  // 根据序号绘制所有结点
  const newNodes: (Node & { selected?: boolean })[] = leaves.map((nodeid, index) => {
    const materialIndex = findMaterialIndexById(nodeid);
    const material = materialList.value[materialIndex];
    return {
      id: (index + 2).toString(), // 节点 ID 从 2 开始
      position: { x: coordinate[index + 1].x, y: coordinate[index + 1].y }, // 节点垂直排列
      data: {
        selected: false,
        materialID: nodeid,
        label: material.materialName
      },
      style: {
        background: "#fff"
      },
      type: "productNode_homeMade"
    };
  });
  nodes.value = newNodes; // 更新节点
  // 在newNodes上方插入产品节点
  // 创建新节点
  const newNode: Node & { selected?: boolean } = {
    id: "1",
    position: { x: coordinate[0].x, y: coordinate[0].y },
    style: { background: "#fff" },
    data: { selected: false, materialID: "-1", label: rootname.value },
    type: "productNode_outBuy"
  };
  // 添加新节点到节点数组
  nodes.value.unshift(newNode);
  console.log(nodes.value);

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

// const openModal_Add = () => {
//   isModalAddOpen.value = true;
// };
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
const addNode = (id: string) => {
  // 找到 ID 最大的节点
  const maxNode = nodes.value.reduce((max, node) => (parseInt(node.id) > parseInt(max.id) ? node : max), nodes.value[0]);
  // 获取当前最大 ID 并生成新的 ID
  const newNodeId = (parseInt(maxNode.id) + 1).toString();
  // 计算新节点的位置（在当前最大节点的正下方）
  const newNodePosition = {
    x: maxNode.position.x + 100,
    y: maxNode.position.y
  };
  //获取名称
  const materialIndex = findMaterialIndexById(id);
  const material = materialList.value[materialIndex];
  // 创建新节点
  const newNode: Node = {
    id: newNodeId,
    label: selectedNodeType.value, // 使用选择的节点类型作为名称
    position: newNodePosition,
    style: { background: "#fff" },
    data: { selected: false, materialID: id, label: material.materialName },
    type: "productNode_homeMade"
  };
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

const deleteNode = () => {
  // 找到要删除的节点
  console.log(nodes.value);
  const selectedNode = nodes.value.find(node => node.selected);
  if (!selectedNode) {
    ElMessage({
      type: "warning",
      message: "请选择一个物料!"
    });
    return;
  }
  let id = selectedNode.id;
  if (selectedNode.id == "1") {
    ElMessage({
      type: "warning",
      message: "产品节点不能删除!"
    });
    return;
  }
  const nodeIndex = nodes.value.findIndex(node => node.id === id);
  // 删除节点
  nodes.value.splice(nodeIndex, 1);
  // 删除与该节点相关的边
  edges.value = edges.value.filter(edge => edge.source !== id && edge.target !== id);
  // 关闭模态框
  closeDelModal();
};

// 页面加载时初始化节点和连线
onMounted(() => {
  initializeNodesAndEdges();
});

/**
 * 打开输入内容函数，将已加入的内容输入
 */
const openInputWindow = () => {
  const leaves = traverseProductTree(tree).slice(1) as string[];
  if (InputWindowRef.value) {
    InputWindowRef.value.openDialog({ leaves });
  }
};
const openInformWindow = (nodeid: string) => {
  if (InformationWindowRef.value && nodeid !== "-1") {
    InformationWindowRef.value.openDialog(nodeid);
  }
};

/**
 * 按下toolBar按钮的处理函数
 */
const handleToolbarAction = (action: string, materialId: string) => {
  if (action === "详情") openInformWindow(materialId);
  else {
    ElMessageBox.confirm("是否删除所选项?", "温馨提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      draggable: true
    }).then(() => {
      deleteNode(); // 调用删除逻辑
      ElMessage({
        type: "success",
        message: "删除成功!"
      });
    });
  }
};
/**
 * 处理structure_Input传过来的值
 */
const handleNodeAdd = (selectedItems1: any[], selectedItems2: any[]) => {
  if (selectedItems1.length === 1) addNode(selectedItems1[0].id);
  if (selectedItems2.length === 1) addNode(selectedItems2[0].id);
  // 在这里处理传递过来的值
};
</script>

<style>
.modal {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: rgb(0 0 0 / 50%);
}
.modal-content {
  width: 400px;
  max-width: 90%;
  z-index: 9999;
  padding: 20px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgb(0 0 0 / 10%);
}
select {
  width: 100%;
  z-index: 10000;
  padding: 8px;
  margin: 10px 0;
  border: 1px solid #cccccc;
  border-radius: 4px;
}
button {
  padding: 8px 12px;
  margin: 5px;
  color: white;
  cursor: pointer;
  background-color: #009688;
  border: none;
  border-radius: 4px;
}
button:hover {
  background-color: #009688;
}
.customNode {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100px;
  height: 50px;
  cursor: pointer;
  border: 1px solid #cccccc;
  border-radius: 4px;
}
.customNode.selected {
  color: white;
  background-color: #4caf50;
}
.vue-flow__node-toolbar {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  background-color: #2d3748;
  padding: 8px;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
}

.vue-flow__node-toolbar button {
  background: #4a5568;
  color: white;
  border: none;
  padding: 0.5rem 0.5rem;
  border-radius: 8px;
  cursor: pointer;
}
.vue-flow__node-toolbar button.selected {
  background: #2563eb;
}

.vue-flow__node-toolbar button:hover {
  background: #2563eb;
}

.vue-flow__node-productNode_homeMade {
  padding: 20px 24px;
  color: #009688;
  background: #e6f5f3;
  border: 1px solid #009688;
  border-radius: 4px;
  box-shadow: 0 0 10px rgb(0 0 0 / 20%);
}
.vue-flow__node-productNode_homeMade.selected {
  border: 1px solid red;
}
.vue-flow__node-productNode_outBuy {
  padding: 20px 24px;
  color: #009688;
  background: #e6f5f3;
  border: 1px solid #009688;
  border-radius: 4px;
  box-shadow: 0 0 10px rgb(0 0 0 / 20%);
}
.vue-flow__node-productNode_outBuy.selected {
  border: 1px solid red;
}
</style>
