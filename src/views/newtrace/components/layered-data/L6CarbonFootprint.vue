<template>
  <div class="layer-content">
    <h4>碳足迹核算结果</h4>
    <div class="carbon-summary">
      <div class="summary-item">
        <span class="label">总碳足迹:</span>
        <span class="value">{{ formatNumber(data.total_carbon_footprint) }} kg CO₂e</span>
      </div>
      <div class="summary-item">
        <span class="label">核算标准:</span>
        <span class="value">{{ data.standard }}</span>
      </div>
      <div class="summary-item">
        <span class="label">有效期:</span>
        <span class="value">{{ data.validity }}</span>
      </div>
    </div>
    <h5>各零部件碳足迹贡献</h5>
    <el-table :data="data.breakdown" border style="width: 100%">
      <el-table-column prop="part_id" label="零部件ID" width="100"></el-table-column>
      <el-table-column prop="part_name" label="零部件名称" width="150"></el-table-column>
      <el-table-column prop="contribution" label="碳足迹贡献"></el-table-column>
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
  formatNumber: {
    type: Function,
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
  
  h5 {
    margin: 20px 0 15px 0;
    color: #606266;
  }
}

.carbon-summary {
  margin-bottom: 20px;
  
  .summary-item {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid #ebeef5;
    
    .label {
      color: #606266;
    }
    
    .value {
      color: #303133;
      font-weight: 500;
    }
  }
}
</style>