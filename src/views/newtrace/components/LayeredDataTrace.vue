<template>
  <div class="result-card">
    <div class="card-header">
      <h3><i class="el-icon-tickets"></i> 六层数据追溯体系</h3>
    </div>
    <div class="card-body">
      <el-tabs v-model="activeLayer" type="card">
        <!-- L1 产品结构层 -->
        <el-tab-pane label="L1 产品结构层" name="L1" v-if="showLayer('L1')">
          <L1ProductStructure :data="layerData.L1" :show-detail="showDetail('L1')" />
        </el-tab-pane>

        <!-- L2 供应链信息层 -->
        <el-tab-pane label="L2 供应链信息层" name="L2" v-if="showLayer('L2')">
          <L2SupplyChain :data="layerData.L2" :show-detail="showDetail('L2')" />
        </el-tab-pane>

        <!-- L3 组织生产层 -->
        <el-tab-pane label="L3 组织生产层" name="L3" v-if="showLayer('L3')">
          <L3Production :data="layerData.L3" :show-detail="showDetail('L3')" />
        </el-tab-pane>

        <!-- L4 碳排放活动层 -->
        <el-tab-pane label="L4 碳排放活动层" name="L4" v-if="showLayer('L4')">
          <L4EmissionActivities :data="layerData.L4" :show-detail="showDetail('L4')" />
        </el-tab-pane>

        <!-- L5 清单分析层 -->
        <el-tab-pane label="L5 清单分析层" name="L5" v-if="showLayer('L5')">
          <L5InventoryAnalysis :data="layerData.L5" :show-detail="showDetail('L5')" />
        </el-tab-pane>

        <!-- L6 碳足迹层 -->
        <el-tab-pane label="L6 碳足迹层" name="L6" v-if="showLayer('L6')">
          <L6CarbonFootprint :data="layerData.L6" :format-number="formatNumber" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import L1ProductStructure from './layered-data/L1ProductStructure.vue'
import L2SupplyChain from './layered-data/L2SupplyChain.vue'
import L3Production from './layered-data/L3Production.vue'
import L4EmissionActivities from './layered-data/L4EmissionActivities.vue'
import L5InventoryAnalysis from './layered-data/L5InventoryAnalysis.vue'
import L6CarbonFootprint from './layered-data/L6CarbonFootprint.vue'

// Props定义
defineProps({
  layerData: {
    type: Object,
    required: true
  },
  showLayer: {
    type: Function,
    required: true
  },
  showDetail: {
    type: Function,
    required: true
  },
  formatNumber: {
    type: Function,
    required: true
  }
})

// 响应式数据 - 只保留必要的activeLayer用于标签页控制
const activeLayer = ref('L1')
</script>

<style scoped lang="scss">
/* 主组件样式简化，具体样式已移至各子组件中 */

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
</style>