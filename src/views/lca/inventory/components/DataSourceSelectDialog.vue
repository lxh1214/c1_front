<template>
  <OptionSelectDialog v-model="dialogVisible" title="选择数据来源" width="500px" :options="options" @select="handleSelect" />
</template>

<script setup lang="ts" name="DataSourceSelectDialog">
import { computed } from "vue";
import OptionSelectDialog from "@/components/OptionSelectDialog/index.vue";
import type { OptionItem } from "@/components/OptionSelectDialog/interface";
import { Edit, Document, Connection, Share, Platform } from "@element-plus/icons-vue";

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

// 数据来源选项配置
const options = computed<OptionItem[]>(() => [
  {
    label: "手工录入",
    value: "manual",
    icon: Edit,
    description: "手工录入数据"
  },
  {
    label: "LCI数据库",
    value: "database",
    icon: Document,
    description: "从LCI数据库中获取"
  },
  {
    label: "物联网系统",
    value: "iot",
    icon: Connection,
    description: "从物联网设备实时获取数据"
  },
  {
    label: "企业信息系统",
    value: "enterpriseSystem",
    icon: Platform,
    description: "从企业信息系统中获取"
  },
  {
    label: "分配获取",
    value: "allocation",
    icon: Share,
    description: "从分配数据中获取"
  }
]);

// 处理选择
const handleSelect = (value: string | number) => {
  emit("select", String(value));
};
</script>
