<script setup lang="ts">
import { computed } from "vue";
import type { EdgeProps } from "@vue-flow/core";
import { BaseEdge } from "@vue-flow/core";

const props = defineProps<EdgeProps>();

const OFFSET = 60; // 节点半宽 + padding，确保绕开节点

const path = computed(() => {
  const { sourceX, sourceY, targetX, targetY } = props;

  // 从 edge.data 读取方向，不依赖 handle 字符串（因为节点可能没有对应的 handle id）
  const side = (props.data as any)?.side ?? 1;
  const dx = side * OFFSET;

  const p1x = sourceX + dx;
  const p1y = sourceY;
  const p2x = p1x;
  const p2y = targetY;

  return `M ${sourceX} ${sourceY}
          L ${p1x} ${p1y}
          L ${p2x} ${p2y}
          L ${targetX} ${targetY}`;
});
</script>

<template>
  <BaseEdge :path="path" v-bind="props" />
</template>
