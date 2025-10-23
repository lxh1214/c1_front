<template>
  <div class="layer-content">
    <h4>分层供应链信息</h4>
    <div class="supply-chain-filter">
      <el-radio-group v-model="supplyChainLevel" @change="filterSupplyChain">
        <el-radio-button label="all">全部层级</el-radio-button>
        <el-radio-button label="product">产品层</el-radio-button>
        <el-radio-button label="component">零部件层</el-radio-button>
        <el-radio-button label="raw">原材料层</el-radio-button>
      </el-radio-group>
    </div>
    <el-table :data="filteredSupplyChain" border style="width: 100%">
      <el-table-column prop="level" label="层级" width="100">
        <template #default="{row}">
          <el-tag :type="getLevelTagType(row.level)">{{ getLevelName(row.level) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="item_name" label="项目名称" width="150"></el-table-column>
      <el-table-column prop="supplier" label="供应商" width="120"></el-table-column>
      <el-table-column prop="order_id" label="订单号" width="120"></el-table-column>
      <el-table-column prop="quantity" label="供应数量" width="100"></el-table-column>
      <el-table-column prop="delivery_time" label="交付时间" width="120" v-if="showDetail"></el-table-column>
      <el-table-column prop="quality_cert" label="质量认证" v-if="showDetail"></el-table-column>
      <el-table-column label="操作" width="100" v-if="showDetail">
        <template #default="{row}">
          <el-button v-if="row.level === '产品层'" type="primary" size="small" @click="drillDown(row.item_id)">查看零部件</el-button>
          <el-button v-else-if="row.level === '零部件层'" type="success" size="small" @click="drillDown(row.item_id)">查看原材料</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref, defineProps, onMounted } from 'vue'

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

const supplyChainLevel = ref('all')
const filteredSupplyChain = ref([])

// 分层供应链相关函数
const filterSupplyChain = () => {
  const allData = props.data.supply_chain
  
  switch (supplyChainLevel.value) {
    case 'product':
      filteredSupplyChain.value = allData.filter(item => item.level === '产品层')
      break
    case 'component':
      filteredSupplyChain.value = allData.filter(item => item.level === '零部件层')
      break
    case 'raw':
      filteredSupplyChain.value = allData.filter(item => item.level === '原材料层')
      break
    default:
      filteredSupplyChain.value = allData
  }
}

const getLevelTagType = (level) => {
  const types = {
    '产品层': 'primary',
    '零部件层': 'success',
    '原材料层': 'warning'
  }
  return types[level] || 'info'
}

const getLevelName = (level) => {
  const names = {
    '产品层': '产品',
    '零部件层': '零部件',
    '原材料层': '原材料'
  }
  return names[level] || level
}

const drillDown = (itemId) => {
  // 根据itemId过滤显示相关层级的供应链信息
  const allData = props.data.supply_chain
  
  if (itemId === 'PROD001') {
    // 查看产品下的零部件
    filteredSupplyChain.value = allData.filter(item => 
      item.level === '零部件层' && item.parentId === 'PROD001'
    )
    supplyChainLevel.value = 'component'
  } else if (itemId.startsWith('COMP')) {
    // 查看零部件下的原材料
    filteredSupplyChain.value = allData.filter(item => 
      item.level === '原材料层' && item.parentId === itemId
    )
    supplyChainLevel.value = 'raw'
  }
}

// 初始化时过滤供应链数据
onMounted(() => {
  filterSupplyChain()
})
</script>

<style scoped lang="scss">
.layer-content {
  h4 {
    margin-bottom: 15px;
    color: #303133;
  }
}

// 供应链过滤样式
.supply-chain-filter {
  margin-bottom: 20px;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 4px;
  
  .el-radio-group {
    width: 100%;
    
    .el-radio-button {
      flex: 1;
      
      .el-radio-button__inner {
        width: 100%;
        text-align: center;
      }
    }
  }
}
</style>