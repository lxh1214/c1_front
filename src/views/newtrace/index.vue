<template>
  <div class="trace-container">
    <div class="header">
      <h2 class="title">产品碳足迹追溯</h2>
      <p class="subtitle">基于ABAC权限模型的六层数据追溯体系 - 通过本系统核算后的碳足迹数据，可在此进行全链条追溯验证</p>
    </div>

    <!-- 查询区域 - 引入拆分的表单组件 -->
    <TraceSearchForm 
      @search="handleSearch"
      @reset="resetQuery"
    />

    <!-- 结果展示 -->
    <div v-if="showResults" class="result-area">
      <!-- 权限提示 -->
      <div class="permission-tip">
        <el-alert :title="getPermissionTitle()" :type="getPermissionType()" show-icon :closable="false">
          {{ getPermissionMessage() }}
        </el-alert>
      </div>

      <!-- 碳足迹总览 -->
      <CarbonOverview 
        :carbon-data="carbonData" 
        :show-layer="showLayer"
        :format-number="formatNumber"
      />

      <!-- 供应链视角图 -->
      <SupplyChainView 
        :layer-data="layerData"
        :show-results="showResults"
        :show-layer="showLayer"
        @show-supplier-dialog="supplierDialogVisible = true"
      />

      <!-- 产品结构与可视化分析 - 引入拆分的组件 -->
      <ProductStructureAnalysis 
        :carbon-data="carbonData"
        :bom-data="bomData"
        :show-layer="showLayer"
        :format-number="formatNumber"
        :show-results="showResults"
      />

      <!-- 六层数据追溯 -->
      <LayeredDataTrace
        :layer-data="layerData"
        :show-layer="showLayer"
        :show-detail="showDetail"
        :format-number="formatNumber"
      />
    </div>

    <!-- 供应商详情浮窗 -->
    <el-dialog
      v-model="supplierDialogVisible"
      title="供应商信息详情"
      width="900px"
      :close-on-click-modal="true"
      :close-on-press-escape="true"
    >
      <div class="supplier-table-container">
        <el-table 
          :data="getVisibleSuppliers()" 
          border 
          stripe
          style="width: 100%"
          :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: 'bold' }"
          :row-class-name="getSupplierRowClass"
        >
          <el-table-column prop="name" label="供应商名称" width="120" align="center">
            <template #default="{row}">
              <span class="supplier-name">{{ row.name }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="creditCode" label="统一社会信用代码" width="180" align="center">
            <template #default="{row}">
              <span class="credit-code">{{ row.creditCode }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="contact" label="联系人" width="100" align="center">
            <template #default="{row}">
              <span class="contact-person">{{ row.contact }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="email" label="邮箱" width="180" align="center">
            <template #default="{row}">
              <span class="email">{{ row.email }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="phone" label="电话" width="120" align="center">
            <template #default="{row}">
              <span class="phone">{{ row.phone }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="类型" width="100" align="center">
            <template #default="{row}">
              <el-tag :type="getSupplierTypeTag(row.type)" effect="light">
                {{ row.type === 'sub' ? '子公司' : '外部供应商' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="registerTime" label="注册时间" width="160" align="center">
            <template #default="{row}">
              <span class="register-time">{{ row.registerTime }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="supplierDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import TraceSearchForm from './components/TraceSearchForm.vue'
import CarbonOverview from './components/CarbonOverview.vue'
import SupplyChainView from './components/SupplyChainView.vue'
import ProductStructureAnalysis from './components/ProductStructureAnalysis.vue'
import LayeredDataTrace from './components/LayeredDataTrace.vue'

// 从数据文件导入数据
import { 
  carbonData as carbonDataSource, 
  bomData as bomDataSource, 
  layerData as layerDataSource, 
  supplierList as supplierListSource,
  rolePermissions,
  permissionMessages,
  fetchTraceData
} from './data/traceData'

// 查询参数
const query = ref({
  productName: '高压开关柜',
  productCode: 'P014',
  batchInfo: '',
  role: 'consumer',
  authId: ''
})

const showResults = ref(false)

// 响应式数据引用
const carbonData = ref(carbonDataSource)
const bomData = ref(bomDataSource)
const layerData = ref(layerDataSource)
const supplierList = ref(supplierListSource)

const showLayer = (layer) => {
  return rolePermissions[query.value.role]?.includes(layer) || false
}

const showDetail = (layer) => {
  const role = query.value.role
  // 审计机构可以看到所有细节，其他角色根据层级限制
  if (role === 'auditor') return true
  if (role === 'producer' && ['L3', 'L4', 'L5'].includes(layer)) return true
  if (role === 'supplier' && layer === 'L2') return true
  return false
}

// 权限提示信息已从数据文件导入

// 工具函数
const getPermissionTitle = () => {
  return permissionMessages[query.value.role]?.title || '权限提示'
}

const getPermissionType = () => {
  return permissionMessages[query.value.role]?.type || 'info'
}

const getPermissionMessage = () => {
  return permissionMessages[query.value.role]?.message || '当前权限状态'
}

const formatNumber = (num) => {
  return Number(num).toLocaleString()
}

// 获取供应商类型标签样式
const getSupplierTypeTag = (type) => {
  return type === 'sub' ? 'success' : 'warning'
}

// 获取供应商行样式
const getSupplierRowClass = ({ row }) => {
  return row.disabled ? 'disabled-row' : ''
}

// 查询处理 - 接收来自表单组件的查询参数
const handleSearch = async (searchParams) => {
  // 使用子组件传递的查询参数
  query.value = { ...searchParams }
  
  // 模拟API请求获取数据
  try {
    const data = await fetchTraceData()
    carbonData.value = data.carbonData
    bomData.value = data.bomData
    layerData.value = data.layerData
    supplierList.value = data.supplierList
  } catch (error) {
    console.error('获取数据失败:', error)
  }
  
  showResults.value = true
}

// 重置查询
const resetQuery = () => {
  showResults.value = false
}

// 浮窗显示状态
const supplierDialogVisible = ref(false)

// 处理节点点击

// 获取当前用户可见的供应商列表（根据权限过滤）
const getVisibleSuppliers = () => {
  const role = query.value.role
  const authId = query.value.authId
  
  if (role === 'supplier' && authId === 'jiegou') {
    // 供应商只能看到自己的结构厂信息，其他信息用*填充
    return supplierList.value.map(supplier => {
      if (supplier.name === '结构厂') {
        return { ...supplier, disabled: false }
      } else {
        return {
          ...supplier,
          disabled: true,
          name: '***',
          creditCode: '**********',
          contact: '***',
          email: '***@***.***',
          phone: '***********',
          type: '***',
          registerTime: '**********'
        }
      }
    })
  } else if ((role === 'producer' && authId === 'zongchang') || 
             (role === 'auditor' && authId === 'shenji')) {
    // 生产商和审计机构可以看到全部
    return supplierList.value.map(supplier => ({ ...supplier, disabled: false }))
  } else {
    // 其他情况（如消费者）返回空数组或默认处理
    return supplierList.value.map(supplier => ({ ...supplier, disabled: true }))
  }
}

// 移除重复的resetQuery函数，因为已经在上面定义了

// 组件挂载时的处理
onMounted(() => {
  // 初始化
  // 如果需要在组件挂载时就加载数据，可以在这里调用fetchTraceData
})
</script>

<style scoped lang="scss">
.trace-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.header {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  
  .title {
    font-size: 20px;
    color: #303133;
    margin-bottom: 10px;
  }
  
  .subtitle {
    font-size: 14px;
    color: #909399;
  }
}

.query-card {
  background-color: #fff;
  border-radius: 4px;
  margin-bottom: 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  
  .query-header {
    padding: 15px 20px;
    border-bottom: 1px solid #ebeef5;
    
    h3 {
      font-size: 16px;
      color: #303133;
      margin: 0;
      
      i {
        margin-right: 8px;
      }
    }
  }
  
  .query-body {
    padding: 20px;
  }
}

.result-area {
  .permission-tip {
    margin-bottom: 20px;
  }

  .result-card {
    background-color: #fff;
    border-radius: 4px;
    margin-bottom: 20px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
    
    .card-header {
      padding: 15px 20px;
      border-bottom: 1px solid #ebeef5;
      
      h3 {
        font-size: 16px;
        color: #303133;
        margin: 0;
        
        i {
          margin-right: 8px;
        }
      }
    }
    
    .card-body {
      padding: 20px;
    }
  }
}

// 供应链样式
.supply-chain {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 0;
  
  .chain-item {
    display: flex;
    align-items: center;
    
    .chain-node {
      display: flex;
      align-items: center;
      padding: 15px 20px;
      border-radius: 8px;
      background: #f5f7fa;
      min-width: 160px;
      
      &.material-node { border-left: 4px solid #67C23A; }
      &.part-node { border-left: 4px solid #409EFF; }
      &.assembly-node { border-left: 4px solid #E6A23C; }
      &.distribution-node { border-left: 4px solid #909399; }
      
      .node-icon {
        margin-right: 10px;
        font-size: 20px;
        color: #409EFF;
      }
      
      .node-content {
        .node-title {
          font-weight: bold;
          color: #303133;
        }
        
        .node-desc {
          font-size: 12px;
          color: #909399;
          margin-top: 4px;
        }
      }
    }
    
    .chain-arrow {
      margin: 0 20px;
      color: #C0C4CC;
      font-size: 16px;
    }
  }
}

// BOM结构样式
.bom-structure {
  text-align: center;
  
  .bom-level {
    margin-bottom: 30px;
    
    .bom-node {
      display: inline-block;
      padding: 15px 25px;
      border-radius: 8px;
      margin: 0 10px;
      background: #f5f7fa;
      border: 1px solid #ebeef5;
      
      &.main {
        background: linear-gradient(135deg, #409EFF, #66B1FF);
        color: white;
        font-weight: bold;
      }
      
      &.part {
        background: #fff;
        border-left: 4px solid #67C23A;
      }
      
      .bom-title {
        font-weight: bold;
        margin-bottom: 5px;
      }
      
      .bom-desc {
        font-size: 12px;
        color: #909399;
      }
      
      .bom-carbon {
        font-size: 12px;
        color: #E6A23C;
        margin-top: 5px;
      }
    }
  }
  
  .bom-children {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 15px;
  }
}

// 层级内容样式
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

.process-flow {
  .process-item {
    padding: 15px;
    margin-bottom: 15px;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    
    .process-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      
      .factory-name {
        font-weight: bold;
        color: #303133;
      }
      
      .process-line {
        color: #409EFF;
        font-size: 12px;
      }
    }
    
    .process-steps {
      margin-bottom: 10px;
      
      .el-tag {
        margin-right: 8px;
        margin-bottom: 5px;
      }
    }
    
    .process-equipment {
      .equipment-label {
        font-size: 12px;
        color: #909399;
        margin-right: 8px;
      }
      
      .el-tag {
        margin-right: 5px;
        margin-bottom: 5px;
      }
    }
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

.chart-container {
  height: 350px;
  background-color: #f5f7fa;
  border-radius: 4px;
  padding: 20px;
  
  .chart-title {
    text-align: center;
    margin-bottom: 15px;
    font-weight: bold;
    color: #303133;
  }
  
  .chart-content {
    height: 280px;
    border-radius: 4px;
  }
  
  .chart-placeholder {
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    background: #e4e7ed;
    border-radius: 4px;
    text-align: center;
    line-height: 1.5;
  }
}

// 供应商表格样式
.supplier-table-container {
  padding: 0;
  
  .el-table {
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    
    :deep(.el-table__header-wrapper) {
      th {
        background: linear-gradient(135deg, #409EFF, #66B1FF) !important;
        color: white !important;
        font-weight: 600;
        font-size: 14px;
      }
    }
    
    :deep(.el-table__body-wrapper) {
      .el-table__row {
        transition: all 0.3s ease;
        
        &:hover {
          background-color: #f0f7ff !important;
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
        }
        
        td {
          padding: 12px 8px;
          font-size: 13px;
          border-color: #e8f4ff;
        }
      }
    }
  }
  
  .supplier-name {
    font-weight: 600;
    color: #303133;
    font-size: 14px;
  }
  
  .credit-code {
    font-family: 'Courier New', monospace;
    color: #606266;
    font-size: 12px;
    background: #f8f9fa;
    padding: 2px 6px;
    border-radius: 3px;
  }
  
  .contact-person {
    font-weight: 500;
    color: #409EFF;
  }
  
  .email {
    color: #67C23A;
    font-size: 12px;
    word-break: break-all;
  }
  
  .phone {
    color: #E6A23C;
    font-weight: 500;
  }
  
  .register-time {
    color: #909399;
    font-size: 12px;
  }
  
  .el-tag {
    border: none;
    font-weight: 500;
    
    &.el-tag--success {
      background: linear-gradient(135deg, #67C23A, #85CE61);
      color: white;
    }
    
    &.el-tag--warning {
      background: linear-gradient(135deg, #E6A23C, #E6C23C);
      color: white;
    }
  }
  
  // 禁用行的样式
  :deep(.disabled-row) {
    background-color: #f5f7fa !important;
    
    td {
      color: #c0c4cc !important;
      
      .supplier-name,
      .credit-code,
      .contact-person,
      .email,
      .phone,
      .register-time {
        color: #c0c4cc !important;
      }
      
      .el-tag {
        opacity: 0.5;
        filter: grayscale(80%);
      }
    }
    
    &:hover {
      background-color: #f5f7fa !important;
      transform: none !important;
      box-shadow: none !important;
    }
  }
}

// 响应式调整
@media (max-width: 768px) {
  .supply-chain {
    flex-direction: column;
    
    .chain-item {
      margin-bottom: 15px;
      
      .chain-arrow {
        transform: rotate(90deg);
        margin: 10px 0;
      }
    }
  }
  
  .bom-children {
    flex-direction: column;
    align-items: center;
  }
}
</style>