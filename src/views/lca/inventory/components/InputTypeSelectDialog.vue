<template>
  <OptionSelectDialog v-model="dialogVisible" :title="title" :width="width" :options="options" @select="handleSelect" />
</template>

<script setup lang="ts" name="InputTypeSelectDialog">
import { ref, computed } from "vue";
import OptionSelectDialog from "@/components/OptionSelectDialog/index.vue";
import type { OptionItem } from "@/components/OptionSelectDialog/interface";
import { Lightning, Pear, Box } from "@element-plus/icons-vue";

export interface InputTypeSelectDialogProps {
  /** 对话框标题 */
  title?: string;
  /** 对话框宽度 */
  width?: string;
}

export interface InputTypeSelectDialogEmits {
  /** 选择输入类型事件 */
  (e: "select", value: number): void;
}

withDefaults(defineProps<InputTypeSelectDialogProps>(), {
  title: "选择输入类型",
  width: "500px"
});

const emit = defineEmits<InputTypeSelectDialogEmits>();

const dialogVisible = ref(false);

// 输入类型选项配置
const options = computed<OptionItem[]>(() => [
  {
    label: "能耗输入",
    value: 1,
    icon: Lightning,
    description: "电能、天然气、柴油、煤炭等能源消耗"
  },
  {
    label: "水资源输入",
    value: 2,
    icon: Pear,
    description: "自来水、工业用水等水资源消耗"
  },
  {
    label: "原辅材料输入",
    value: 3,
    icon: Box,
    description: "原材料、辅料等物质消耗"
  }
]);

// 处理选择
const handleSelect = (value: string | number) => {
  emit("select", Number(value));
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
