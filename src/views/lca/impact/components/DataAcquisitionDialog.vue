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

<script setup lang="ts" name="DataAcquisitionDialog">
import { ref, reactive, computed } from "vue";
import FormDialog from "@/components/FormDialog/index.vue";
import type { FormFieldConfig } from "@/components/FormDialog/interface";

export interface DataAcquisitionDialogProps {
  title?: string;
  width?: string;
  labelWidth?: string;
}

export interface DataAcquisitionDialogEmits {
  (e: "submit", data: { value: string; samplingNote: string }): void;
  (e: "cancel"): void;
}

withDefaults(defineProps<DataAcquisitionDialogProps>(), {
  title: "数据获取",
  width: "500px",
  labelWidth: "120px"
});

const emit = defineEmits<DataAcquisitionDialogEmits>();

const dialogVisible = ref(false);

const formData = reactive<{
  value: string;
  unit: string;
  samplingNote: string;
}>({
  value: "",
  unit: "",
  samplingNote: ""
});

const rules = reactive({
  value: [{ required: true, message: "请输入数值", trigger: "blur" }]
});

const fields = computed<FormFieldConfig[]>(() => [
  {
    prop: "value",
    label: "数值",
    type: "number",
    placeholder: "请输入数值",
    required: true,
    requiredMessage: "请输入数值",
    numberValidation: true
  },
  {
    prop: "unit",
    label: "单位",
    type: "input",
    placeholder: "",
    disabled: true
  },
  {
    prop: "samplingNote",
    label: "取样程序表述",
    type: "textarea",
    placeholder: "请输入取样程序表述"
  }
]);

const openDialog = (value?: string | number, unit?: string, samplingNote?: string) => {
  formData.value = value != null ? String(value) : "";
  formData.unit = unit || "";
  formData.samplingNote = samplingNote || "";
  dialogVisible.value = true;
};

const handleSubmit = (data: Record<string, any>) => {
  emit("submit", {
    value: data.value,
    samplingNote: data.samplingNote
  });
  dialogVisible.value = false;
};

const handleCancel = () => {
  emit("cancel");
  dialogVisible.value = false;
};

defineExpose({
  openDialog
});
</script>
