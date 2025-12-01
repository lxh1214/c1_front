<template>
  <el-dialog :model-value="modelValue" :title="title" :width="width" append-to-body @update:model-value="handleUpdateModelValue">
    <div class="option-select-options">
      <div v-for="option in options" :key="option.value" class="option-select-item" @click="handleSelect(option.value)">
        <div v-if="option.icon" class="option-icon">
          <el-icon :size="24">
            <component :is="option.icon" />
          </el-icon>
        </div>
        <div class="option-info">
          <h4>{{ option.label }}</h4>
          <p v-if="option.description">{{ option.description }}</p>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts" name="OptionSelectDialog">
import { OptionSelectDialogProps, OptionSelectDialogEmits } from "./interface";

// 定义 props，使用 withDefaults 设置默认值
withDefaults(defineProps<OptionSelectDialogProps>(), {
  title: "请选择",
  width: "500px"
});

// 定义 emits
const emit = defineEmits<OptionSelectDialogEmits>();

// 处理 v-model 更新
const handleUpdateModelValue = (value: boolean) => {
  emit("update:modelValue", value);
};

// 处理选项选择
const handleSelect = (value: string | number) => {
  emit("select", value);
  emit("update:modelValue", false);
};
</script>

<style scoped lang="scss">
@import "./index.scss";
</style>
