<template>
  <div class="result-card">
    <div class="card-header">
      <h3><i class="el-icon-data-line"></i> 碳足迹总览</h3>
    </div>
    <div class="card-body">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="metric-card primary">
            <div class="metric-title">总碳排放量</div>
            <div class="metric-value">{{ formatNumber(carbonData.total) }}</div>
            <div class="metric-unit">kg CO₂e</div>
          </div>
        </el-col>
        <el-col :span="6" v-if="showLayer('L1')">
          <div class="metric-card success">
            <div class="metric-title">结构件数量</div>
            <div class="metric-value">{{ carbonData.structureCount }}</div>
            <div class="metric-unit">类</div>
          </div>
        </el-col>
        <el-col :span="6" v-if="showLayer('L2')">
          <div class="metric-card warning">
            <div class="metric-title">供应商数量</div>
            <div class="metric-value">{{ carbonData.supplierCount }}</div>
            <div class="metric-unit">家</div>
          </div>
        </el-col>
        <el-col :span="6" v-if="showLayer('L6')">
          <div class="metric-card info">
            <div class="metric-title">核算标准</div>
            <div class="metric-value">ISO 14067</div>
            <div class="metric-unit">2018</div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue'

const props = defineProps({
  carbonData: {
    type: Object,
    required: true
  },
  showLayer: {
    type: Function,
    required: true
  },
  formatNumber: {
    type: Function,
    required: true
  }
})
</script>

<style scoped lang="scss">
.result-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  overflow: hidden;
}

.card-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background-color: #fafafa;
  display: flex;
  align-items: center;

  h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 500;
    color: #333;
    display: flex;
    align-items: center;

    i {
      margin-right: 8px;
    }
  }
}

.card-body {
  padding: 20px;
}

.metric-card {
  padding: 20px;
  border-radius: 8px;
  color: #fff;
  text-align: center;
  transition: transform 0.3s ease;

  &:hover {
    transform: translateY(-2px);
  }

  &.primary {
    background: linear-gradient(135deg, #7a89d6 0%, #8e76b8 100%);
  }

  &.success {
    background: linear-gradient(135deg, #46bea1 0%, #a4c975 100%);
  }

  &.warning {
    background: linear-gradient(135deg, #e0ade7 0%, #ed899a 100%);
  }

  &.info {
    background: linear-gradient(135deg, #78b5f5 0%, #76d8f3 100%);
  }
}

.metric-title {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 8px;
}

.metric-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 4px;
}

.metric-unit {
  font-size: 12px;
  opacity: 0.8;
}
</style>