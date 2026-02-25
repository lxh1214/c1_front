<script setup lang="ts">
import { Position, Handle } from "@vue-flow/core";
import { NodeToolbar } from "@vue-flow/node-toolbar";

// props 类型定义
const props = defineProps({
  id: String,
  data: {
    type: Object,
    required: true,
    default: () => ({
      toolbarVisible: false,
      toolbarPosition: "top" as Position,
      label: ""
    })
  }
});

// 发射事件
defineEmits(["toolbar-action"]);
const actions = ["添加", "删除"];
</script>

<template>
  <NodeToolbar :is-visible="data.toolbarVisible" :position="data.toolbarPosition as Position">
    <button v-for="action of actions" :key="action" type="button" @click="$emit('toolbar-action', action, props.id)">
      {{ action }}
    </button>
  </NodeToolbar>
  <div>
    <span class="node-label">
      {{ data.label }}
    </span>
  </div>
  <Handle
    type="target"
    :position="Position.Left"
    id="left"
    style="width: 7px; height: 23px; background-color: #009688; border-radius: 4px"
  />
  <Handle
    type="source"
    :position="Position.Right"
    id="right"
    style="width: 7px; height: 23px; background-color: #009688; border-radius: 4px"
  />
</template>

<style scoped>
.node-label {
  display: block;
  font-size: 16px;
  font-weight: 600;
  color: var(--el-color-primary);
}
</style>
