<script setup lang="ts">
import { Position, Handle } from "@vue-flow/core"; // 导入 Position 类型
import { NodeToolbar } from "@vue-flow/node-toolbar";
import { IOUnitType } from "@/utils/serviceDict";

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

// 发射事件
defineEmits(["toolbar-action"]);
const actions = ["删除"];
const handleType = "input";

// 添加单位值转换为标签的方法
const getUnitLabel = (value: number) => {
  const unit = IOUnitType.find(item => item.value === value);
  return unit ? unit.label : "";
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
      <img v-if="data.label === '天然气'" style="width: 20px; margin-right: 6px" src="@/assets/images/naturalGas.svg" />
      <img v-if="data.label === '柴油'" style="width: 20px; margin-right: 6px" src="@/assets/images/oil.svg" />
      <img v-if="data.label === '水能'" style="width: 20px; margin-right: 6px" src="@/assets/images/water.svg" />
      <img v-if="data.label === '电能'" style="width: 20px; margin-right: 6px" src="@/assets/images/electric.svg" />
      {{ data.label }}
    </div>

    <div style="display: flex; align-items: center">
      <span>{{ data.consumption }}</span>
      <span style="margin-left: 4px">{{ getUnitLabel(data.unit) }}</span>
    </div>
  </div>

  <Handle
    type="source"
    :position="Position.Right"
    id="right"
    style="width: 7px; height: 23px; background-color: rgb(0 120 212); border-radius: 4px"
  />
</template>
