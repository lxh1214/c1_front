<template>
  <div class="layer-content">
    <h4>组织生产信息</h4>
    <div class="production-info">
      <div class="production-item" v-for="(production, index) in data.production_info" :key="index">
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
        
        <div class="batch-info" v-if="showDetail">
          <div class="batch-details">
            <span class="batch-no">批次号: {{ production.batch_info.batch_no }}</span>
            <span class="planned-quantity">计划数量: {{ production.batch_info.planned_quantity }}</span>
            <span class="actual-quantity">实际数量: {{ production.batch_info.actual_quantity }}</span>
            <span class="production-period">生产周期: {{ production.batch_info.start_date }} 至 {{ production.batch_info.end_date }}</span>
            <span class="status" :class="getStatusClass(production.batch_info.status)">状态: {{ production.batch_info.status }}</span>
          </div>
        </div>
        
        <div class="process-details" v-if="showDetail">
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
        
        <div class="order-details" v-if="showDetail">
          <div class="order-summary">
            <span class="order-detail">订单详情: {{ production.order_detail }}</span>
            <span class="production-plan">生产计划: {{ production.production_plan }}</span>
          </div>
        </div>
      </div>
    </div>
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
</style>