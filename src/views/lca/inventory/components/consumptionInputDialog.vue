<template>
  <FormDialog
    v-model:visible="dialogVisible"
    :title="title"
    :width="width"
    :fields="fields"
    :form-data="formData"
    :rules="rules"
    :label-width="labelWidth"
    @submit="handleSubmit"
    @cancel="handleCancel"
  />
</template>

<script setup lang="ts" name="ConsumptionInputDialog">
import { ref, reactive, computed } from "vue";
import FormDialog from "@/components/FormDialog/index.vue";
import type { FormFieldConfig } from "@/components/FormDialog/interface";
import { IOUnitType } from "@/utils/serviceDict";

export interface ConsumptionInputDialogProps {
  /** 对话框标题 */
  title?: string;
  /** 对话框宽度 */
  width?: string;
  /** 标签宽度 */
  labelWidth?: string;
  /** 初始消耗量 */
  initialConsumption?: string | number;
  /** 初始单位 */
  initialUnit?: string | number;
}

export interface ConsumptionInputDialogEmits {
  /** 提交事件，返回消耗量、单位和取样过程表述 */
  (e: "submit", data: { consumption: string; unit: string | number; samplingNote: string }): void;
  /** 取消事件 */
  (e: "cancel"): void;
}

withDefaults(defineProps<ConsumptionInputDialogProps>(), {
  title: "编辑数量与单位",
  width: "500px",
  labelWidth: "80px"
});

const emit = defineEmits<ConsumptionInputDialogEmits>();

const dialogVisible = ref(false);

// 表单数据（参考 drawer 的实现方式，unit 使用数字类型以匹配 IOUnitType 的 value）
const formData = reactive<{
  consumption: string;
  unit: number | string;
  samplingNote: string;
}>({
  consumption: "",
  unit: "",
  samplingNote: ""
});

// 验证规则
const rules = reactive({
  consumption: [{ required: true, message: "请输入数量", trigger: "blur" }],
  unit: [{ required: true, message: "请选择单位", trigger: "blur" }]
});

// 字段配置（参考 drawer 设计，直接传入字典数据，不做转换）
const fields = computed<FormFieldConfig[]>(() => [
  {
    prop: "consumption",
    label: "数量",
    type: "number",
    placeholder: "请输入数量",
    required: true,
    requiredMessage: "请输入数量",
    numberValidation: true // 启用数字验证
  },
  {
    prop: "unit",
    label: "单位",
    type: "select",
    placeholder: "请选择单位",
    required: true,
    requiredMessage: "请选择单位",
    dict: IOUnitType // 直接传入字典数据，抽象层会自动转换
  },
  {
    prop: "samplingNote",
    label: "取样过程表述",
    type: "textarea",
    placeholder: "请输入取样过程表述",
    required: false,
    rows: 4
  }
]);

const openDialog = (consumption?: string | number, unit?: string | number, samplingNote?: string) => {
  if (consumption != null && consumption !== "") {
    formData.consumption = String(consumption);
  } else {
    formData.consumption = "";
  }
  if (unit != null && unit !== "") {
    formData.unit = Number(unit);
  } else {
    formData.unit = "";
  }
  formData.samplingNote = samplingNote != null ? String(samplingNote) : "";
  dialogVisible.value = true;
};

// 处理提交
const handleSubmit = (data: Record<string, any>) => {
  emit("submit", {
    consumption:
      data.consumption !== undefined && data.consumption !== null && data.consumption !== "" ? String(data.consumption) : "",
    unit: data.unit !== undefined && data.unit !== null && data.unit !== "" ? data.unit : "",
    samplingNote: data.samplingNote || ""
  });
  dialogVisible.value = false;
};

// 处理取消
const handleCancel = () => {
  emit("cancel");
  dialogVisible.value = false;
};

// 暴露方法给父组件
defineExpose({
  openDialog
});
</script>
