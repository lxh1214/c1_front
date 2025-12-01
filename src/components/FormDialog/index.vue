<template>
  <el-dialog
    :model-value="visible"
    @update:model-value="handleVisibleChange"
    :title="title"
    :width="width"
    :close-on-click-modal="false"
    append-to-body
  >
    <el-form ref="formRef" :model="formData" :rules="computedRules" :label-width="labelWidth" :disabled="isView">
      <el-form-item
        v-for="field in fields"
        :key="field.prop"
        :label="field.label"
        :prop="field.prop"
        :label-width="field.labelWidth || labelWidth"
      >
        <!-- 输入框 -->
        <el-input
          v-if="field.type === 'input'"
          v-model="formData[field.prop]"
          :placeholder="field.placeholder"
          :disabled="field.disabled || isView"
          :clearable="field.clearable !== false"
          @input="handleInput(field, $event)"
        />

        <!-- 数字输入框 -->
        <el-input
          v-else-if="field.type === 'number'"
          v-model="formData[field.prop]"
          :placeholder="field.placeholder"
          :disabled="field.disabled || isView"
          :clearable="field.clearable !== false"
          @input="handleInput(field, $event)"
        />

        <!-- 下拉选择 -->
        <el-select
          v-else-if="field.type === 'select'"
          v-model="formData[field.prop]"
          :placeholder="field.placeholder"
          :disabled="field.disabled || isView"
          :clearable="field.clearable !== false"
          :filterable="field.filterable"
          :remote="!!field.remoteMethod"
          :remote-method="field.remoteMethod"
        >
          <el-option v-for="option in getSelectOptions(field)" :key="option.value" :label="option.label" :value="option.value" />
        </el-select>

        <!-- 文本域 -->
        <el-input
          v-else-if="field.type === 'textarea'"
          v-model="formData[field.prop]"
          type="textarea"
          :placeholder="field.placeholder"
          :disabled="field.disabled || isView"
          :clearable="field.clearable !== false"
          :rows="field.rows || 3"
        />

        <!-- 日期选择器 -->
        <el-date-picker
          v-else-if="field.type === 'date'"
          v-model="formData[field.prop]"
          :placeholder="field.placeholder"
          :disabled="field.disabled || isView"
          :clearable="field.clearable !== false"
          type="date"
          value-format="YYYY-MM-DD"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button v-if="!isView" type="primary" @click="handleSubmit">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts" name="FormDialog">
import { ref, computed } from "vue";
import { ElMessage, FormInstance } from "element-plus";
import type { FormDialogProps, FormDialogEmits, FormFieldConfig } from "./interface";

const props = withDefaults(defineProps<FormDialogProps>(), {
  width: "400px",
  isView: false,
  labelWidth: "80px"
});

const emit = defineEmits<FormDialogEmits>();

const formRef = ref<FormInstance>();

// 计算验证规则
const computedRules = computed(() => {
  const rules: Record<string, any[]> = { ...props.rules };

  props.fields.forEach(field => {
    if (!rules[field.prop]) {
      rules[field.prop] = [];
    }

    // 如果字段配置了必填，添加必填规则
    if (field.required && !rules[field.prop].some(rule => rule.required)) {
      rules[field.prop].push({
        required: true,
        message: field.requiredMessage || `请输入${field.label}`,
        trigger: "blur"
      });
    }

    // 如果字段有自定义验证器，添加验证器
    if (field.validator) {
      rules[field.prop].push({ validator: field.validator, trigger: "blur" });
    }
  });

  return rules;
});

// 获取 Select 选项（支持字典数据自动转换）
const getSelectOptions = (field: FormFieldConfig) => {
  // 优先使用已转换的 options
  if (field.options) {
    return field.options;
  }
  // 如果有字典数据，自动转换
  if (field.dict) {
    return field.dict.map(item => ({
      label: item.label,
      value: item.value
    }));
  }
  return [];
};

// 数字验证方法（抽象层统一处理）
const validateNumber = (value: string): string => {
  let result = String(value || "");
  if (isNaN(Number(result))) {
    result = result.replace(/[^0-9.]/g, "");
  }
  // 移除开头的零
  result = result.replace(/^0+(?=\d)/, "");
  return result;
};

// 处理输入事件
const handleInput = (field: FormFieldConfig, value: any) => {
  // 如果启用了数字验证，先进行数字验证
  if (field.type === "number" && field.numberValidation) {
    const validatedValue = validateNumber(String(value || ""));
    props.formData[field.prop] = validatedValue;
  }

  // 执行自定义输入处理
  if (field.onInput) {
    field.onInput(value, props.formData);
  }
};

// 处理可见性变化
const handleVisibleChange = (value: boolean) => {
  emit("update:visible", value);
  if (!value) {
    formRef.value?.clearValidate();
  }
};

// 处理取消
const handleCancel = () => {
  emit("cancel");
  emit("update:visible", false);
};

// 处理提交
const handleSubmit = () => {
  formRef.value?.validate(valid => {
    if (!valid) {
      ElMessage.warning("请完善表单信息");
      return;
    }
    emit("submit", { ...props.formData });
  });
};

// 暴露方法给父组件
defineExpose({
  validate: () => formRef.value?.validate(),
  clearValidate: () => formRef.value?.clearValidate(),
  resetFields: () => formRef.value?.resetFields()
});
</script>

<style scoped>
.dialog-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
:deep(.el-form-item:first-child) {
  margin-top: 20px;
}
</style>
