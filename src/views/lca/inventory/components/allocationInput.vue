<template>
  <div class="allocation-input">
    <!-- 步骤条 -->
    <div class="steps-container">
      <el-steps class="mb-4" style="width: 50%; background-color: #ffffff" :space="200" :active="currentStep" simple>
        <el-step title="选择层次" :icon="Edit" />
        <el-step title="录入数据" :icon="MessageBox" />
      </el-steps>
    </div>

    <!-- 第一步：选择层次 -->
    <div v-if="currentStep === 0" class="step-content">
      <div class="layer-selection">
        <h3>请选择数据录入的起始层次：</h3>
        <el-radio-group v-model="selectedLayer" class="layer-options">
          <el-radio label="4">组织层</el-radio>
          <el-radio label="3">产线层</el-radio>
          <el-radio label="2">设备层</el-radio>
          <el-radio label="1">工艺层</el-radio>
        </el-radio-group>
      </div>
      <div class="step-buttons">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="primary" :disabled="!selectedLayer" @click="nextStep">下一步</el-button>
      </div>
    </div>

    <!-- 第二步：录入数据 -->
    <div v-else class="step-content">
      <div class="table-container">
        <el-tabs v-model="activeTab">
          <!-- 总能耗 Tab -->
          <el-tab-pane label="总能耗" name="total">
            <div class="table-actions">
              <el-button type="primary" @click="addTotalEnergy" v-if="!hasTotalEnergy"> 添加 </el-button>
            </div>
            <el-table :data="totalEnergyData" border height="300">
              <el-table-column label="用水量(m³)">
                <template #default="scope">
                  <el-input v-model="scope.row.waterUsage" />
                </template>
              </el-table-column>
              <el-table-column label="用气量(m³)">
                <template #default="scope">
                  <el-input v-model="scope.row.gasUsage" />
                </template>
              </el-table-column>
              <el-table-column label="用油量(L)">
                <template #default="scope">
                  <el-input v-model="scope.row.oilUsage" />
                </template>
              </el-table-column>
              <el-table-column label="用电量(kWh)">
                <template #default="scope">
                  <el-input v-model="scope.row.electricityUsage" />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120" fixed="right" align="center">
                <template #default="scope">
                  <el-button type="danger" link @click="removeTotalEnergy(scope.$index)"> 删除 </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>

          <!-- 动态生成其他层次的 Tab -->
          <el-tab-pane v-for="tab in visibleTabs" :key="tab.name" :label="tab.label" :name="tab.name">
            <div class="table-actions">
              <el-button type="primary" @click="addRow(tab.name)">添加</el-button>
            </div>
            <el-table :data="tableData[tab.name]" border height="300">
              <el-table-column v-for="col in tab.columns" :key="col.prop" :label="col.label" :prop="col.prop">
                <template #default="scope">
                  <el-input v-model="scope.row[col.prop]" />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120" fixed="right" align="center">
                <template #default="scope">
                  <el-button type="danger" link @click="removeRow(tab.name, scope.$index)"> 删除 </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>

      <div class="step-buttons">
        <el-button @click="prevStep">上一步</el-button>
        <el-button type="primary" @click="saveData">保存</el-button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed } from "vue";
import type { TabConfig } from "./types";
import { Edit, MessageBox } from "@element-plus/icons-vue";

interface Props {
  // 当前对象的类型和ID
  params: {
    projectId: string;
    typeId: string;
    id: string;
  };
  // 已有的分配数据
  existingData?: any;
}

const props = defineProps<Props>();
const emit = defineEmits(["close", "save"]);

const currentStep = ref(0);
const selectedLayer = ref("");
const activeTab = ref("total");

// 总能耗数据
const totalEnergyData = ref<any[]>([]);
const hasTotalEnergy = computed(() => totalEnergyData.value.length > 0);

// 各层次的表格数据
const tableData = ref<Record<string, any[]>>({
  organization: [],
  productionLine: [],
  equipment: [],
  process: []
});

// Tab 配置
const tabConfigs: TabConfig[] = [
  {
    name: "organization",
    label: "组织层",
    level: 4,
    columns: [
      { prop: "organizationName", label: "生产制造商名称" },
      { prop: "directEnergy", label: "直接能耗" },
      { prop: "indirectEnergy", label: "间接能耗" },
      { prop: "productTime", label: "单产品加工时长" },
      { prop: "totalTime", label: "总加工时长" }
    ]
  },
  {
    name: "productionLine",
    label: "产线层",
    level: 3,
    columns: [
      { prop: "lineName", label: "产线名称" },
      { prop: "complexity", label: "产线复杂度" },
      { prop: "totalComplexity", label: "所有产线复杂度" },
      { prop: "productQuantity", label: "产品产量" },
      { prop: "totalProductQuantity", label: "所有产品产量" }
    ]
  },
  {
    name: "equipment",
    label: "设备层",
    level: 2,
    columns: [
      { prop: "equipmentName", label: "设备名称" },
      { prop: "productionLine", label: "所属产线" },
      { prop: "estimatedEnergy", label: "设备预计能耗" },
      { prop: "totalEstimatedEnergy", label: "所有设备预计能耗" }
    ]
  },
  {
    name: "process",
    label: "工艺层",
    level: 1,
    columns: [
      { prop: "processName", label: "特征工艺" },
      { prop: "equipment", label: "所属设备" },
      { prop: "processTime", label: "特征工艺加工时长" },
      { prop: "totalProcessTime", label: "所有特征工艺加工时长" },
      { prop: "processCount", label: "特征工艺加工次数" },
      { prop: "totalProcessCount", label: "所有特征工艺加工次数" }
    ]
  }
];

// 根据选择的层次显示对应的 Tab
const visibleTabs = computed(() => {
  if (!selectedLayer.value) return [];
  const selectedLevel = parseInt(selectedLayer.value);
  return tabConfigs.filter(tab => tab.level <= selectedLevel);
});

// 添加总能耗数据
const addTotalEnergy = () => {
  totalEnergyData.value.push({
    waterUsage: "",
    gasUsage: "",
    oilUsage: "",
    electricityUsage: ""
  });
};

// 删除总能耗数据
const removeTotalEnergy = (index: number) => {
  totalEnergyData.value.splice(index, 1);
};

// 添加行数据
const addRow = (tabName: string) => {
  const emptyRow = {};
  const tab = tabConfigs.find(t => t.name === tabName);
  if (tab) {
    tab.columns.forEach(col => {
      (emptyRow as any)[col.prop] = "";
    });
    tableData.value[tabName].push(emptyRow);
  }
};

// 删除行数据
const removeRow = (tabName: string, index: number) => {
  tableData.value[tabName].splice(index, 1);
};

// 下一步
const nextStep = () => {
  if (currentStep.value < 1) {
    // 设置默认选中第一个可见的 tab
    activeTab.value = "total";
    currentStep.value++;
  }
};

// 上一步
const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--;
  }
};

// 保存数据
const saveData = () => {
  const data = {
    projectId: props.params.projectId,
    objectId: props.params.id,
    objectType: props.params.typeId,
    startLayerId: selectedLayer.value,
    totalEnergy: totalEnergyData.value[0],
    organizationLevel: selectedLayer.value === "4" ? tableData.value.organization : undefined,
    productionLineLevel: ["4", "3"].includes(selectedLayer.value) ? tableData.value.productionLine : undefined,
    equipmentLevel: ["4", "3", "2"].includes(selectedLayer.value) ? tableData.value.equipment : undefined,
    processLevel: tableData.value.process
  };
  emit("save", data);
};

// 关闭对话框
const closeDialog = () => {
  emit("close");
};
</script>

<style scoped>
.allocation-input {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px;
}
.steps-container {
  display: flex;
  justify-content: center;
  width: 100%;
}
.steps-wrapper {
  margin-bottom: 30px;
}
.step-content {
  display: flex;
  flex: 1;
  flex-direction: column;
}
.layer-selection {
  flex: 1;
  padding: 20px;
}
.layer-options {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 20px;
}
.step-buttons {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
}
.table-container {
  flex: 1;
  margin-bottom: 20px;
  overflow: hidden;
}
.table-container :deep(.el-tabs__content) {
  height: calc(100% - 40px);
  overflow: auto;
}
.table-container :deep(.el-tab-pane) {
  height: 100%;
  padding: 20px;
}
.table-actions {
  margin-bottom: 15px;
}
</style>
