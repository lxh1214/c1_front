<template>
  <!-- 供应链视角图 -->
  <div v-if="showLayer('L1') && showLayer('L2')" class="result-card">
    <div class="card-header">
      <h3><i class="el-icon-connection"></i> 供应链视角</h3>
    </div>
    <div class="card-body">
      <div class="supply-chain">
        <div class="chain-item" v-for="(item, index) in supplyChain" :key="index">
          <div class="chain-node" :class="getNodeClass(item.type)" @click="handleNodeClick(item)">
            <div class="node-icon">
              <i :class="getNodeIcon(item.type)"></i>
            </div>
            <div class="node-content">
              <div class="node-title">{{ item.name }}</div>
              <div class="node-desc" v-if="item.desc">{{ item.desc }}</div>
            </div>
          </div>
          <div v-if="index < supplyChain.length - 1" class="chain-arrow">
            <i class="el-icon-arrow-right"></i>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

// Props
const props = defineProps({
  layerData: {
    type: Object,
    default: () => ({})
  },
  showResults: {
    type: Boolean,
    default: false
  },
  showLayer: {
    type: Function,
    required: true
  }
})

// 响应式数据 - 与原始数据保持一致
const supplyChain = ref([
  { type: 'material', name: '原材料供应商', desc: '钢材、铜材、塑料等' },
  { type: 'part', name: '零部件生产商', desc: '4家专业工厂' },
  { type: 'assembly', name: '总厂组装', desc: '最终产品生产' }
])

// 供应商对话框显示状态
const emit = defineEmits(['showSupplierDialog'])

// 节点样式处理
const getNodeClass = (type) => {
  const classes = {
    material: 'material-node',
    part: 'part-node',
    assembly: 'assembly-node',
    distribution: 'distribution-node'
  }
  return classes[type] || ''
}

// 节点图标处理
const getNodeIcon = (type) => {
  const icons = {
    material: 'el-icon-box',
    part: 'el-icon-cpu',
    assembly: 'el-icon-s-operation',
    distribution: 'el-icon-truck'
  }
  return icons[type] || 'el-icon-question'
}

// 处理节点点击
const handleNodeClick = (item) => {
  if (item.type === 'part') {
    emit('showSupplierDialog')
  }
}

// 监听查询结果显示变化，更新供应链数据
watch(() => props.showResults, (newVal) => {
  if (newVal && props.layerData?.L2?.supply_chain) {
    // 可以在这里根据实际数据更新supplyChain
    // supplyChain.value = transformData(props.layerData.L2.supply_chain)
  }
})
</script>

<style scoped lang="scss">
// 卡片基础样式 - 与系统保持一致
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

// 供应链特定样式
.supply-chain {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  padding: 20px 0;
  gap: 10px;
}

.chain-item {
  display: flex;
  align-items: center;
}

.chain-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 15px 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 120px;
}

.chain-node:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.node-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.node-content {
  text-align: center;
}

.node-title {
  font-weight: 500;
  margin-bottom: 4px;
  color: #333;
}

.node-desc {
  font-size: 12px;
  color: #606266;
}

.chain-arrow {
  margin: 0 10px;
  font-size: 16px;
  color: #c0c4cc;
}

/* 节点类型样式 */
.material-node {
  background-color: #e6f7ff;
  border: 1px solid #91d5ff;
}

.material-node .node-icon {
  color: #1890ff;
}

.part-node {
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
}

.part-node .node-icon {
  color: #52c41a;
}

.assembly-node {
  background-color: #fffbe6;
  border: 1px solid #ffe58f;
}

.assembly-node .node-icon {
  color: #faad14;
}

.distribution-node {
  background-color: #fff0f6;
  border: 1px solid #ffadd2;
}

.distribution-node .node-icon {
  color: #eb2f96;
}
</style>