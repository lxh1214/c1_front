<template>
  <div class="allocation-container">
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="(step, index) in steps" :key="step" :class="['step-box', { active: index === 0 }]">
          {{ step }}
        </div>
      </div>
      <button class="nav-button" @click="goToNextStep">下一步</button>
    </div>

    <div class="table-container">
      <div class="table-header">
        <span class="table-title">分配参数配置</span>
      </div>

      <el-tabs v-model="activeTab">
        <!-- 总能耗 Tab -->
        <el-tab-pane label="总能耗" name="total">
          <div class="table-actions">
            <el-button type="primary" link :icon="CirclePlus" @click="addTotalEnergy" v-if="!hasTotalEnergy">添加</el-button>
          </div>
          <el-table :data="totalEnergyData" border height="300">
            <el-table-column prop="waterUsage" label="水能(m³)" />
            <el-table-column prop="gasUsage" label="天然气(m³)" />
            <el-table-column prop="oilUsage" label="柴油(L)" />
            <el-table-column prop="electricityUsage" label="电能(kWh)" />
            <el-table-column label="操作" width="170" fixed="right" align="center">
              <template #default="scope">
                <el-button type="primary" link :icon="EditPen" @click="handleEdit(scope.row, 'total')">修改</el-button>
                <el-button type="primary" link :icon="DeleteFilled" @click="removeTotalEnergy(scope.$index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 组织层 Tab -->
        <el-tab-pane label="组织层" name="organization">
          <div class="table-actions">
            <el-button type="primary" link :icon="CirclePlus" @click="addRow('organization')">添加</el-button>
          </div>
          <el-table :data="tableData.organization" border height="300">
            <el-table-column prop="directEnergy" label="直接能耗" />
            <el-table-column prop="indirectEnergy" label="间接能耗" />
            <el-table-column label="操作" width="170" fixed="right" align="center">
              <template #default="scope">
                <el-button type="primary" link :icon="EditPen" @click="handleEdit(scope.row, 'organization')">修改</el-button>
                <el-button type="primary" link :icon="DeleteFilled" @click="removeRow('organization', scope.$index)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 产线层 Tab -->
        <el-tab-pane label="产线层" name="productionLine">
          <div class="table-actions">
            <el-button type="primary" link :icon="CirclePlus" @click="addRow('productionLine')">添加</el-button>
          </div>
          <el-table :data="tableData.productionLine" border height="300">
            <el-table-column prop="lineName" label="产线名称" />
            <el-table-column prop="productQuantity" label="产品产量" />
            <el-table-column prop="totalProductQuantity" label="所有产品产量" />
            <el-table-column label="操作" width="170" fixed="right" align="center">
              <template #default="scope">
                <el-button type="primary" link :icon="EditPen" @click="handleEdit(scope.row, 'productionLine')">修改</el-button>
                <el-button type="primary" link :icon="DeleteFilled" @click="removeRow('productionLine', scope.$index)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 设备层 Tab -->
        <el-tab-pane label="设备层" name="equipment">
          <div class="table-actions">
            <el-button type="primary" link :icon="CirclePlus" @click="addRow('equipment')">添加</el-button>
          </div>
          <el-table :data="tableData.equipment" border height="300">
            <el-table-column prop="equipmentName" label="设备名称" />
            <el-table-column prop="productionLine" label="所处产线" />
            <el-table-column prop="estimatedEnergy" label="设备预计能耗" />
            <el-table-column prop="totalEstimatedEnergy" label="所有设备预计能耗" />
            <el-table-column label="操作" width="170" fixed="right" align="center">
              <template #default="scope">
                <el-button type="primary" link :icon="EditPen" @click="handleEdit(scope.row, 'equipment')">修改</el-button>
                <el-button type="primary" link :icon="DeleteFilled" @click="removeRow('equipment', scope.$index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- 工艺层 Tab -->
        <el-tab-pane label="工艺层" name="process">
          <div class="table-actions">
            <el-button type="primary" link :icon="CirclePlus" @click="addRow('process')">添加</el-button>
          </div>
          <el-table :data="tableData.process" border height="300">
            <el-table-column prop="processName" label="特征工艺" />
            <el-table-column prop="equipment" label="所属设备" />
            <el-table-column prop="processTime" label="特征工艺时长" />
            <el-table-column prop="totalProcessTime" label="所有特征工艺加工时长" />
            <el-table-column prop="processCount" label="特征工艺加工次数" />
            <el-table-column prop="totalProcessCount" label="所有特征工艺加工次数" />
            <el-table-column label="操作" width="170" fixed="right" align="center">
              <template #default="scope">
                <el-button type="primary" link :icon="EditPen" @click="handleEdit(scope.row, 'process')">修改</el-button>
                <el-button type="primary" link :icon="DeleteFilled" @click="removeRow('process', scope.$index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 数据录入对话框 -->
    <el-dialog
      v-model="inputDialogVisible"
      :title="isEdit ? '修改数据' : '添加数据'"
      width="650px"
      @open="formRef?.clearValidate()"
      class="allocation-input-dialog"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="180px"
        style="width: 90%; margin: 20px auto"
        :validate-on-rule-change="false"
      >
        <template v-if="activeTab === 'total'">
          <el-form-item label="水能" prop="waterUsage">
            <el-input v-model="formData.waterUsage" type="number" placeholder="请输入用水量" style="width: 300px">
              <template #append>m³</template>
            </el-input>
          </el-form-item>
          <el-form-item label="天然气" prop="gasUsage">
            <el-input v-model="formData.gasUsage" type="number" placeholder="请输入用气量" style="width: 300px">
              <template #append>m³</template>
            </el-input>
          </el-form-item>
          <el-form-item label="柴油" prop="oilUsage">
            <el-input v-model="formData.oilUsage" type="number" placeholder="请输入用油量" style="width: 300px">
              <template #append>L</template>
            </el-input>
          </el-form-item>
          <el-form-item label="电能" prop="electricityUsage">
            <el-input v-model="formData.electricityUsage" type="number" placeholder="请输入用电量" style="width: 300px">
              <template #append>kWh</template>
            </el-input>
          </el-form-item>
        </template>
        <template v-else>
          <el-form-item v-for="field in getFormFields(activeTab)" :key="field.prop" :label="field.label" :prop="field.prop">
            <el-input
              v-model="formData[field.prop]"
              :type="field.type || 'text'"
              :placeholder="`请输入${field.label}`"
              style="width: 300px"
            >
              <!-- <template #append v-if="field.unit">{{ field.unit }}</template> -->
            </el-input>
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="inputDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleConfirm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="Allocation">
import { ref, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { CirclePlus, EditPen, DeleteFilled } from "@element-plus/icons-vue";
import type { FormInstance } from "element-plus";
import { Allocation } from "@/api/interface";

const router = useRouter();
const route = useRoute();
const projectId = route.params.projectId;

// 定义步骤
const steps = ["分配参数配置", "选择碳排放因子", "碳足迹计算结果"];

// 上一步
const goToPreviousStep = () => {
  router.push(`/lca/inventory/materialIndex/${projectId}`);
};

// 下一步
const goToNextStep = () => {
  router.push(`/lca/impact/index/${projectId}`);
};

// Tab 相关
const activeTab = ref("total");

// 总能耗数据
const totalEnergyData = ref<Allocation.TotalEnergy[]>([]);
const hasTotalEnergy = computed(() => totalEnergyData.value.length > 0);

// 各层次数据
const tableData = ref<{
  organization: Allocation.OrganizationLevel[];
  productionLine: Allocation.ProductionLineLevel[];
  equipment: Allocation.EquipmentLevel[];
  process: Allocation.ProcessLevel[];
}>({
  organization: [],
  productionLine: [],
  equipment: [],
  process: []
});

// 表单相关
const formRef = ref<FormInstance>();
const inputDialogVisible = ref(false);
const isEdit = ref(false);
const editIndex = ref(-1);
const formData = ref<any>({});

// 表单验证规则
const formRules = {
  // 可以根据需要添加验证规则
};

// 获取不同 Tab 的表单字段
const getFormFields = (tabName: string) => {
  const fieldMap = {
    organization: [
      { prop: "directEnergy", label: "直接能耗", type: "number" },
      { prop: "indirectEnergy", label: "间接能耗", type: "number" }
    ],
    productionLine: [
      { prop: "lineName", label: "产线名称" },
      { prop: "productQuantity", label: "产品产量", type: "number" },
      { prop: "totalProductQuantity", label: "所有产品产量", type: "number" }
    ],
    equipment: [
      { prop: "equipmentName", label: "设备名称" },
      { prop: "productionLine", label: "所处产线" },
      { prop: "estimatedEnergy", label: "设备预计能耗", type: "number" },
      { prop: "totalEstimatedEnergy", label: "所有设备预计能耗", type: "number" }
    ],
    process: [
      { prop: "processName", label: "特征工艺" },
      { prop: "equipment", label: "所属设备" },
      { prop: "processTime", label: "特征工艺时长", type: "number" },
      { prop: "totalProcessTime", label: "所有特征工艺加工时长", type: "number" },
      { prop: "processCount", label: "特征工艺加工次数", type: "number" },
      { prop: "totalProcessCount", label: "所有特征工艺加工次数", type: "number" }
    ]
  };
  return fieldMap[tabName as keyof typeof fieldMap] || [];
};

// 添加总能耗
const addTotalEnergy = () => {
  isEdit.value = false;
  formData.value = {};
  inputDialogVisible.value = true;
};

// 添加行数据
const addRow = (tabName: string) => {
  isEdit.value = false;
  formData.value = {};
  activeTab.value = tabName;
  inputDialogVisible.value = true;
};

// 编辑数据
const handleEdit = (row: any, tabName: string) => {
  isEdit.value = true;
  formData.value = { ...row };
  activeTab.value = tabName;
  editIndex.value =
    tabName === "total"
      ? totalEnergyData.value.findIndex(item => item === row)
      : tableData.value[tabName as keyof typeof tableData.value].findIndex(item => item === row);
  inputDialogVisible.value = true;
};

// 删除总能耗
const removeTotalEnergy = (index: number) => {
  totalEnergyData.value.splice(index, 1);
};

// 删除行数据
const removeRow = (tabName: string, index: number) => {
  tableData.value[tabName as keyof typeof tableData.value].splice(index, 1);
};

// 确认添加或修改
const handleConfirm = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(valid => {
    if (valid) {
      if (activeTab.value === "total") {
        if (isEdit.value && editIndex.value > -1) {
          totalEnergyData.value[editIndex.value] = { ...formData.value };
        } else {
          totalEnergyData.value.push({ ...formData.value });
        }
      } else {
        if (isEdit.value && editIndex.value > -1) {
          tableData.value[activeTab.value as keyof typeof tableData.value][editIndex.value] = { ...formData.value };
        } else {
          tableData.value[activeTab.value as keyof typeof tableData.value].push({ ...formData.value });
        }
      }
      inputDialogVisible.value = false;
    }
  });
};
</script>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  margin-bottom: 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #dddddd;
  border-radius: 8px;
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
}
.nav-button:hover {
  background-color: #007d6a;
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
  color: #777777;
  text-align: center;
  cursor: pointer;
  background-color: #f9f9f9;
  border: 1px solid #dcdcdc;
  border-radius: 5px;
  transition: all 0.3s;
}
.step-box.active {
  font-weight: bold;
  color: #009688;
  background-color: #e6f5f3;
  border-color: #009688;
}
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
.table-container {
  padding: 20px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}
.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--el-border-color-light);
}
.table-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.table-actions {
  margin-bottom: 16px;
}
:deep(.el-tabs__content) {
  padding: 20px;
}
.allocation-input-dialog :deep(.el-dialog__body) {
  padding: 0 20px 30px;
}
:deep(.el-table) {
  margin-top: 16px;
}
:deep(.el-input-group__append) {
  padding: 0 10px;
}
</style>
