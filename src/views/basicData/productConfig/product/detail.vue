<template>
  <div class="card content-box">
    <span class="text"> 我是工艺流程页 🍓🍇🍈🍉</span>
    <span class="text">params:{{ productName }}</span>
    <span class="text">工艺流程名称: {{ processNames.join(", ") }}</span>
  </div>
</template>

<script setup lang="ts" name="useTreeFilter">
import { processList, productList } from "@/assets/mock/mockData";
import { computed } from "vue";
import { useRoute } from "vue-router";
// 获取当前路由参数
const route = useRoute();
const productId = route.params.id as string;

// 获取对应产品信息
const product = computed(() => productList.value.find(item => item.id === productId));

// 获取产品名称
const productName = computed(() => product.value?.productName || "未知产品");

// 获取工艺名称列表
const processNames = computed(() => {
  if (!product.value || !product.value.processIds) {
    return []; // 如果产品不存在或没有工艺流程 ID，返回空数组
  }

  return product.value.processIds
    .map(processId => {
      // 根据工艺 ID 查找对应的工艺
      const process = processList.value.find(item => item.processId === `GX00${processId}`); // 假设工艺 ID 格式是 "GX00X"
      return process?.processName || "未知工艺";
    })
    .filter((name): name is string => !!name); // 过滤掉 undefined 和空值
});
</script>
