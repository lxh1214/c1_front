<template>
  <TableSelectDialog
    v-model:visible="dialogVisible"
    title="选择设备"
    :data="displayEquipments"
    :columns="columns"
    row-key="id"
    :searchable="true"
    :search-fields="['equipmentId', 'equipmentName']"
    search-placeholder="请输入序列号或名称"
    :multiple="false"
    :hide-selection="true"
    :initial-selected="modelValue"
    width="1500px"
    max-height="500px"
    :show-operation-column="true"
    operation-label="操作"
    operation-width="150"
    @cancel="handleCancel"
  >
    <!-- 操作列内容插槽 -->
    <template #operation="{ row: equipment }">
      <el-button type="primary" link @click="selectEquipment(equipment)" :disabled="selectedEquipmentId === equipment.id">
        {{ selectedEquipmentId === equipment.id ? "已选择" : "选择" }}
      </el-button>
      <el-button
        v-if="isBindingMode"
        type="danger"
        link
        @click="removeEquipmentBinding(equipment)"
        :disabled="!isEquipmentBound(equipment)"
      >
        删除
      </el-button>
    </template>

    <!-- 自定义底部按钮 -->
    <template #footer="{ handleCancel: cancelHandler }">
      <span class="dialog-footer">
        <el-button @click="cancelHandler">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :disabled="!selectedEquipmentId">确认选择</el-button>
      </span>
    </template>
  </TableSelectDialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import TableSelectDialog from "@/components/TableSelectDialog/index.vue";
import type { TableColumn } from "@/components/TableSelectDialog/interface";
import { getAllEquipmentsApi } from "@/api/modules/equipment";
import { Equipment } from "@/api/interface";

interface EquipmentSelectDialogProps {
  visible: boolean;
  modelValue?: number | string | null;
  currentBindings?: Array<{ equipmentId: number | string }>;
  isBindingMode?: boolean;
}

const props = withDefaults(defineProps<EquipmentSelectDialogProps>(), {
  modelValue: null,
  currentBindings: () => [],
  isBindingMode: false
});

const emit = defineEmits<{
  (e: "update:visible", v: boolean): void;
  (e: "select", equipment: Equipment.ResEquipment): void;
  (e: "remove-binding", equipment: Equipment.ResEquipment): void;
}>();

// 存储从接口获取的设备列表
const equipmentList = ref<Equipment.ResEquipment[]>([]);

// 获取设备列表
const fetchEquipments = async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;
    const response = await getAllEquipmentsApi({ userId });
    equipmentList.value = response.data || [];
  } catch (error) {
    console.error("获取设备列表失败:", error);
    equipmentList.value = [];
  }
};

// 显示的设备列表
const displayEquipments = computed(() => equipmentList.value);

// 定义表格列配置
const columns = computed<TableColumn[]>(() => [
  { prop: "equipmentId", label: "序列号", width: 120 },
  { prop: "equipmentName", label: "设备名称", minWidth: 150, tooltip: true },
  { prop: "ratedPower", label: "额定功率", width: 120 },
  { prop: "functionDescription", label: "功能描述", minWidth: 200, tooltip: true },
  { prop: "safetyInstructions", label: "操作文本", minWidth: 200, tooltip: true }
]);

// 内部状态（使用设备ID作为唯一标识）
const selectedEquipmentId = ref<string | number | null>(props.modelValue ? props.modelValue : null);

// 监听外部 modelValue 变化
watch(
  () => props.modelValue,
  newVal => {
    selectedEquipmentId.value = newVal || null;
  }
);

// 计算弹窗显示状态
const dialogVisible = computed({
  get: () => props.visible,
  set: (val: boolean) => emit("update:visible", val)
});

// 监听弹窗打开，加载数据
watch(
  () => props.visible,
  async visible => {
    if (visible) {
      await fetchEquipments();
    }
  },
  { immediate: true }
);

// 判断设备是否已绑定
const isEquipmentBound = (equipment: Equipment.ResEquipment): boolean => {
  if (!props.isBindingMode || !props.currentBindings) return false;
  return props.currentBindings.some(binding => String(binding.equipmentId) === String(equipment.id));
};

// 选择设备
const selectEquipment = (equipment: Equipment.ResEquipment) => {
  if (equipment.id) {
    selectedEquipmentId.value = equipment.id;
  }
};

// 确认选择
const handleConfirm = () => {
  if (!selectedEquipmentId.value) return;

  const selectedEquipment = equipmentList.value.find(eq => String(eq.id) === String(selectedEquipmentId.value));
  if (selectedEquipment) {
    emit("select", selectedEquipment);
    emit("update:visible", false);
  }
};

// 取消
const handleCancel = () => {
  selectedEquipmentId.value = props.modelValue || null;
};

// 删除设备绑定
const removeEquipmentBinding = (equipment: Equipment.ResEquipment) => {
  ElMessageBox.confirm("是否从绑定列表中移除该设备？", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  })
    .then(() => {
      emit("remove-binding", equipment);
      ElMessage.success("已移除设备绑定");
    })
    .catch(() => {
      // 用户取消
    });
};
</script>

<style scoped>
.dialog-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
</style>
