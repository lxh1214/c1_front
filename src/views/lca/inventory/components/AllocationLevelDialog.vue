<template>
  <OptionSelectDialog v-model="dialogVisible" :title="title" :width="width" :options="options" @select="handleSelect" />
</template>

<script setup lang="ts" name="AllocationLevelDialog">
import { ref, computed } from "vue";
import OptionSelectDialog from "@/components/OptionSelectDialog/index.vue";
import type { OptionItem } from "@/components/OptionSelectDialog/interface";
import { Document, Connection, Platform } from "@element-plus/icons-vue";

export interface AllocationLevelDialogProps {
  /** 对话框标题 */
  title?: string;
  /** 对话框宽度 */
  width?: string;
}

export interface AllocationLevelDialogEmits {
  /** 选择分配层次事件 */
  (e: "select", value: string): void;
}

withDefaults(defineProps<AllocationLevelDialogProps>(), {
  title: "选择分配层次",
  width: "500px"
});

const emit = defineEmits<AllocationLevelDialogEmits>();

const dialogVisible = ref(false);

// 分配层次选项配置
const options = computed<OptionItem[]>(() => [
  {
    label: "组织层",
    value: "组织层",
    icon: Document,
    description: "从组织进行分配"
  },
  {
    label: "产线层",
    value: "产线层",
    icon: Connection,
    description: "按产线进行分配"
  },
  {
    label: "设备层",
    value: "设备层",
    icon: Platform,
    description: "按设备进行分配"
  }
]);

// 处理选择
const handleSelect = (value: string | number) => {
  emit("select", String(value));
};

// 打开对话框
const openDialog = () => {
  dialogVisible.value = true;
};

// 暴露方法给父组件
defineExpose({
  openDialog
});
</script>
