<script setup lang="ts">
import { Handle, Position } from "@vue-flow/core"; // 导入 Position 类型
import { NodeToolbar } from "@vue-flow/node-toolbar";

// props 类型定义
const props = defineProps({
  id: String,
  data: {
    type: Object,
    required: true,
    materialID: String,
    default: () => ({
      toolbarVisible: false,
      toolbarPosition: "top" as Position,
      label: "",
      consumption: "",
      unit: ""
    })
  }
});

// 发射事件
defineEmits(["toolbar-action"]);
const actions = ["详情", "编辑", "删除"];
</script>
<template>
  <NodeToolbar :is-visible="data.toolbarVisible" :position="data.toolbarPosition as Position">
    <button
      v-for="action of actions"
      :key="action"
      type="button"
      @click="$emit('toolbar-action', action, props.data.materialID, 1)"
    >
      {{ action }}
    </button>
  </NodeToolbar>
  {{ data.label }}
  <Handle type="source" :position="Position.Right" id="right" />
  <Handle type="target" :position="Position.Left" id="left" />
</template>
