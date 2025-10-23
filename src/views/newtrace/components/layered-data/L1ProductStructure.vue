<template>
  <div class="layer-content">
    <h4>产品物料清单 (BOM)</h4>
    <el-table :data="data.structure_parts" border style="width: 100%">
      <el-table-column prop="part_name" label="结构件名称" width="150"></el-table-column>
      <el-table-column prop="material" label="材料" width="120"></el-table-column>
      <el-table-column prop="quantity" label="数量" width="80"></el-table-column>
      <el-table-column prop="description" label="描述" v-if="showDetail"></el-table-column>
      <el-table-column prop="producer" label="生产方" v-if="showDetail" width="120"></el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { defineProps } from 'vue'

const props = defineProps({
  data: {
    type: Object,
    required: true
  },
  showDetail: {
    type: Boolean,
    required: true
  }
})
</script>

<style scoped lang="scss">
.layer-content {
  h4 {
    margin-bottom: 15px;
    color: #303133;
  }
}
</style>