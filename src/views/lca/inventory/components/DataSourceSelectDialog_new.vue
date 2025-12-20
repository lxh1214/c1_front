<template>
  <el-dialog v-model="dialogVisible" title="选择数据来源" width="500px" append-to-body class="data-source-dialog">
    <div class="option-select-options">
      <div v-for="option in currentOptions" :key="option.value" class="option-select-item" @click="handleSelect(option.value)">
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
    <div v-if="step > 1" class="dialog-footer">
      <el-button @click="step = 1">返回上一步</el-button>
    </div>
  </el-dialog>
</template>

<script setup lang="ts" name="DataSourceSelectDialog">
import { computed, ref, watch } from "vue";
import { Edit, Share } from "@element-plus/icons-vue";
import type { Component } from "vue";

interface OptionItem {
  label: string;
  value: string | number;
  icon?: Component;
  description?: string;
}

const props = defineProps<{
  visible: boolean;
}>();

const emit = defineEmits<{
  (e: "update:visible", visible: boolean): void;
  (e: "select", sourceType: string): void;
}>();

const dialogVisible = computed({
  get: () => props.visible,
  set: val => emit("update:visible", val)
});

const step = ref(1);

watch(
  () => props.visible,
  val => {
    if (val) {
      step.value = 1;
    }
  }
);

const currentOptions = computed<OptionItem[]>(() => {
  if (step.value === 1) {
    return [
      {
        label: "详细数值",
        value: "manual_process",
        icon: Edit,
        description: "我知道每一个工艺消耗了多少资源"
      },
      {
        label: "总体数值",
        value: "total_value_step",
        icon: Share,
        description: "我只知道这个产品总共消耗多少资源"
      }
    ];
  } else {
    return [
      {
        label: "手动输入",
        value: "manual_total",
        icon: Edit,
        description: "我知道数值"
      },
      {
        label: "分配获取",
        value: "allocation",
        icon: Share,
        description: "使用分配方法"
      }
    ];
  }
});

const handleSelect = (value: string | number) => {
  if (value === "total_value_step") {
    step.value = 2;
  } else {
    emit("select", String(value));
    emit("update:visible", false);
  }
};
</script>

<style scoped lang="scss">
/* 选项容器 */
.option-select-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
}

/* 单个选项样式 */
.option-select-item {
  display: flex;
  align-items: center;
  padding: 16px;
  cursor: pointer;
  background: #ffffff;
  border: 1px solid #e6f5f3;
  border-radius: 8px;
  transition: all 0.3s;
}

/* 选项悬停效果 */
.option-select-item:hover {
  border-color: #009688;
  box-shadow: 0 2px 12px rgb(0 0 0 / 10%);
  transform: translateY(-2px);
}

/* 图标容器 */
.option-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin-right: 16px;
  color: #009688;
  background: #e6f5f3;
  border-radius: 8px;
}

/* 信息容器 */
.option-info {
  flex: 1;
  min-width: 0;

  h4 {
    margin: 0 0 4px;
    font-size: 16px;
    color: #303133;
  }

  p {
    margin: 0;
    font-size: 13px;
    color: #909399;
  }
}

.dialog-footer {
  padding: 0 20px 20px;
  text-align: right;
}
</style>
