<template>
  <div class="layer-content">
    <h4>碳排放活动明细</h4>
    <el-table :data="data.emission_activities" border style="width: 100%">
      <el-table-column prop="factory" label="工厂" width="120"></el-table-column>
      <el-table-column prop="part_id" label="结构件ID" width="100"></el-table-column>
      <el-table-column prop="process" label="工艺" width="150"></el-table-column>
      <el-table-column label="能源输入" v-if="showDetail">
        <template #default="{row}">
          <div v-for="(value, key) in row.energy_input" :key="key">
            {{ key }}: {{ value }}
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="emission_output" label="碳排放输出"></el-table-column>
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