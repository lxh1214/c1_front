<script setup lang="ts">
import { Position, Handle } from "@vue-flow/core"; // 导入 Position 类型
import { NodeToolbar } from "@vue-flow/node-toolbar";
import { computed } from "vue"; // 添加 computed 导入

// props 类型定义
const props = defineProps({
  id: String,
  data: {
    type: Object,
    required: true,
    default: () => ({
      toolbarVisible: false,
      toolbarPosition: "top" as Position,
      output: "",
      label: "",
      consumption: "",
      unit: ""
    })
  }
});

const actions = computed(() => {
  return ["删除"];
});

// 发射事件
defineEmits(["toolbar-action"]);
const handleType = "output";
</script>
<template>
  <NodeToolbar :is-visible="data.toolbarVisible" :position="data.toolbarPosition as Position">
    <button v-for="action of actions" :key="action" type="button" @click="$emit('toolbar-action', action, props.id, handleType)">
      {{ action }}
    </button>
  </NodeToolbar>
  <div style="display: flex; align-items: center; justify-content: space-between; width: 100%">
    <div style="display: flex; align-items: center">
      <img v-if="data.output === 1" style="width: 20px; margin-right: 6px" src="@/assets/images/wastGas.svg" />
      <img v-if="data.output === 2" style="width: 20px; margin-right: 6px" src="@/assets/images/wasteWater.svg" />
      <img v-if="data.output === 3" style="width: 20px; margin-right: 6px" src="@/assets/images/solidWaste.svg" />
      {{ data.label }}
    </div>

    <div style="display: flex; align-items: center"></div>
  </div>

  <Handle
    type="target"
    :position="Position.Top"
    id="top"
    style="width: 40px; height: 7px; background-color: #d4237a; border-radius: 4px"
  />
</template>

<style>
.vue-flow__node-input {
  width: 150px;
  padding: 8px;
  color: #d4237a;
  background: #fff6fc;
  border: 1px solid #d4237a;
  border-radius: 8px;
  box-shadow: 0 0 10px rgb(0 0 0 / 20%);
}
.vue-flow__node-input.selected {
  box-shadow: 0 0 0 0.1px #d4237a;
}
</style>
