<template>
  <div class="layer-content">
    <h4>清单分析数据</h4>
    <el-table :data="data.inventory_data" border style="width: 100%">
      <el-table-column prop="factory" label="工厂" width="120"></el-table-column>
      <el-table-column prop="part_id" label="结构件ID" width="100"></el-table-column>
      <el-table-column prop="data_source" label="数据来源" width="150"></el-table-column>
      <el-table-column label="能耗数据" v-if="showDetail">
        <template #default="{row}">
          <div v-for="(value, key) in row.energy_consumption" :key="key">
            {{ key }}: {{ value }}
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="emission_factor" label="排放因子" v-if="showDetail"></el-table-column>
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