<template>
  <TableSelectDialog
    v-model:visible="dialogVisible"
    :title="`选择${energyLabel}的碳排放因子`"
    :data="displayFactors"
    :columns="columns"
    row-key="id"
    :searchable="true"
    :search-fields="['factorLabel', 'factorCode']"
    search-placeholder="请输入因子名称或编号"
    :multiple="false"
    :hide-selection="true"
    :initial-selected="modelValue"
    width="1500px"
    max-height="400px"
    :show-operation-column="true"
    operation-label="操作"
    operation-width="150"
    @cancel="handleCancel"
  >
    <!-- 操作列内容插槽 -->
    <template #operation="{ row: factor }">
      <el-button type="primary" link :icon="CirclePlus" @click="selectFactor(factor)" :disabled="selectedFactorId === factor.id">
        {{ selectedFactorId === factor.id ? "已选择" : "选择" }}
      </el-button>
    </template>

    <!-- 自定义底部按钮 -->
    <template #footer="{ handleCancel: cancelHandler }">
      <span class="dialog-footer">
        <el-button @click="cancelHandler">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :disabled="!selectedFactorId">确认选择</el-button>
      </span>
    </template>
  </TableSelectDialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { CirclePlus } from "@element-plus/icons-vue";
import { emissionStageType, unitType, regionType } from "@/utils/serviceDict";
import TableSelectDialog from "@/components/TableSelectDialog/index.vue";
import type { TableColumn } from "@/components/TableSelectDialog/interface";
import { getUpstreamEmissionFactorsApi, getUseEmissionFactorsApi } from "@/api/modules/emissionFactor";

interface EmissionFactor {
  id?: number; // 因子ID
  factorCode: string; // 因子编号
  factorLabel: string; // 因子名称
  emissionStage: number; // 排放阶段（1=上游，2=使用阶段）
  factorValue: number; // 因子数值
  factorUnit: number | string; // 因子单位
  region: number; // 地域代表性
  source?: string; // 数据来源
  dataYear?: string; // 数据时间(年份)
  createTime?: string; // 创建时间
}

const props = defineProps<{
  visible: boolean;
  energyLabel: string;
  modelValue?: number | null; // 当前已选因子 factorId
  emissionStage: 1 | 2; // 排放阶段：1=上游，2=使用阶段
}>();

const emit = defineEmits<{
  (e: "update:visible", v: boolean): void;
  (e: "update:modelValue", v: number | null): void;
}>();

// 存储从接口获取的因子列表
const emissionFactorList = ref<EmissionFactor[]>([]);

// 根据排放阶段获取排放因子数据
const fetchEmissionFactors = async () => {
  try {
    let response;
    if (props.emissionStage === 1) {
      // 获取上游碳排因子（emissionStage === 1）
      response = await getUpstreamEmissionFactorsApi();
    } else {
      // 获取使用阶段碳排因子（emissionStage === 2）
      response = await getUseEmissionFactorsApi();
    }
    emissionFactorList.value = response.data || [];
  } catch (error) {
    emissionFactorList.value = [];
  }
};

// 使用接口获取的数据
const displayFactors = computed(() => {
  return emissionFactorList.value;
});

// 定义表格列配置（与 carbonFactor/index.vue 保持一致，使用 enum 自动匹配）
const columns = computed<TableColumn[]>(() => [
  { prop: "factorCode", label: "因子编号", width: 100 },
  { prop: "factorLabel", label: "因子名称", minWidth: 100, tooltip: true },
  {
    prop: "emissionStage",
    label: "排放阶段",
    width: 120,
    enum: emissionStageType,
    fieldNames: { label: "label", value: "value" }
  },
  { prop: "factorValue", label: "因子数值", width: 120 },
  {
    prop: "factorUnit",
    label: "因子单位",
    width: 100,
    enum: unitType,
    fieldNames: { label: "label", value: "value" }
  },
  {
    prop: "region",
    label: "地域代表性",
    width: 100,
    enum: regionType,
    fieldNames: { label: "label", value: "value" }
  },
  { prop: "source", label: "数据来源", minWidth: 200, tooltip: true },
  { prop: "dataYear", label: "数据时间", width: 100 },
  { prop: "createTime", label: "创建时间", width: 160 }
]);

// 内部状态（使用 factorId 作为唯一标识）
const selectedFactorId = ref<number | null>(props.modelValue || null);

// 监听外部 modelValue 变化
watch(
  () => props.modelValue,
  newVal => {
    selectedFactorId.value = newVal || null;
  }
);

// 计算弹窗显示状态
const dialogVisible = computed({
  get: () => props.visible,
  set: (val: boolean) => emit("update:visible", val)
});

// 监听弹窗打开或排放阶段变化，加载数据
watch(
  [() => props.visible, () => props.emissionStage],
  async ([visible]) => {
    if (visible) {
      // 弹窗打开时根据排放阶段获取对应的因子数据
      await fetchEmissionFactors();
    }
  },
  { immediate: true }
);

// 选择因子
const selectFactor = (factor: EmissionFactor) => {
  if (factor.id) {
    selectedFactorId.value = factor.id;
  }
};

// 确认选择
const handleConfirm = () => {
  if (!selectedFactorId.value) return;

  emit("update:modelValue", selectedFactorId.value);
  emit("update:visible", false);
};

// 取消
const handleCancel = () => {
  // 重置为外部传入的值
  selectedFactorId.value = props.modelValue || null;
};
</script>

<style scoped>
.dialog-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
</style>
