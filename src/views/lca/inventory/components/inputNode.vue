<script setup lang="ts">
import { Position, Handle } from "@vue-flow/core"; // 导入 Position 类型
import { NodeToolbar } from "@vue-flow/node-toolbar";
import { inputType } from "@/utils/serviceDict";
import { computed } from "vue";

// props 类型定义
const props = defineProps({
  id: String,
  data: {
    type: Object,
    required: true,
    default: () => ({
      toolbarVisible: false,
      toolbarPosition: "top" as Position,
      label: "",
      consumption: "",
      unit: ""
    })
  }
});

const actions = computed(() => {
  return ["详情", "删除"];
});

const handleType = "input";
defineEmits(["toolbar-action"]);

// 添加值转换为标签的方法
const getLabel = (value: number) => {
  const factor = inputType.find(item => item.value === value);
  return factor ? factor.label : "";
};
</script>
<template>
  <NodeToolbar :is-visible="data.toolbarVisible" :position="data.toolbarPosition as Position">
    <button v-for="action of actions" :key="action" type="button" @click="$emit('toolbar-action', action, props.id, handleType)">
      {{ action }}
    </button>
  </NodeToolbar>
  <div style="display: flex; align-items: center; justify-content: space-between; width: 100%">
    <div style="display: flex; align-items: center">
      <!-- 能耗图标（根据 inputType 显示：1=电、2=水、3=气、4=油、5=煤炭、6=乙炔） -->
      <img v-if="data.inputType === 1" style="width: 20px; margin-right: 6px" src="@/assets/images/electric.svg" />
      <img v-if="data.inputType === 2" style="width: 20px; margin-right: 6px" src="@/assets/images/water.svg" />
      <img v-if="data.inputType === 3" style="width: 20px; margin-right: 6px" src="@/assets/images/naturalGas.svg" />
      <img v-if="data.inputType === 4" style="width: 20px; margin-right: 6px" src="@/assets/images/oil.svg" />
      <!-- 原辅材料图标（inputType === 0） -->
      <img v-if="data.inputType === 0" style="width: 20px; margin-right: 6px" src="@/assets/images/consumable.svg" />
      <img v-if="data.inputType === 5" style="width: 20px; margin-right: 6px" src="@/assets/images/coal.svg" />
      <img v-if="data.inputType === 6" style="width: 20px; margin-right: 6px" src="@/assets/images/actylene.svg" />
      <!-- 显示标签 -->
      <span v-if="data.inputCategory === 3">{{ data.consumableName || data.label }}</span>
      <span v-else>{{ getLabel(data.inputType || data.label) }}</span>
    </div>

    <div style="display: flex; align-items: center"></div>
  </div>

  <Handle
    type="source"
    :position="Position.Bottom"
    id="bottom"
    style="width: 40px; height: 7px; background-color: rgb(0 120 212); border-radius: 4px"
  />
</template>

<style>
.vue-flow__node-output {
  width: 150px;
  padding: 8px;
  color: #0078d4;
  background: #dff5fd;
  border: 1px solid #0078d4;
  border-radius: 8px;
  box-shadow: 0 0 10px rgb(0 0 0 / 20%);
}
.vue-flow__node-output.selected {
  box-shadow: 0 0 0 0.1px #0078d4;
}
</style>
