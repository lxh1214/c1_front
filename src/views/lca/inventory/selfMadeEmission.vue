<template>
  <div style="display: flex; flex-direction: column; height: 100%" v-if="isComponentMounted">
    <div class="header">
      <button class="back-button" @click="handleBack">返回</button>
      <span class="title">生产制造碳排放源分析 / {{ materialOrProductName }}</span>
      <div class="header-buttons">
        <el-button type="primary" link :icon="CirclePlus" @click="openAllocationWindow" v-if="typeId === '2'"
        >设定分配数据</el-button
        >
        <el-button type="primary" link :icon="Document" @click="save">保存</el-button>
      </div>
    </div>
    <div style="position: relative; flex: 1; overflow: auto">
      <allocation-window ref="allocationWindowRef" />
      <DatabaseImportDialog ref="databaseImportDialogRef" @insert-success="onDbImportSuccess" />
      <DataSourceSelectDialog v-model:visible="dataSourceDialogVisible" @select="handleDataSourceSelect" />

      <!-- 数量编辑对话框（用于编辑输入和输出节点的数量和单位） -->
      <ConsumptionInputDialog
        ref="consumptionInputDialogRef"
        @submit="handleConsumptionSubmit"
        @cancel="handleConsumptionCancel"
      />

      <!-- 选择输入类型对话框 -->
      <InputTypeSelectDialog ref="inputTypeSelectDialogRef" @select="handleInputTypeSelect" />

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

      <div class="table-container" style="margin-top: 20px">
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
            :edge-types="edgeTypes"
          >
            <Background color="#3eaea4" />
            <template #node-default="props">
              <ProcessNode :id="props.id" :data="props.data" @toolbar-action="handleToolbarAction" />
            </template>
            <template #node-output="props">
              <InputNode :id="props.id" :data="props.data" @toolbar-action="handleToolbarAction" />
            </template>
            <template #node-input="props">
              <OutputNode :id="props.id" :data="props.data" @toolbar-action="handleToolbarAction" />
            </template>
          </VueFlow>
        </div>
      </div>

      <!-- 单元过程数据收集表 -->
      <div style="margin-top: 20px">
        <UnitProcessTable :table-data="unitRows" title="单元过程数据收集表" :show-operation="true">
          <template #detail-operation="{ detail, row, block, detailIndex }">
            <el-button
              v-if="detail.rowType === 'item'"
              type="primary"
              link
              :icon="EditPen"
              @click="handleEditDetail(detail, row, block, detailIndex)"
            >
              数据采集
            </el-button>
            <span v-else>操作</span>
          </template>
        </UnitProcessTable>
      </div>
    </div>
  </div>
</template>

<script lang="tsx" setup>
import { onMounted, onBeforeUnmount, reactive, ref, watch, computed, nextTick } from "vue";
import { VueFlow, type Node, type Edge } from "@vue-flow/core";
import { Background } from "@vue-flow/background";
import ProcessNode from "@/views/lca/inventory/components/processNode.vue";
import InputNode from "@/views/lca/inventory/components/inputNode.vue";
import OutputNode from "@/views/lca/inventory/components/outputNode.vue";
import OffsetDownEdge from "@/views/lca/inventory/components/OffsetDownEdge.vue";
import { ElMessage, ElMessageBox, FormInstance } from "element-plus";
import { CirclePlus, EditPen } from "@element-plus/icons-vue";
import { outputType, inputType } from "@/utils/serviceDict";
import axios from "axios";
import { useRoute, useRouter } from "vue-router";
import AllocationWindow from "./components/allocationWindow.vue";
import DatabaseImportDialog from "./components/DatabaseImportDialog.vue";
import DataSourceSelectDialog from "./components/DataSourceSelectDialog.vue";
import ConsumptionInputDialog from "./components/consumptionInputDialog.vue";
import InputTypeSelectDialog from "./components/InputTypeSelectDialog.vue";
import UnitProcessTable from "@/components/UnitProcessTable/index.vue";
import type { DetailRow, TableRow } from "@/utils/tableUtils";
import {
  buildDetailsForNode,
  buildUnitRows,
  getUnitLabelMap,
  getInputTypeLabelMap,
  getActivityName as getActivityNameUtil
} from "@/utils/tableUtils";
import { cloneFlowChartData, findNodeByIoNodeId, convertIntermediateToBackend } from "@/utils/intermediateDataHandler";
import { useTabsStore } from "@/stores/modules/tabs";
import { getProductByProjectByIdApi } from "@/api/modules/product";
import { getAllFlowchartsApi } from "@/api/modules/flowchart";
import type { Product } from "@/api/interface";
import { updateHasAllocationCache } from "@/utils/localStorageHandler";
const tabStore = useTabsStore();

import {
  initializeFlowChartHorizontal,
  realignInputNodes,
  createInputNodeEdge,
  realignOutputNodes,
  createOutputNodeEdge,
  createNewNode,
  initializeIONodes,
  buildFlowChartData,
  updateEmissionList
} from "@/flowChart/horizontalHandler";
import { applyVerticalPushDown } from "@/flowChart/layoutEngine/push";

import { ElTable } from "element-plus";
const equipTable = ref<InstanceType<typeof ElTable> | null>(null);
// 设备映射：id -> name
const equipmentNameMap = ref<Record<number, string>>({});

const unitLabelMap = getUnitLabelMap();
const inputTypeLabelMap = getInputTypeLabelMap();

// 注册自定义 edge 类型
const edgeTypes = {
  offsetDown: OffsetDownEdge
};

type Row = TableRow;

const unitRows = ref<Row[]>([]);
const productInfo = ref<Product.ResProduct | null>(null);
// 保存 API 返回的完整流程图数据（包含 objectName）
const apiFlowChartData = ref<any>(null);
const intermediateData = ref<any | null>(null);

const getProductInfo = async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;
    const res = await getProductByProjectByIdApi({
      projectId,
      userId
    });
    productInfo.value = res.data || null;
  } catch (error) {
    console.error("获取产品信息失败:", error);
  }
};

// 拉取所有设备并建立映射（id -> name）
const fetchEquipments = async () => {
  await queryEquipments("");
};

// 将当前的 nodes 和 edges 转换为表格需要的格式
const convertNodesToTableData = () => {
  const processNodes = nodes.value.filter(node => node.type === "default");

  if (processNodes.length === 0) {
    return [];
  }
  const flowChartData = buildFlowChartData(processNodes, nodes.value, edges.value, Number(projectId), typeId, id);
  const nodeIdMap = new Map(processNodes.map(node => [node.id, node]));
  return [
    {
      ...flowChartData,
      // 优先使用 API 返回的 objectName，如果没有再使用 materialOrProductName
      objectName: apiFlowChartData.value?.objectName || materialOrProductName.value || "—",
      nodes: flowChartData.nodes.map(node => {
        const processNode = nodeIdMap.get(node.nodeId);
        return {
          ...node,
          equipmentName: processNode?.data?.equipmentName || "" // 添加 equipmentName
        };
      })
    }
  ];
};

/** 用中间格式构建表格 */
function buildUnitRowsFromIntermediate() {
  if (!intermediateData.value) {
    unitRows.value = [];
    return;
  }
  const result = buildUnitRows(
    [intermediateData.value],
    getActivityName,
    (node: any) =>
      buildDetailsForNode(node, equipmentNameMap.value, unitLabelMap, inputTypeLabelMap, {
        caseInsensitive: true
      }),
    {
      checkEmpty: true,
      objectNameField: "objectName"
    }
  );

  unitRows.value = result;
}

const initializeIntermediateData = (flowChartResponse: any) => {
  if (!flowChartResponse) {
    intermediateData.value = null;
    unitRows.value = [];
    return;
  }
  // 从后端数据初始化时，需要建立 ioNodeId 映射
  // 但由于后端数据没有 nodeId，需要在 initializeIONodes 之后再同步
  const cloned = cloneFlowChartData(flowChartResponse);
  intermediateData.value = cloned;
  // 注意：此时 ioNodeId 为空，需要在节点初始化后再同步
};

function syncNodesToIntermediate() {
  if (!intermediateData.value) {
    const tableData = convertNodesToTableData();
    if (tableData.length > 0) {
      intermediateData.value = cloneFlowChartData(tableData[0]);
    } else {
      intermediateData.value = null;
    }
    buildUnitRowsFromIntermediate();
    return;
  }
  const existingIOMap = new Map<string, { node: any; type: "input" | "output"; index: number }>();
  intermediateData.value.nodes.forEach((node: any) => {
    node.inputNodes?.forEach((input: any, idx: number) => {
      if (input.ioNodeId) existingIOMap.set(input.ioNodeId, { node, type: "input", index: idx });
    });
    node.outputNodes?.forEach((output: any, idx: number) => {
      if (output.ioNodeId) existingIOMap.set(output.ioNodeId, { node, type: "output", index: idx });
    });
  });
  const tableData = convertNodesToTableData();
  if (tableData.length === 0) {
    intermediateData.value = null;
    buildUnitRowsFromIntermediate();
    return;
  }

  const newData = tableData[0];
  const existingNodeMap = new Map(intermediateData.value.nodes.map((n: any) => [n.nodeId, n]));

  const mergeIONodes = (newIONodes: any[], existingIONodes: any[], type: "input" | "output") => {
    return newIONodes.map((newIO: any, index: number) => {
      const structureFields = {
        ioNodeId: newIO.ioNodeId,
        inputType: newIO.inputType,
        inputCategory: newIO.inputCategory,
        consumableName: newIO.consumableName,
        materialId: newIO.materialId,
        equipmentId: newIO.equipmentId,
        samplingNote: newIO.samplingNote,
        outputType: newIO.outputType,
        outputName: newIO.outputName
      };

      const existingIO = newIO.ioNodeId ? existingIOMap.get(newIO.ioNodeId) : null;
      if (existingIO && existingIO.type === type) {
        const existing = existingIONodes[existingIO.index];
        return {
          ...structureFields,
          inputConsumption: existing.inputConsumption,
          inputUnit: existing.inputUnit,
          outputConsumption: existing.outputConsumption,
          outputUnit: existing.outputUnit,
          dataSource: existing.dataSource || newIO.dataSource
        };
      }
      if (index < existingIONodes.length && !existingIONodes[index].ioNodeId) {
        const existing = existingIONodes[index];
        return {
          ...structureFields,
          inputConsumption: existing.inputConsumption,
          inputUnit: existing.inputUnit,
          outputConsumption: existing.outputConsumption,
          outputUnit: existing.outputUnit,
          dataSource: existing.dataSource || newIO.dataSource
        };
      }
      return {
        ...structureFields,
        inputConsumption: null,
        inputUnit: null,
        outputConsumption: null,
        outputUnit: null,
        dataSource: newIO.dataSource || ""
      };
    });
  };

  const updatedNodes = newData.nodes.map((newNode: any) => {
    const existingNode = existingNodeMap.get(newNode.nodeId);
    if (existingNode) {
      return {
        ...existingNode,
        ...newNode,
        inputNodes: mergeIONodes(newNode.inputNodes, existingNode.inputNodes, "input"),
        outputNodes: mergeIONodes(newNode.outputNodes, existingNode.outputNodes, "output")
      };
    }
    return newNode;
  });

  intermediateData.value = {
    ...intermediateData.value,
    ...newData,
    nodes: updatedNodes
  };

  buildUnitRowsFromIntermediate();
}

// 获取生产活动名称
const getActivityName = (objectName: string, objectType: string) => {
  return getActivityNameUtil(objectName, objectType, {
    productInfo: productInfo.value,
    defaultName: materialOrProductName.value || "—"
  });
};

// 数据来源选择相关
const dataSourceDialogVisible = ref(false);
const currentEditDetail = ref<DetailRow | null>(null);
const currentEditRow = ref<TableRow | null>(null);
const currentEditBlock = ref<any>(null);
const currentEditDetailIndex = ref<number>(-1);
const currentEditNodeId = ref<string | null>(null); // 当前编辑的节点ID

// 打开数据来源选择对话框
const openDataSourceDialog = () => {
  dataSourceDialogVisible.value = true;
};

// 从 detail 中获取对应的节点ID（直接使用 ioNodeId）
const findNodeIdFromDetail = (detail: DetailRow): string | null => {
  // 直接使用 ioNodeId
  return detail.ioNodeId || null;
};

const handleDataSourceSelect = (sourceType: string) => {
  if (!currentEditDetail.value || !currentEditRow.value) {
    ElMessage.warning("未找到编辑项信息");
    return;
  }

  const nodeId = findNodeIdFromDetail(currentEditDetail.value);
  if (!nodeId) {
    ElMessage.warning("未找到对应的节点");
    return;
  }

  currentEditNodeId.value = nodeId;
  currentNodeId.value = nodeId;

  switch (sourceType) {
    case "manual":
      let consumption = "";
      let unit = "";
      let samplingNote = "";
      if (nodeId && intermediateData.value) {
        const mapping = findNodeByIoNodeId(intermediateData.value, nodeId);
        if (mapping) {
          const target =
            mapping.type === "input" ? mapping.node.inputNodes?.[mapping.index] : mapping.node.outputNodes?.[mapping.index];
          if (target) {
            const targetConsumption = mapping.type === "input" ? target.inputConsumption : target.outputConsumption;
            const targetUnit = mapping.type === "input" ? target.inputUnit : target.outputUnit;
            consumption = targetConsumption != null && targetConsumption !== 0 ? String(targetConsumption) : "";
            unit = targetUnit != null && targetUnit !== 0 ? targetUnit : "";
            samplingNote = target.samplingNote || "";
          }
        }
      }

      consumptionInputDialogRef.value?.openDialog(consumption, unit, samplingNote);
      break;
    case "database":
      databaseImportDialogRef.value?.openDialog(nodeId, id, projectId);
      break;
    case "iot":
      ElMessage.info("物联网设备获取功能开发中");
      break;
    case "allocation":
      confirmAllocationLevel();
      break;
    case "enterpriseSystem":
      ElMessage.info("企业信息系统获取功能开发中");
      break;
  }
};

// 表格行操作：编辑子明细
const handleEditDetail = (detail: DetailRow, row: TableRow, block: any, detailIndex: number) => {
  console.log("edit detail", detail, row, block, detailIndex);
  // 保存当前编辑的详情信息
  currentEditDetail.value = detail;
  currentEditRow.value = row;
  currentEditBlock.value = block;
  currentEditDetailIndex.value = detailIndex;
  // 打开数据来源选择对话框
  openDataSourceDialog();
};

// 处理数量编辑对话框提交
const handleConsumptionSubmit = (data: { consumption: string; unit: string | number; samplingNote: string }) => {
  let ioNodeId: string | null = null;

  // 优先从表格编辑获取 ioNodeId
  if (currentEditDetail.value?.ioNodeId) {
    ioNodeId = currentEditDetail.value.ioNodeId;
  } else if (currentNodeId.value) {
    // 从工具栏操作获取 nodeId
    ioNodeId = currentNodeId.value;
  }

  if (!ioNodeId || !intermediateData.value) {
    ElMessage.error("未找到对应的编辑项");
    return;
  }

  const mapping = findNodeByIoNodeId(intermediateData.value, ioNodeId);
  if (mapping?.type === "input") {
    const targetInput = mapping.node.inputNodes?.[mapping.index];
    if (targetInput) {
      targetInput.inputConsumption = data.consumption && data.consumption !== "" ? Number(data.consumption) : null;
      targetInput.inputUnit = data.unit !== "" && data.unit !== null && data.unit !== undefined ? Number(data.unit) : null;
      targetInput.samplingNote = data.samplingNote || "";
      targetInput.dataSource = "手工输入";
      buildUnitRowsFromIntermediate();
      ElMessage.success("数据更新成功！");
    } else {
      ElMessage.error("未找到对应的输入项");
    }
  } else if (mapping?.type === "output") {
    const targetOutput = mapping.node.outputNodes?.[mapping.index];
    if (targetOutput) {
      targetOutput.outputConsumption = data.consumption && data.consumption !== "" ? Number(data.consumption) : null;
      targetOutput.outputUnit = data.unit !== "" && data.unit !== null && data.unit !== undefined ? Number(data.unit) : null;
      targetOutput.samplingNote = data.samplingNote || "";
      buildUnitRowsFromIntermediate();
      ElMessage.success("数据更新成功！");
    } else {
      ElMessage.error("未找到对应的输出项");
    }
  } else {
    ElMessage.error("未找到对应的编辑项");
  }
};

// 处理数量编辑对话框取消
const handleConsumptionCancel = () => {};

// 确认选择的分配层次 - 仅更新表格数据，不更新流程图
const confirmAllocationLevel = () => {
  const ioNodeId = currentEditDetail.value?.ioNodeId;
  if (!ioNodeId || !intermediateData.value) {
    ElMessage.error("未找到对应的编辑项");
    return;
  }

  // 只更新中间格式数据，不更新流程图 nodes
  const mapping = findNodeByIoNodeId(intermediateData.value, ioNodeId);
  if (mapping?.type === "input") {
    const targetInput = mapping.node.inputNodes?.[mapping.index];
    if (targetInput) {
      targetInput.dataSource = "分配获取";
      targetInput.inputConsumption = null; // 清空消耗量
      targetInput.inputUnit = null; // 清空单位

      // 重新构建表格
      buildUnitRowsFromIntermediate();

      ElMessage.success("数据获取方式选择成功！");
    } else {
      ElMessage.error("未找到对应的输入项");
    }
  } else {
    ElMessage.error("只能编辑输入项");
  }
};
// ===== 表格相关代码结束 =====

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
const consumptionInputDialogRef = ref<InstanceType<typeof ConsumptionInputDialog> | null>(null);
const inputTypeSelectDialogRef = ref<InstanceType<typeof InputTypeSelectDialog> | null>(null);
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

// 能耗类型选项（inputType: 1=电、2=水、3=气、4=油、5=煤炭、6=乙炔）
const energyTypes = [
  { label: "电能", value: 1 },
  { label: "天然气", value: 3 },
  { label: "柴油", value: 4 },
  { label: "煤炭", value: 5 },
  { label: "乙炔", value: 6 }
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
const inputNodeForm = reactive({
  source: "",
  inputCategory: null as number | null,
  consumableName: "",
  materialId: "",
  equipmentId: ""
});

// 生成新节点ID的工具函数
const generateNextNodeId = (): string => {
  if (nodes.value.length === 0) return "1";
  const maxId = Math.max(...nodes.value.map(node => Number(node.id) || 0));
  return (maxId + 1).toString();
};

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

    const newNodeId = generateNextNodeId();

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
      output: label,
      inputType: inputForm.inputCategory === 3 ? 0 : inputForm.source, // 原辅材料设为0，其他使用具体类型
      inputCategory: inputForm.inputCategory, // 存储输入分类（1=能耗、2=水耗、3=原辅材料消耗）
      consumableName: label, // 原辅材料名称（用于显示）
      materialId: inputForm.inputCategory === 3 ? Number(inputForm.materialId) : null, // 原辅材料ID
      equipmentId: equipId,
      equipmentName: equipName,
      samplingNote: "" // 初始化取样程序表述字段
    });

    // 使用 handler 创建新边：从输入节点的 bottom 连接到 default 节点的 top
    const newEdge = createInputNodeEdge(newNodeId, currentNodeId.value || "");

    nodes.value.push(newNode);
    edges.value.push(newEdge);

    // 重新计算输入节点位置（放在上方，向上排列）
    realignInputNodes(nodes.value, edges.value, currentNodeId.value || "");

    // 应用垂直推挤，避免与下方节点组重叠
    nodes.value = applyVerticalPushDown(nodes.value, edges.value, currentNodeId.value || "", {
      gap: 30,
      xOverlapPadding: 30
    });

    inputForm.source = "";
    inputForm.inputCategory = null;
    inputForm.consumableName = "";
    inputForm.materialId = "";
    inputForm.equipmentId = "";
    isInputModalOpen.value = false;

    // 恢复原始验证规则
    inputRuleFormRef.value!.rules = originalRules;

    // 同步到中间格式并更新表格
    syncNodesToIntermediate();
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

    const newNodeId = generateNextNodeId();

    // 使用 handler 创建新节点
    const newNode = createNewNode(newNodeId, "input", {
      label: outputForm.label,
      output: outputForm.output,
      outputLabel: outputForm.label
    });

    // 使用 handler 创建新边：从 default 节点的 bottom 连接到输出节点的 top
    const newEdge = createOutputNodeEdge(currentNodeId.value || "", newNodeId);

    nodes.value.push(newNode);
    edges.value.push(newEdge);

    // 重新计算输出节点位置（放在下方，向下排列）
    realignOutputNodes(nodes.value, edges.value, currentNodeId.value || "");

    // 应用垂直推挤，避免与下方节点组重叠
    nodes.value = applyVerticalPushDown(nodes.value, edges.value, currentNodeId.value || "", {
      gap: 30,
      xOverlapPadding: 30
    });

    outputForm.output = "";
    outputForm.label = "";
    isOutputModalOpen.value = false;

    // 同步到中间格式并更新表格
    syncNodesToIntermediate();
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

    // 重新排列所有输入节点（放在上方）和输出节点（放在下方）
    nodes.value
      .filter(node => node.type === "default")
      .forEach(processNode => {
        realignInputNodes(nodes.value, edges.value, processNode.id);
        realignOutputNodes(nodes.value, edges.value, processNode.id);
      });

    // 应用防碰撞逻辑：按行号顺序从上到下依次处理，确保链式推挤能正确处理所有行的碰撞
    const allRows = new Set<number>();
    nodes.value.forEach(n => {
      if (n.type === "default" && typeof n.data?.layoutRow === "number") {
        allRows.add(n.data.layoutRow);
      }
    });
    const sortedRows = Array.from(allRows).sort((a, b) => a - b);

    // 对每行按顺序应用防碰撞（从上到下）
    for (const row of sortedRows) {
      const rowDefaultNodes = nodes.value.filter(n => n.type === "default" && n.data?.layoutRow === row);
      if (rowDefaultNodes.length > 0) {
        // 使用该行第一个 default 节点作为 anchor
        const anchorId = rowDefaultNodes[0].id;
        nodes.value = applyVerticalPushDown(nodes.value, edges.value, anchorId, {
          gap: 30,
          xOverlapPadding: 30
        });
      }
    }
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

// 初始化装配流程
const initializeAssemblyProcess = async () => {
  const processData = await fetchAssemblyProcesses(Number(projectId));
  if (processData.length === 0) {
    nodes.value = [];
    edges.value = [];
    return;
  }

  const { nodes: newNodes, edges: newEdges } = initializeFlowChartHorizontal(processData);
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
  const { nodes: newNodes, edges: newEdges } = initializeFlowChartHorizontal(processes);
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
  inputTypeSelectDialogRef.value?.openDialog();
};

const handleInputTypeSelect = (inputCategory: number) => {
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
    if (type === "output") {
      let consumption = "";
      let unit = "";
      let samplingNote = "";
      if (nodeId && intermediateData.value) {
        const mapping = findNodeByIoNodeId(intermediateData.value, nodeId);
        if (mapping?.type === "output") {
          const targetOutput = mapping.node.outputNodes?.[mapping.index];
          if (targetOutput) {
            consumption =
              targetOutput.outputConsumption != null && targetOutput.outputConsumption !== 0
                ? String(targetOutput.outputConsumption)
                : "";
            unit = targetOutput.outputUnit != null && targetOutput.outputUnit !== 0 ? targetOutput.outputUnit : "";
            samplingNote = targetOutput.samplingNote || "";
          }
        }
      }
      consumptionInputDialogRef.value?.openDialog(consumption, unit, samplingNote);
      return;
    }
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
  // const unboundNodes = nodes.value.filter(
  //   n => n.type === "default" && n.data?.isMulti !== 1 && (!n.data.equipments || n.data.equipments.length === 0)
  // );

  // if (unboundNodes.length > 0) {
  //   ElMessage.warning("存在未绑定设备的工序节点，请先选择设备后再保存！");
  //   return;
  // }

  try {
    if (!intermediateData.value) {
      throw new Error("没有可保存的数据");
    }

    // 收集所有节点标签
    const allNodeLabels: string[] = [];
    intermediateData.value.nodes.forEach((node: any) => {
      node.inputNodes?.forEach((input: any) => {
        if (input.consumableName) {
          allNodeLabels.push(input.consumableName);
        } else if (input.inputType) {
          const typeItem = inputType.find((type: any) => type.value === input.inputType);
          if (typeItem) {
            allNodeLabels.push(typeItem.label);
          }
        }
      });
      node.outputNodes?.forEach((output: any) => {
        if (output.outputName) {
          allNodeLabels.push(output.outputName);
        }
      });
    });
    const uniqueLabels = allNodeLabels.filter((label, index, self) => self.indexOf(label) === index && label);

    // 使用工具函数更新排放清单
    await updateEmissionList(Number(projectId), id, uniqueLabels);

    const backendData = convertIntermediateToBackend(intermediateData.value);
    const res = await axios.post(`${baseUrl}/api/carbon/saveFlowchart`, backendData);

    if (res.status !== 200 || res.data?.code !== 200) {
      throw new Error(res.data?.msg || "保存失败");
    }

    try {
      const flowChartRes = await getAllFlowchartsApi({ projectId });
      const allFlowChartData = flowChartRes.data || [];
      updateHasAllocationCache(allFlowChartData, projectId);
    } catch (error) {
      console.error("获取流程图数据失败，无法更新分配节点缓存:", error);
    }

    ElMessage.success("保存成功");
  } catch (error) {
    ElMessage.error("保存失败");
  }
};

// 统一的删除节点函数（输入和输出节点共用）
const deleteIONode = (nodeId: string) => {
  // 找到要删除节点的父节点
  const edge = edges.value.find(e => e.source === nodeId || e.target === nodeId);
  if (!edge) return;

  // 确定父节点ID：输入节点（type="output"）的父节点是 target，输出节点（type="input"）的父节点是 source
  const parentNodeId = edge.target === nodeId ? edge.source : edge.target;

  // 保存要删除的节点类型
  const deletedNode = nodes.value.find(n => n.id === nodeId);
  const isInputNode = deletedNode?.type === "output"; // 输入节点的 type 是 "output"

  // 删除节点和相关的边
  nodes.value = nodes.value.filter(node => node.id !== nodeId);
  edges.value = edges.value.filter(edge => edge.source !== nodeId && edge.target !== nodeId);

  // 重新计算剩余节点的位置
  if (parentNodeId) {
    if (isInputNode) {
      // 输入节点使用新的排列函数（放在上方）
      realignInputNodes(nodes.value, edges.value, parentNodeId);
    } else {
      // 输出节点使用新的排列函数（放在下方）
      realignOutputNodes(nodes.value, edges.value, parentNodeId);
    }

    // 应用垂直推挤，避免与下方节点组重叠
    nodes.value = applyVerticalPushDown(nodes.value, edges.value, parentNodeId, {
      gap: 30,
      xOverlapPadding: 30
    });
  }

  // 同步到中间格式并更新表格（会自动移除已删除的节点）
  syncNodesToIntermediate();
};

const deleteInputNode = (nodeId: string) => {
  deleteIONode(nodeId);
};

const deleteOutputNode = (nodeId: string) => {
  deleteIONode(nodeId);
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
// 统一获取流程图数据的函数，避免重复调用接口
const fetchFlowChartList = async () => {
  try {
    const res = await axios.get(`${baseUrl}/api/carbon/getFlowchart`, {
      params: { projectId, objectId: id }
    });
    console.log("获取流程图数据:", res.data);
    if (res.data && res.data.code === 200) {
      const flowChartData = res.data.data;
      apiFlowChartData.value = flowChartData;
      // 保存节点列表用于初始化
      flowChartList.value = flowChartData?.nodes || [];
      initializeIntermediateData(flowChartData);
      console.log("flowChartList:", flowChartList.value);
      return flowChartData; // 返回完整数据，以便后续使用
    } else {
      ElMessage.error(res.data.msg || "获取流程图失败");
      return null;
    }
  } catch (error) {
    console.error("获取流程图出错:", error);
    ElMessage.error("获取流程图失败");
    return null;
  }
};

// 获取设备列表（统一设备获取函数）
const equipmentOptions = ref<any[]>([]);
const queryEquipments = async (keyword: string = "") => {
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

  // 同步到中间格式并更新表格（设备绑定变化）
  syncNodesToIntermediate();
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

    // 同步到中间格式并更新表格
    syncNodesToIntermediate();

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

    // 使用统一的节点ID生成函数
    const nextId = generateNextNodeId;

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
    const childrenIdsFromProcess = edges.value.filter(e => e.source === targetNodeId).map(e => e.target);
    const parentIdsToProcess = edges.value.filter(e => e.target === targetNodeId).map(e => e.source);

    [...childrenIdsFromProcess, ...parentIdsToProcess].forEach(cid => {
      const n = nodes.value.find(nn => nn.id === cid);
      if (n?.data?.lciUuid) existingUuidSet.add(String(n.data.lciUuid));
    });

    // 2) 处理输出 out -> 创建 输出节点（type: "input"），边：工序节点 -> 新节点
    outList.forEach(item => {
      const uuid = String(item?.UUID ?? "").trim();
      if (!uuid || existingUuidSet.has(uuid)) return;

      const label = pickLabel(item);
      const newNodeId = nextId();

      const newNode = createNewNode(newNodeId, "input", {
        label,
        output: 1, // 若有具体类型可替换
        outputLabel: label,
        // 溯源
        lciUuid: uuid,
        lciItem: item
      });

      const newEdge = createOutputNodeEdge(targetNodeId, newNodeId);
      nodes.value.push(newNode);
      edges.value.push(newEdge);
      existingUuidSet.add(uuid);
      outAdded++;
    });

    if (inAdded + outAdded > 0) {
      // 重新排列输入和输出节点
      realignInputNodes(nodes.value, edges.value, targetNodeId);
      realignOutputNodes(nodes.value, edges.value, targetNodeId);

      // 应用垂直推挤，避免与下方节点组重叠
      nodes.value = applyVerticalPushDown(nodes.value, edges.value, targetNodeId, {
        gap: 30,
        xOverlapPadding: 30
      });

      // 同步到中间格式并更新表格
      syncNodesToIntermediate();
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

  try {
    // 获取产品信息
    await getProductInfo();

    // 拉取设备映射
    await fetchEquipments();

    // 原有的流程图和物料初始化
    await fetchFlowChartList();
    await fetchMaterials(); // 获取原辅材料列表
    await initializeNodesAndEdges();

    // 初始化完成后，同步到中间格式并构建表格
    await nextTick();
    syncNodesToIntermediate();
  } catch (error) {
    console.error("初始化过程中出错:", error);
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
const init = async () => {
  console.log("重新初始化组件...");
  isComponentMounted.value = true;

  await getProductInfo();
  await fetchEquipments();
  await fetchFlowChartList();
  await initializeNodesAndEdges();

  // 初始化完成后，同步到中间格式并构建表格
  await nextTick();
  syncNodesToIntermediate();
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

// 监听 nodes 和 edges 的变化，自动同步更新表格
watch(
  [() => nodes.value, () => edges.value],
  () => {
    // 只有在组件已挂载且不在数据处理中时才更新
    if (isComponentMounted.value && !isDataProcessing.value) {
    }
  },
  { deep: true }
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
.process-flow-container {
  position: relative;
  width: 100%;
  height: calc(50vh - 80px);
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
.el-dialog .el-descriptions__label {
  width: 80px;
  min-width: 80px;
  padding-right: 8px;
}

/* 表格相关样式已移至 UnitProcessTable 组件 */
</style>
