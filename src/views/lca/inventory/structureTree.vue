<template>
  <div class="app-container" style="height: 100vh; display: flex; flex-direction: column">
    <!-- Header 区域 -->
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="(step, index) in steps" :key="index" :class="['step-box', { active: index === 0 }]">
          {{ step }}
        </div>
      </div>
      <button class="nav-button" @click="goToNextStep">下一步</button>
    </div>
    <!-- 主内容区域，分为左侧的侧边栏和右侧的主工作区 -->
    <div class="content" style="flex: 1; display: flex; overflow: hidden">
      <!-- 左侧侧边栏，占约1/5宽度 -->
      <aside class="sidebar">
        <div v-for="(memo, index) in memos" :key="index" class="memo-item">
          <!-- Name单独在顶部 -->
          <div class="memo-name">{{ memo.name }}</div>
          <!-- 下方分为左右两部分，Status在左，Button在右 -->
          <div class="memo-content">
            <div class="memo-status">{{ memo.status }}</div>
            <button class="memo-button" @click="handleMemo(memo)">{{ memo.button }}</button>
          </div>
        </div>
      </aside>
      <OutMaterial_Information ref="OutMaterialWindowRef" />

      <!-- 右侧主工作区 -->
      <div class="flow-container" style="flex: 1; position: relative; overflow: hidden">
        <!-- 可根据需求调整 Structure_Information 的位置 -->
        <Structure_Information ref="InformationWindowRef" />
        <!-- 删除模态框 -->
        <div v-if="isModalDelOpen" class="modal">
          <div class="modal-content">
            <h4>确定要删除吗</h4>
            <button @click="deleteNode">确定</button>
            <button @click="closeDelModal">取消</button>
          </div>
        </div>

        <!-- VueFlow 工作区域 -->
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
          style="height: 100%"
        >
          <Background color="white" />
          <!-- 自定义节点模板 -->
          <template #node-productNode_homeMade="props">
            <productNode_homeMade :id="props.id" :data="props.data" @toolbar-action="handleToolbarAction" />
          </template>
          <template #node-productNode_outBuy="props">
            <productNode_outBuy :id="props.id" :data="props.data" @toolbar-action="handleToolbarAction" />
          </template>
          <template #node-productNode_outBuy1="props">
            <productNode_outBuy1 :id="props.id" :data="props.data" @toolbar-action="handleToolbarAction" />
          </template>
        </VueFlow>
      </div>
    </div>
  </div>
</template>

<script lang="tsx" setup name="useProtable">
import { onMounted, ref } from "vue";
import { VueFlow, type Node, type Edge, useVueFlow } from "@vue-flow/core";
import { Background } from "@vue-flow/background";
import { productTree, materialList, productList, projectList, PCFrequestList, MPpairList } from "@/assets/mock/mockData";
import { computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import productNode_homeMade from "@/views/proTable/components/productNode_homeMade.vue";
import productNode_outBuy from "@/views/proTable/components/productNode_outBuy.vue";
import productNode_outBuy1 from "@/views/proTable/components/productNode_outbuy1.vue";
import Structure_Information from "./components/structure_Information.vue";
import { ElMessage, ElMessageBox } from "element-plus";
import OutMaterial_Information from "./components/outMaterial_Information.vue";
const { addEdges } = useVueFlow();
interface Memo {
  name: string;
  status: string;
  button: string;
  materialId: string;
}

const steps = ref(["外购部件PCF请求", "工艺流程建模"]);
const router = useRouter();
const route = useRoute();
/**当前指定的project编号 */
const currentProjectId = route.params.projectId;
const project = computed(() => projectList.value.find(item => item.id === currentProjectId));
/**项目对应产品 */
const product = computed(() => productList.value.find(item => item.id === project.value?.productId));
/**产品结构树 */
const tree = computed(() => productTree.value.find(item => item.id === product.value?.treeId));
/**产品名称 */
const rootname = computed(() => product.value?.productName);
console.log(PCFrequestList.value);
// const memos = ref([
//   { name: "Project", status: "Ongoing", button: "申请PCF" },
//   { name: "Deadline", status: "Upcoming", button: "申请PCF" },
//   { name: "Team", status: "Complete", button: "申请PCF" }
// ]);
const memos = ref<Memo[]>([]);

/**
 * 返回材料在MateriaList中的下标
 * @param id 材料id
 */
function findMaterialIndexById(id: string | undefined) {
  return materialList.value.findIndex(material => material.id === id);
}

/**获取所有外购产品并在左侧展示 */
let outMaterialList = [] as string[];
tree.value?.node?.map(unitnode => {
  if (unitnode.index !== "-1") {
    let materialIndex = findMaterialIndexById(unitnode.index);
    let material = materialList.value[materialIndex];
    // 判断是否是外购件
    if (material.sourceType === 2) {
      outMaterialList.push(unitnode.index);
      // 在项目中的outPCF中寻找该材料是否接受到PCF值
      let PCF = project.value!.outPCFs!.find(item => item.outMaterialID === unitnode.index);
      if (PCF?.status === 0)
        memos.value.push({
          name: material.materialName || "",
          status: "🧐未申请",
          button: "申请PCF",
          materialId: material.id || ""
        });
      else if (PCF?.status === 1)
        memos.value.push({
          name: material.materialName || "",
          status: "⏳正在审核",
          button: "取消申请",
          materialId: material.id || ""
        });
      else if (PCF?.status === 2)
        memos.value.push({
          name: material.materialName || "",
          status: "✅申请通过",
          button: "查看详情",
          materialId: material.id || ""
        });
      else
        memos.value.push({
          name: material.materialName || "",
          status: "❌申请失败",
          button: "重新申请",
          materialId: material.id || ""
        });
    }
  }
});

const nodes = ref<Node[]>([]);
const edges = ref<Edge[]>([]);
// 动态添加新节点的函数
const isModalDelOpen = ref(false); // 删除框显示
const selectedNodeType = ref(""); // 存储选择的节点类型
const InformationWindowRef = ref<InstanceType<typeof Structure_Information> | null>(null);
const OutMaterialWindowRef = ref<InstanceType<typeof OutMaterial_Information> | null>(null);

const goToPreviousStep = () => {
  router.push(`/lca/purposeScope/${currentProjectId}`);
};
/**下一步跳转 */
const goToNextStep = () => {
  router.push(`/lca/inventory/materialIndex/${currentProjectId}`);
};
/**管理按钮事件 */
function handleMemo(memo: any) {
  let PCF = project.value!.outPCFs!.find(item => item.outMaterialID === memo.materialId);
  if (!PCF) {
    ElMessage({
      type: "error",
      message: "系统错误!"
    });
    return;
  } else if (PCF.status === 0 || PCF.status === 3) {
    // 显示按钮所在的memo信息（可以在控制台中查看，或者做其他操作）
    let maxId = PCFrequestList.value.reduce((max, item) => Math.max(max, parseInt(item.id as string)), 0);
    let newId = (maxId + 1).toString();
    let userName = project.value?.userName;
    // 获取MPpair信息
    let MP = MPpairList.value.find(node => node.materialId === memo.materialId)!;
    PCFrequestList.value.push({
      id: newId,
      startUser: userName,
      endUser: "user",
      projectId: "1",
      MPpairId: MP.id,
      requestTime: "2022-01-01"
    });
    // 修改按钮状态
    let temp = memos.value.find(item => item.materialId === memo.materialId);
    if (temp) {
      temp.button = "取消申请";
      temp.status = "⏳正在审核";
    }
    let PCF = project.value!.outPCFs!.find(item => item.outMaterialID === memo.materialId)!;
    PCF.status = 1;
    ElMessage({
      type: "success",
      message: "申请成功!"
    });
    return;
  } else if (PCF.status === 1) {
    ElMessageBox.confirm("是否撤销申请?", "温馨提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
      draggable: true
    }).then(() => {
      // 删除申请记录
      let MP = MPpairList.value.find(node => node.materialId === memo.materialId)!;
      PCFrequestList.value = PCFrequestList.value.filter(
        item => !(item.projectId === currentProjectId && item.MPpairId === MP.id)
      );
      //修改project状态
      let PCF = project.value!.outPCFs!.find(item => item.outMaterialID === memo.materialId)!;
      PCF.status = 0;
      // 修改按钮状态
      let temp = memos.value.find(item => item.materialId === memo.materialId);
      if (temp) {
        temp.button = "申请PCF";
        temp.status = "🧐未申请";
      }
      ElMessage({
        type: "success",
        message: "撤销成功!"
      });
      console.log(PCFrequestList.value);
    });
  } else if (PCF.status === 2) {
    openOutMaterialWindow(PCF);
  }
}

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
 * 通过材料id查询其对应node的
 * @param id 材料id
 */
const findNodeById = (id: string) => {
  return nodes.value.find(node => node.data.materialID === id);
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
          target: findNodeById(unitnode.target)?.id || ""
        };
      else {
        return {
          id: (index + 1).toString(),
          source: findNodeById(unitnode.source)?.id || "",
          target: findNodeById(unitnode.target)?.id || ""
        };
      }
    }) || [];
  // 更新 edges.value
  edges.value = newEdges;
};

const closeDelModal = () => {
  isModalDelOpen.value = false;
  selectedNodeType.value = ""; // 清空选择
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

// 页面加载时初始化节点和连线
onMounted(() => {
  initializeNodesAndEdges();
});
const openInformWindow = (nodeid: string, source: number) => {
  if (InformationWindowRef.value) {
    InformationWindowRef.value.openDialog(nodeid, source);
  }
};
const openOutMaterialWindow = (PCF: any) => {
  if (OutMaterialWindowRef.value) {
    OutMaterialWindowRef.value.openDialog(PCF);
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
</script>

<style lang="scss">
.sidebar {
  width: 20%;
  min-width: 180px;
  max-width: 300px;
  border-right: 1px solid #e0e0e0;
  padding: 20px;
  box-sizing: border-box;
  background-color: #f4f6f8;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 15px;
  overflow-y: auto;
}

/* 侧边栏卡片内容 */
.sidebar .memo-item {
  padding: 12px 16px;
  background-color: #ffffff;
  border-radius: 8px;
  border: 1px solid #ddd;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: background-color 0.3s;
  margin-bottom: 3px; /* 每个条目之间的间隔 */
}

.sidebar .memo-item:hover {
  background-color: #e6f5f3;
}
.sidebar .memo-name {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 10px; /* Name与下方内容的间隔 */
}

.sidebar .memo-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sidebar .memo-status {
  flex: 1;
  padding-right: 10px;
  font-size: 14px;
}

.sidebar .memo-button {
  padding: 6px 12px;
  background-color: #009688;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.sidebar .memo-button:hover {
  background-color: #007d6a;
}

.flow-container {
  flex: 1;
  position: relative;
  overflow: hidden;
}
.steps-container {
  display: flex;
  justify-content: space-between;
  width: 80%;
  padding: 0 20px;
}

.step-box {
  position: relative;
  flex: 1;
  padding: 15px 10px;
  margin: 0 10px;
  text-align: center;
  cursor: pointer;
  background-color: #f9f9f9;
  border: 1px solid #dcdcdc;
  border-radius: 5px;
  transition: all 0.3s;
}

// 激活状态
.step-box.active {
  font-weight: bold;
  color: #009688;
  background-color: #e6f5f3;
  border-color: #009688;
}

// 步骤框之间的箭头
.step-box::after {
  position: absolute;
  top: 50%;
  right: -20px;
  font-size: 20px;
  color: #009688;
  content: "→";
  transform: translateY(-50%);
}

.step-box:last-child::after {
  visibility: hidden;
}
.nav-button {
  padding: 10px 20px;
  font-size: 16px;
  color: white;
  cursor: pointer;
  background-color: #009688;
  border: none;
  border-radius: 5px;
  transition: background-color 0.3s;

  &:hover {
    background-color: #007d6a;
  }
}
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
