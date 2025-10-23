<template>
  <div class="result-card">
    <div class="card-header">
      <h3><i class="el-icon-tickets"></i> 六层数据追溯体系</h3>
    </div>
    <div class="card-body">
      <el-tabs v-model="activeLayer" type="card">
        <!-- L1 产品结构层 -->
        <el-tab-pane label="L1 产品结构层" name="L1" v-if="showLayer('L1')">
          <div class="layer-content">
            <h4>产品物料清单 (BOM)</h4>
            <el-table :data="layerData.L1.structure_parts" border style="width: 100%">
              <el-table-column prop="part_name" label="结构件名称" width="150"></el-table-column>
              <el-table-column prop="material" label="材料" width="120"></el-table-column>
              <el-table-column prop="quantity" label="数量" width="80"></el-table-column>
              <el-table-column prop="description" label="描述" v-if="showDetail('L1')"></el-table-column>
              <el-table-column prop="producer" label="生产方" v-if="showDetail('L1')" width="120"></el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- L2 供应链信息层 -->
        <el-tab-pane label="L2 供应链信息层" name="L2" v-if="showLayer('L2')">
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
              <el-table-column prop="delivery_time" label="交付时间" width="120" v-if="showDetail('L2')"></el-table-column>
              <el-table-column prop="quality_cert" label="质量认证" v-if="showDetail('L2')"></el-table-column>
              <el-table-column label="操作" width="100" v-if="showDetail('L2')">
                <template #default="{row}">
                  <el-button v-if="row.level === '产品层'" type="primary" size="small" @click="drillDown(row.item_id)">查看零部件</el-button>
                  <el-button v-else-if="row.level === '零部件层'" type="success" size="small" @click="drillDown(row.item_id)">查看原材料</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- L3 组织生产层 -->
        <el-tab-pane label="L3 组织生产层" name="L3" v-if="showLayer('L3')">
          <div class="layer-content">
            <h4>组织生产信息</h4>
            <div class="production-info">
              <div class="production-item" v-for="(production, index) in layerData.L3.production_info" :key="index">
                <div class="production-header">
                  <div class="factory-info">
                    <span class="factory-name">{{ production.factory }}</span>
                    <span class="data-source">数据来源: {{ production.data_source }}</span>
                  </div>
                  <div class="order-info">
                    <span class="order-id">订单号: {{ production.order_id }}</span>
                    <span class="production-line">产线: {{ production.line_name }} ({{ production.production_line }})</span>
                  </div>
                </div>
                
                <div class="batch-info" v-if="showDetail('L3')">
                  <div class="batch-details">
                    <span class="batch-no">批次号: {{ production.batch_info.batch_no }}</span>
                    <span class="planned-quantity">计划数量: {{ production.batch_info.planned_quantity }}</span>
                    <span class="actual-quantity">实际数量: {{ production.batch_info.actual_quantity }}</span>
                    <span class="production-period">生产周期: {{ production.batch_info.start_date }} 至 {{ production.batch_info.end_date }}</span>
                    <span class="status" :class="getStatusClass(production.batch_info.status)">状态: {{ production.batch_info.status }}</span>
                  </div>
                </div>
                
                <div class="process-details" v-if="showDetail('L3')">
                  <h5>工序详情</h5>
                  <el-table :data="production.processes" border style="width: 100%">
                    <el-table-column prop="process_id" label="工序编号" width="100"></el-table-column>
                    <el-table-column prop="process_name" label="工序名称" width="120"></el-table-column>
                    <el-table-column prop="duration" label="工时" width="80"></el-table-column>
                    <el-table-column prop="operator" label="操作员" width="100"></el-table-column>
                    <el-table-column label="设备清单">
                      <template #default="{row}">
                        <div class="equipment-list">
                          <el-tag v-for="(equip, i) in row.equipment" :key="i" size="small" type="info">{{ equip }}</el-tag>
                        </div>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
                
                <div class="order-details" v-if="showDetail('L3')">
                  <div class="order-summary">
                    <span class="order-detail">订单详情: {{ production.order_detail }}</span>
                    <span class="production-plan">生产计划: {{ production.production_plan }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- L4 碳排放活动层 -->
        <el-tab-pane label="L4 碳排放活动层" name="L4" v-if="showLayer('L4')">
          <div class="layer-content">
            <h4>碳排放活动明细</h4>
            <el-table :data="layerData.L4.emission_activities" border style="width: 100%">
              <el-table-column prop="factory" label="工厂" width="120"></el-table-column>
              <el-table-column prop="part_id" label="结构件ID" width="100"></el-table-column>
              <el-table-column prop="process" label="工艺" width="150"></el-table-column>
              <el-table-column label="能源输入" v-if="showDetail('L4')">
                <template #default="{row}">
                  <div v-for="(value, key) in row.energy_input" :key="key">
                    {{ key }}: {{ value }}
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="emission_output" label="碳排放输出"></el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- L5 清单分析层 -->
        <el-tab-pane label="L5 清单分析层" name="L5" v-if="showLayer('L5')">
          <div class="layer-content">
            <h4>清单分析数据</h4>
            <el-table :data="layerData.L5.inventory_data" border style="width: 100%">
              <el-table-column prop="factory" label="工厂" width="120"></el-table-column>
              <el-table-column prop="part_id" label="结构件ID" width="100"></el-table-column>
              <el-table-column prop="data_source" label="数据来源" width="150"></el-table-column>
              <el-table-column label="能耗数据" v-if="showDetail('L5')">
                <template #default="{row}">
                  <div v-for="(value, key) in row.energy_consumption" :key="key">
                    {{ key }}: {{ value }}
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="emission_factor" label="排放因子" v-if="showDetail('L5')"></el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- L6 碳足迹层 -->
        <el-tab-pane label="L6 碳足迹层" name="L6" v-if="showLayer('L6')">
          <div class="layer-content">
            <h4>碳足迹核算结果</h4>
            <div class="carbon-summary">
              <div class="summary-item">
                <span class="label">总碳足迹:</span>
                <span class="value">{{ formatNumber(layerData.L6.total_carbon_footprint) }} kg CO₂e</span>
              </div>
              <div class="summary-item">
                <span class="label">核算标准:</span>
                <span class="value">{{ layerData.L6.standard }}</span>
              </div>
              <div class="summary-item">
                <span class="label">有效期:</span>
                <span class="value">{{ layerData.L6.validity }}</span>
              </div>
            </div>
            <h5>各零部件碳足迹贡献</h5>
            <el-table :data="layerData.L6.breakdown" border style="width: 100%">
              <el-table-column prop="part_id" label="零部件ID" width="100"></el-table-column>
              <el-table-column prop="part_name" label="零部件名称" width="150"></el-table-column>
              <el-table-column prop="contribution" label="碳足迹贡献"></el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// Props定义
const props = defineProps({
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

// 响应式数据
const activeLayer = ref('L1')
const supplyChainLevel = ref('all')
const filteredSupplyChain = ref([])

// 分层供应链相关函数
const filterSupplyChain = () => {
  const allData = props.layerData.L2.supply_chain
  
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
  const allData = props.layerData.L2.supply_chain
  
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

const getStatusClass = (status) => {
  const statusClasses = {
    '已完成': 'status-completed',
    '进行中': 'status-in-progress',
    '待开始': 'status-pending',
    '已暂停': 'status-paused',
    '已取消': 'status-cancelled'
  }
  return statusClasses[status] || 'status-default'
}

// 初始化时过滤供应链数据
filterSupplyChain()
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

// L3组织生产层样式
.production-info {
  .production-item {
    margin-bottom: 30px;
    border: 1px solid #ebeef5;
    border-radius: 8px;
    overflow: hidden;
    
    .production-header {
      padding: 15px 20px;
      background: linear-gradient(135deg, #f5f7fa, #e4e7ed);
      border-bottom: 1px solid #ebeef5;
      
      .factory-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
        
        .factory-name {
          font-size: 18px;
          font-weight: bold;
          color: #303133;
        }
        
        .data-source {
          font-size: 12px;
          color: #909399;
          background: #fff;
          padding: 4px 8px;
          border-radius: 4px;
        }
      }
      
      .order-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
        .order-id {
          font-weight: 500;
          color: #409EFF;
        }
        
        .production-line {
          color: #67C23A;
          font-size: 14px;
        }
      }
    }
    
    .batch-info {
      padding: 15px 20px;
      background-color: #f8f9fa;
      border-bottom: 1px solid #ebeef5;
      
      .batch-details {
        display: flex;
        flex-wrap: wrap;
        gap: 15px;
        
        span {
          padding: 6px 12px;
          background: #fff;
          border-radius: 4px;
          font-size: 13px;
          border: 1px solid #e4e7ed;
          
          &.batch-no {
            color: #409EFF;
            border-color: #409EFF;
          }
          
          &.planned-quantity {
            color: #E6A23C;
            border-color: #E6A23C;
          }
          
          &.actual-quantity {
            color: #67C23A;
            border-color: #67C23A;
          }
          
          &.production-period {
            color: #909399;
            border-color: #909399;
          }
          
          &.status {
            &.status-completed {
              background: #67C23A;
              color: white;
              border: none;
            }
            
            &.status-in-progress {
              background: #409EFF;
              color: white;
              border: none;
            }
            
            &.status-pending {
              background: #E6A23C;
              color: white;
              border: none;
            }
            
            &.status-paused {
              background: #909399;
              color: white;
              border: none;
            }
            
            &.status-cancelled {
              background: #F56C6C;
              color: white;
              border: none;
            }
            
            &.status-default {
              background: #DCDFE6;
              color: #606266;
            }
          }
        }
      }
    }
    
    .process-details {
      padding: 20px;
      
      h5 {
        margin-bottom: 15px;
        color: #303133;
        font-size: 16px;
      }
      
      .equipment-list {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        
        .el-tag {
          margin: 2px;
        }
      }
    }
    
    .order-details {
      padding: 15px 20px;
      background-color: #fafafa;
      border-top: 1px solid #ebeef5;
      
      .order-summary {
        display: flex;
        flex-direction: column;
        gap: 8px;
        
        span {
          font-size: 13px;
          color: #606266;
          
          &.order-detail {
            font-weight: 500;
            color: #303133;
          }
          
          &.production-plan {
            color: #409EFF;
          }
        }
      }
    }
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

// 层级标签样式
.level-tag {
  &.product-level {
    background-color: #409EFF;
    color: white;
  }
  
  &.component-level {
    background-color: #67C23A;
    color: white;
  }
  
  &.raw-level {
    background-color: #E6A23C;
    color: white;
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

// 响应式调整
@media (max-width: 768px) {
  .batch-details {
    flex-direction: column !important;
    gap: 10px !important;
  }
  
  .factory-info,
  .order-info {
    flex-direction: column;
    align-items: flex-start !important;
    gap: 8px;
  }
}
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