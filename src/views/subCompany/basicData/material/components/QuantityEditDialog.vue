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

<script setup lang="ts" name="QuantityEditDialog">
import { ref, reactive, computed } from "vue";
import FormDialog from "@/components/FormDialog/index.vue";
import type { FormFieldConfig } from "@/components/FormDialog/interface";
import { referenceFlowUnitType } from "@/utils/serviceDict";

export interface QuantityEditDialogProps {
  /** 对话框标题 */
  title?: string;
  /** 对话框宽度 */
  width?: string;
  /** 标签宽度 */
  labelWidth?: string;
  /** 初始用量值 */
  initialQuantityValue?: string | number | null;
  /** 初始单位 */
  initialQuantityUnit?: string | number | null;
}

export interface QuantityEditDialogEmits {
  /** 提交事件，返回用量和单位 */
  (e: "submit", data: { quantityValue: number | null; quantityUnit: number | null }): void;
  /** 取消事件 */
  (e: "cancel"): void;
}

withDefaults(defineProps<QuantityEditDialogProps>(), {
  title: "编辑用量和单位",
  width: "500px",
  labelWidth: "100px"
});

const emit = defineEmits<QuantityEditDialogEmits>();

const dialogVisible = ref(false);

// 表单数据
const formData = reactive<{
  quantityValue: string | number | null;
  quantityUnit: number | string | null;
}>({
  quantityValue: "",
  quantityUnit: null
});

// 验证规则（用量和单位都不是必填的）
const rules = reactive({});

// 字段配置
const fields = computed<FormFieldConfig[]>(() => [
  {
    prop: "quantityValue",
    label: "用量",
    type: "number",
    placeholder: "请输入用量",
    required: false,
    numberValidation: true // 启用数字验证
  },
  {
    prop: "quantityUnit",
    label: "单位",
    type: "select",
    placeholder: "请选择单位",
    required: false,
    dict: referenceFlowUnitType, // 直接传入字典数据，抽象层会自动转换
    clearable: true
  }
]);

const openDialog = (quantityValue?: string | number | null, quantityUnit?: string | number | null) => {
  if (quantityValue != null && quantityValue !== "") {
    formData.quantityValue = String(quantityValue);
  } else {
    formData.quantityValue = "";
  }
  if (quantityUnit != null && quantityUnit !== "") {
    formData.quantityUnit = Number(quantityUnit);
  } else {
    formData.quantityUnit = null;
  }
  dialogVisible.value = true;
};

// 处理提交
const handleSubmit = (data: Record<string, any>) => {
  emit("submit", {
    quantityValue:
      data.quantityValue !== undefined && data.quantityValue !== null && data.quantityValue !== ""
        ? Number(data.quantityValue)
        : null,
    quantityUnit:
      data.quantityUnit !== undefined && data.quantityUnit !== null && data.quantityUnit !== "" ? Number(data.quantityUnit) : null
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
