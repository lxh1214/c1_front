/** * 该代码用于描述产品的结构信息 */
<template>
  <div style="position: relative; height: calc(73vh)">
    <div class="header">
      <button class="back-button" @click="back">返回</button>
      <span class="title">产品结构建模 / {{ rootname }}</span>
      <div class="header-buttons">
        <el-button type="primary" link :icon="CirclePlus" @click="openInputWindow">添加节点</el-button>
        <el-button type="primary" link :icon="Document" @click="saveModel">保存</el-button>
      </div>
    </div>
    <!-- 原有界面内容 -->
    <div style="position: relative; height: 100%">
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
        <template #node-productNode_outBuy1="props">
          <productNode_outBuy1 :id="props.id" :data="props.data" @toolbar-action="handleToolbarAction" />
        </template>
        <template #edge-button="buttonEdgeProps">
          <EdgeWithButton
            :id="buttonEdgeProps.id"
            :source-x="buttonEdgeProps.sourceX"
            :source-y="buttonEdgeProps.sourceY"
            :target-x="buttonEdgeProps.targetX"
            :target-y="buttonEdgeProps.targetY"
            :source-position="buttonEdgeProps.sourcePosition"
            :target-position="buttonEdgeProps.targetPosition"
            :marker-end="buttonEdgeProps.markerEnd"
            :style="buttonEdgeProps.style"
          />
        </template>
      </VueFlow>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { VueFlow, type Node, type Edge, useVueFlow, MarkerType } from "@vue-flow/core";
import { Background } from "@vue-flow/background";
import { Product, ProductTree } from "@/api/interface";
import { materialList } from "@/assets/mock/mockData";
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useTabsStore } from "@/stores/modules/tabs";
import productNode_homeMade from "@/views/proTable/components/productNode_homeMade.vue";
import productNode_outBuy from "@/views/proTable/components/productNode_outBuy.vue";
import productNode_outBuy1 from "@/views/proTable/components/productNode_outbuy1.vue";
import Structure_Input from "./components/structure_Input.vue";
import Structure_Information from "./components/structure_Information.vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { CirclePlus, Document } from "@element-plus/icons-vue";
import { getProductListData, getProductTreeData, setProductTreeData } from "@/utils/localStorageHandler";
import EdgeWithButton from "./components/EdgeWithButton.vue";
const { addEdges } = useVueFlow();

const route = useRoute();
/**当前分析的产品id */
const productId = route.params.id as string;
/**实际使用的产品列表 */
const fetchedProductList = ref<Partial<Product.ResProduct>[]>([]);
// 对应分析的产品
const product = computed(() => fetchedProductList.value.find(item => item.id === productId));
/**实际使用的产品分析树列表 */
const fetchedproductTree = ref<Partial<ProductTree.ResProduct_Tree>[]>([]);
/**产品结构树 */
const tree = computed(() => fetchedproductTree.value.find(item => item.id === product.value?.treeId));
// type TreeType = typeof tree;
/**产品名称 */
const rootname = computed(() => product.value?.productName);
const nodes = ref<Node[]>([]);
const edges = ref<Edge[]>([]);
// 动态添加新节点的函数
const isModalAddOpen = ref(false); // 添加框
const isModalDelOpen = ref(false); // 删除框显示
const selectedNodeType = ref(""); // 存储选择的节点类型

const InputWindowRef = ref<InstanceType<typeof Structure_Input> | null>(null);
const InformationWindowRef = ref<InstanceType<typeof Structure_Information> | null>(null);
const tabStore = useTabsStore();

/**
 * 返回材料在MateriaList中的下标
 * @param id 材料id
 */
function findMaterialIndexById(id: string | undefined) {
  return materialList.value.findIndex(material => material.id === id);
}

onMounted(() => {
  // 获取产品
  fetchedProductList.value = getProductListData();
  fetchedproductTree.value = getProductTreeData();
  initializeNodesAndEdges();
});

/**返回主界面 */
const back = () => {
  // 判断该标签页是否固定
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  // router.push({
  //   path: "/basicData/productConfig/product"
  // });
};

/**
 * 查询是否有环路
 * @param id1 起点
 * @param id2 终点
 */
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

/**
 * 边连接前触发函数
 * @param edge 添加的边
 */
function onConnect1(edge: any) {
  console.log("connected start:", edge);
}
/**
 * 边连接后触发函数
 * @param edge 添加的边
 */
function onConnect2(edge: any) {
  if (hasCycle(edge.source, edge.target)) {
    ElMessage({
      type: "warning",
      message: "不能添加环路!"
    });
    return;
  }
  addEdges(edge);
  console.log(edge.source, edge.target);
}

/**
 * 节点点击事件
 * @param node 点击节点内容
 */
function onNodeClick(node: any) {
  console.log(node);
}

/**
 * 通过层序遍历所有节点，返回materialID数组
 * @param tree 树
 */
function traverseNodes() {
  const result = []; // 存储遍历结果
  console.log(nodes.value);
  if (nodes.value) {
    for (const node of nodes.value) {
      result.push(node.data.materialID);
    }
  }
  return result; // 返回层次遍历结果
}

/**
 * 通过材料id查询其对应node的
 * @param id 材料id
 */
const findNodeById = (id: string) => {
  return nodes.value.find(node => node.data.materialID === id);
};

/**向productTree中添加节点 */
function addTree_Node(materialIndex: string, x: number, y: number) {
  if (tree.value && tree.value.node) {
    tree.value.node.push({ index: materialIndex, position: { x: x, y: y } });
  }
}
/**向productTree中添加边 */
function addTree_Edge(source: string, target: string) {
  if (tree.value && tree.value.edge) {
    tree.value.edge.push({ source: source, target: target });
  }
}
/**获取所有边的起点和终点（材料id） */
const getMaterialST = () => {
  let result = [] as any;
  edges.value.forEach(edge => {
    let source_old = edge.source;
    let source_new = nodes.value.find(node => node.id === source_old)?.data.materialID;
    let target_old = edge.target;
    let target_new = nodes.value.find(node => node.id === target_old)?.data.materialID;
    result.push({ source: source_new, target: target_new });
  });
  return result;
};
/**获取所有点的信息（材料id） */
const getMaterialNode = () => {
  let result = [] as any;
  nodes.value.forEach(node => {
    let index = node.data.materialID;
    let x = node.position.x;
    let y = node.position.y;
    result.push({ index: index, position: { x: x, y: y } });
  });
  return result;
};
/**
 * 将新加入的边录入productTree中
 * @param newEdges 来自getMaterialST的结果
 */
const Edge_addCheck = (newEdges: { source: string; target: string }[]) => {
  // 检查tree中没有的内容
  newEdges.forEach(edge => {
    if (!tree.value?.edge?.some(e => e.source === edge.source && e.target === edge.target)) {
      addTree_Edge(edge.source, edge.target);
    }
  });
};
/**
 * 从productTree中去掉原先的点
 * @param newEdges 来自getMaterialST的结果
 */
const Edge_deleteCheck = (newEdges: { source: string; target: string }[]) => {
  // 遍历tree.value?.edge?并检测中是否有newEdges中没有的内容，如果有的话则去掉
  const edgesToRemove = tree.value?.edge?.filter(edge => {
    return !newEdges.some(newEdge => newEdge.source === edge.source && newEdge.target === edge.target);
  });

  edgesToRemove?.forEach(edge => {
    const index = tree.value?.edge?.indexOf(edge);
    if (index !== undefined && index !== -1) {
      tree.value?.edge?.splice(index, 1);
    }
  });
};
/**
 * 将新加入的节点录入productTree中
 */
const Node_addCheck = (newNodes: { index: string; position: { x: number; y: number } }[]) => {
  // 检查tree中没有的内容
  newNodes.forEach(node => {
    if (
      !tree.value?.node?.some(e => e.index === node.index && e.position.x === node.position.x && e.position.y === node.position.y)
    ) {
      addTree_Node(node.index, node.position.x, node.position.y);
    }
  });
};
/**
 * 从productTree中去掉原先的点
 */
const Node_deleteCheck = (newNodes: { index: string; position: { x: number; y: number } }[]) => {
  // 遍历tree.value?.node?并检测中是否有newNodes中没有的内容，如果有的话则去掉
  const nodesToRemove = tree.value?.node?.filter(node => {
    return !newNodes.some(
      newNode => newNode.index === node.index && newNode.position.x === node.position.x && newNode.position.y === node.position.y
    );
  });

  nodesToRemove?.forEach(node => {
    const index = tree.value?.node?.indexOf(node);
    if (index !== undefined && index !== -1) {
      tree.value?.node?.splice(index, 1);
    }
  });
};

/**
 * 初始化节点和连线
 */
const initializeNodesAndEdges = () => {
  // 注册树中提到的所有材料
  const newNodes: (Node & { selected?: boolean })[] =
    // 遍历树
    tree.value?.node?.map((unitnode, index) => {
      const materialIndex = findMaterialIndexById(unitnode.index);
      // 没找到，则产品节点
      if (unitnode.index === "-1") {
        return {
          id: (index + 1).toString(),
          position: { x: unitnode.position.x, y: unitnode.position.y }, // 节点垂直排列
          data: {
            selected: false,
            materialID: "-1",
            label: rootname.value,
            rootid: product.value?.id
          },
          style: {
            background: "#fff"
          },
          type: "productNode_outBuy"
        };
      } else {
        const material = materialList.value[materialIndex];
        let nodeType = "";
        if (material.sourceType === 1) nodeType = "productNode_homeMade";
        else nodeType = "productNode_outBuy1";
        return {
          id: (index + 1).toString(),
          position: { x: unitnode.position.x, y: unitnode.position.y }, // 节点垂直排列
          data: {
            selected: false,
            materialID: unitnode.index,
            label: material.materialName
          },
          style: {
            background: "#fff"
          },
          type: nodeType
        };
      }
    }) || [];
  nodes.value = newNodes; // 更新节点
  // 添加边
  const newEdges: Edge[] =
    tree.value?.edge?.map((unitnode, index) => {
      if (unitnode.source === "-1")
        return {
          id: (index + 1).toString(),
          source: "1",
          target: findNodeById(unitnode.target)?.id || "",
          type: "button",
          markerEnd: MarkerType.ArrowClosed
        };
      else {
        return {
          id: (index + 1).toString(),
          source: findNodeById(unitnode.source)?.id || "",
          target: findNodeById(unitnode.target)?.id || "",
          type: "button",
          markerEnd: MarkerType.ArrowClosed
        };
      }
    }) || [];
  // 更新 edges.value
  edges.value = newEdges;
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
  let nodeType = "";
  if (material.sourceType === 1) nodeType = "productNode_homeMade";
  else nodeType = "productNode_outBuy1";
  const newNode: Node = {
    id: newNodeId,
    label: selectedNodeType.value, // 使用选择的节点类型作为名称
    position: newNodePosition,
    style: { background: "#fff" },
    data: { selected: false, materialID: id, label: material.materialName },
    type: nodeType
  };
  nodes.value.push(newNode);
  closeAddModal();
};

const deleteNode = () => {
  // 找到要删除的节点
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

/**
 * 打开输入内容函数，将已加入的内容输入
 */
const openInputWindow = () => {
  let leaves = traverseNodes().filter(leaf => leaf !== "-1") as string[];
  if (InputWindowRef.value) {
    InputWindowRef.value.openDialog({ leaves });
  }
};
const openInformWindow = (nodeid: string, source: number) => {
  if (InformationWindowRef.value) {
    InformationWindowRef.value.openDialog(nodeid, source);
  }
};

/**
 * 按下toolBar按钮的处理函数
 */
const handleToolbarAction = (action: string, materialId: string, source: number) => {
  if (action === "详情") openInformWindow(materialId, source);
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

const saveModel = () => {
  Edge_addCheck(getMaterialST());
  Edge_deleteCheck(getMaterialST());
  Node_addCheck(getMaterialNode());
  Node_deleteCheck(getMaterialNode());
  setProductTreeData(fetchedproductTree.value);
  ElMessage({
    type: "success",
    message: "保存成功!"
  });
};
</script>

<style>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between; /* 左右分布 */
  padding: 10px 20px;
  background-color: #ffffff;
  border-bottom: 1px solid #dddddd;
  border-radius: 8px;
}
.header-buttons {
  display: flex;
  gap: 10px; /* 按钮之间的间距 */
  margin-left: auto; /* 将按钮推到最右侧 */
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
.vue-flow__node-productNode_outBuy1 {
  padding: 20px 24px;
  color: #009688;
  background: #e6f5f3;
  border: 1px solid #009688;
  border-radius: 4px;
  box-shadow: 0 0 10px rgb(0 0 0 / 20%);
}
.vue-flow__node-productNode_outBuy1.selected {
  border: 1px solid red;
}
</style>
