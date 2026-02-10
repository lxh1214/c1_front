<script setup>
import { BaseEdge, EdgeLabelRenderer, useVueFlow, getBezierPath } from "@vue-flow/core";
import { computed, ref } from "vue";

const props = defineProps({
  id: {
    type: String,
    required: true
  },
  sourceX: {
    type: Number,
    required: true
  },
  sourceY: {
    type: Number,
    required: true
  },
  targetX: {
    type: Number,
    required: true
  },
  targetY: {
    type: Number,
    required: true
  },
  sourcePosition: {
    type: String,
    required: true
  },
  targetPosition: {
    type: String,
    required: true
  },
  markerEnd: {
    type: String,
    required: false
  },
  style: {
    type: Object,
    required: false
  }
});

const { removeEdges } = useVueFlow();

const showButton = ref(false);
let hoverTimer = null;

const onMouseEnter = () => {
  if (hoverTimer) clearTimeout(hoverTimer);
  showButton.value = true;
};

const onMouseLeave = () => {
  hoverTimer = setTimeout(() => {
    showButton.value = false;
  }, 150);
};

// const path = computed(() => {
//   const { sourceX, sourceY, targetX, targetY } = props;
//   const midX = (sourceX + targetX) / 2;
//   const midY = (sourceY + targetY) / 2;
//   const d = `M ${sourceX} ${sourceY} L ${targetX} ${targetY}`;
//   return [d, midX, midY];
// });
const path = computed(() => getBezierPath(props));
</script>

<script>
export default {
  inheritAttrs: false
};
</script>

<template>
  <!-- You can use the `BaseEdge` component to create your own custom edge more easily -->
  <BaseEdge :id="id" :style="style" :path="path[0]" :marker-end="markerEnd" />

  <!-- 增加一个隐形的宽路径，用于更容易触发 hover -->
  <path
    :d="path[0]"
    fill="none"
    stroke-opacity="0"
    stroke-width="20"
    style="cursor: pointer"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  />

  <!-- Use the `EdgeLabelRenderer` to escape the SVG world of edges and render your own custom label in a `<div>` ctx -->
  <EdgeLabelRenderer>
    <div
      :style="{
        pointerEvents: 'all',
        position: 'absolute',
        transform: `translate(-50%, -50%) translate(${path[1]}px,${path[2]}px)`,
        opacity: showButton ? 1 : 0,
        transition: 'opacity 0.2s'
      }"
      class="nodrag nopan"
      @mouseenter="onMouseEnter"
      @mouseleave="onMouseLeave"
    >
      <button class="edgebutton" @click="removeEdges(id)">×</button>
    </div>
  </EdgeLabelRenderer>
</template>
<style scoped>
.edgebutton {
  font-size: large;
  color: green;
  cursor: pointer;
  background: transparent;
  border-radius: 999px;
}
.edgebutton:hover {
  box-shadow: 0 0 0 2px #10b98180, 0 0 0 4px #10b981;
  transition: all ease 0.5s;
  transform: scale(1.1);
}
</style>
