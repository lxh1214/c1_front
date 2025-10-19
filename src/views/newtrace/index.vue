<template>
  <div class="trace-container">
    <div class="header">
      <h2 class="title">产品碳足迹追溯</h2>
      <p class="subtitle">基于ABAC权限模型的六层数据追溯体系 - 通过本系统核算后的碳足迹数据，可在此进行全链条追溯验证</p>
    </div>

    <!-- 查询区域 -->
    <div class="query-card">
      <div class="query-header">
        <h3><i class="el-icon-search"></i> 产品追溯查询</h3>
      </div>
      <div class="query-body">
        <el-form :inline="true">
          <el-form-item label="产品名称">
            <el-input v-model="query.productName" placeholder="高压开关柜" style="width: 200px"></el-input>
          </el-form-item>
          <el-form-item label="产品编码">
            <el-input v-model="query.productCode" placeholder="PROD001" style="width: 200px"></el-input>
          </el-form-item>
          <el-form-item label="身份类型">
            <el-select v-model="query.role" placeholder="选择身份" style="width: 150px" popper-class="role-select-dropdown" @change="handleRoleChange">
              <el-option label="消费者" value="consumer"></el-option>
              <el-option label="供应商" value="supplier"></el-option>
              <el-option label="生产商" value="producer"></el-option>
              <el-option label="审计机构" value="auditor"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item v-if="query.role !== 'consumer'" label="身份验证ID">
            <el-input v-model="query.authId" placeholder="输入身份验证ID" style="width: 200px"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">查询</el-button>
            <el-button @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>

    <!-- 结果展示 -->
    <div v-if="showResults" class="result-area">
      <!-- 权限提示 -->
      <div class="permission-tip">
        <el-alert :title="getPermissionTitle()" :type="getPermissionType()" show-icon :closable="false">
          {{ getPermissionMessage() }}
        </el-alert>
      </div>

      <!-- 碳足迹总览 -->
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

      <!-- BOM产品结构与碳足迹分析 -->
      <div v-if="showLayer('L1') || showLayer('L6')" class="result-card">
        <div class="card-header">
          <h3><i class="el-icon-set-up"></i> 产品结构与可视化分析</h3>
        </div>
        <div class="card-body">
          <el-tabs v-model="bomActiveTab" type="card">
            <!-- 产品结构 -->
            <el-tab-pane label="产品结构" name="structure" v-if="showLayer('L1')">
              <div class="bom-structure">
                <div class="bom-level">
                  <div class="bom-node main">
                    <div class="bom-title">开关柜</div>
                    <div class="bom-desc">总碳排放: {{ formatNumber(carbonData.total) }} kg CO₂e</div>
                  </div>
                </div>
                <div class="bom-children">
                  <div class="bom-level" v-for="(part, index) in bomData" :key="index">
                    <div class="bom-node part">
                      <div class="bom-title">{{ part.name }}</div>
                      <div class="bom-desc">{{ part.material }} × {{ part.quantity }}</div>
                      <div v-if="showLayer('L6')" class="bom-carbon">{{ part.carbon }} kg CO₂e</div>
                    </div>
                  </div>
                </div>
              </div>
            </el-tab-pane>

            <!-- 各零部件碳足迹贡献占比 -->
            <el-tab-pane label="可视化分析" name="carbon" v-if="showLayer('L6')">
              <div class="carbon-analysis">
                <div class="chart-container">
                  <div class="chart-title">各零部件碳足迹贡献占比</div>
                  <div ref="pieChart" class="chart-content" style="height: 350px;"></div>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>

      <!-- 六层数据追溯 -->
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
                <h4>供应链订单信息</h4>
                <el-table :data="layerData.L2.supply_chain" border style="width: 100%">
                  <el-table-column prop="part_id" label="结构件ID" width="100"></el-table-column>
                  <el-table-column prop="supplier" label="供应商" width="120"></el-table-column>
                  <el-table-column prop="order_id" label="订单号" width="120"></el-table-column>
                  <el-table-column prop="quantity" label="供应数量" width="100"></el-table-column>
                  <el-table-column prop="delivery_time" label="交付时间" width="120" v-if="showDetail('L2')"></el-table-column>
                  <el-table-column prop="quality_cert" label="质量认证" v-if="showDetail('L2')"></el-table-column>
                </el-table>
              </div>
            </el-tab-pane>

            <!-- L3 组织生产层 -->
            <el-tab-pane label="L3 组织生产层" name="L3" v-if="showLayer('L3')">
              <div class="layer-content">
                <h4>生产工艺流程</h4>
                <div class="process-flow">
                  <div class="process-item" v-for="(process, index) in layerData.L3.production_info" :key="index">
                    <div class="process-header">
                      <span class="factory-name">{{ process.factory }}</span>
                      <span class="process-line">{{ process.production_line }}</span>
                    </div>
                    <div class="process-steps">
                      <el-tag v-for="(step, i) in process.processes" :key="i" type="info" size="small">{{ step }}</el-tag>
                    </div>
                    <div class="process-equipment" v-if="showDetail('L3')">
                      <span class="equipment-label">设备:</span>
                      <el-tag v-for="(equip, j) in process.equipment" :key="j" size="small">{{ equip }}</el-tag>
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
import { ref, onMounted, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

// 查询参数
const query = ref({
  productName: '高压开关柜',
  productCode: 'PROD001',
  role: 'consumer',
  authId: ''
})

const showResults = ref(false)
const activeLayer = ref('L1')
const pieChart = ref(null)
const bomActiveTab = ref('structure')

// 模拟数据
const carbonData = ref({
  total: 98.67,
  structureCount: 6,
  supplierCount: 4
})

// 供应链数据
const supplyChain = ref([
  { type: 'material', name: '原材料供应商', desc: '钢材、铜材、塑料等' },
  { type: 'part', name: '零部件生产商', desc: '4家专业工厂' },
  { type: 'assembly', name: '总厂组装', desc: '最终产品生产' }
])

// BOM结构数据
const bomData = ref([
  { name: '开关柜结构件', material: 'Q235钢材', quantity: '1套', carbon: '50.96' },
  { name: '铜排组件', material: 'T2紫铜', quantity: '2套', carbon: '22.45' },
  { name: '行程开关', material: '塑料+金属', quantity: '3个', carbon: '8.23' },
  { name: '密封条', material: '橡胶', quantity: '1套', carbon: '2.34' },
  { name: '橡胶垫', material: '橡胶', quantity: '2块', carbon: '1.56' },
  { name: '20目不锈钢网', material: '不锈钢', quantity: '1张', carbon: '3.12' }
])

// 完整的六层数据
const layerData = ref({
  L1: {
    structure_parts: [
      { part_id: 'P01', part_name: '开关柜结构件', material: 'Q235钢材', quantity: '1套', description: '柜体框架，含左侧板、右侧板、顶板、底板', producer: '结构厂' },
      { part_id: 'P02', part_name: '铜排组件', material: 'T2紫铜', quantity: '2套', description: '主电路导电连接件', producer: '电器厂' },
      { part_id: 'P03', part_name: '行程开关', material: '塑料+金属触点', quantity: '3个', description: '柜门联动安全装置', producer: '电子厂' },
      { part_id: 'P04', part_name: '密封条', material: 'EPDM橡胶', quantity: '1套', description: '柜门密封防水', producer: '橡胶厂' },
      { part_id: 'P05', part_name: '橡胶垫', material: '橡胶', quantity: '2块', description: '减震缓冲垫片', producer: '橡胶制品厂' },
      { part_id: 'P06', part_name: '20目不锈钢网', material: '不锈钢', quantity: '1张', description: '通风散热过滤网', producer: '金属制品厂' }
    ]
  },
  L2: {
    supply_chain: [
      { part_id: 'P01', supplier: '结构厂', order_id: 'ORD001', quantity: '1000套', delivery_time: '2023-12-02', quality_cert: 'GB/T 3047.1-2013' },
      { part_id: 'P02', supplier: '电器厂', order_id: 'ORD002', quantity: '2000套', delivery_time: '2023-11-28', quality_cert: 'GB/T 5585.1-2005' }
    ]
  },
  L3: {
    production_info: [
      { factory: '总厂', part_id: 'PROD001', production_line: 'PL-05', processes: ['零部件组装', '电气接线', '耐压测试'], equipment: ['组装台EQ01', '测试仪器EQ08'] },
      { factory: '结构厂', part_id: 'P01', production_line: 'PL-03', processes: ['钢材切割', '折弯成型', '焊接', '表面喷涂'], equipment: ['激光切割机EQ03', '折弯机EQ04', '焊接机器人EQ15'] }
    ]
  },
  L4: {
    emission_activities: [
      { factory: '总厂', part_id: 'PROD001', process: '组装', energy_input: { electricity: '120kWh/台', compressed_air: '5m³/台' }, emission_output: 'CO₂ 74.76kg/台' },
      { factory: '结构厂', part_id: 'P01', process: '焊接+喷涂', energy_input: { electricity: '80kWh/套', natural_gas: '0.5m³/套' }, emission_output: 'CO₂ 50.96kg/套' }
    ]
  },
  L5: {
    inventory_data: [
      { factory: '总厂', part_id: 'PROD001', data_source: 'MES系统', energy_consumption: { electricity: '120kWh/台' }, emission_factor: '电力0.623kgCO₂eq/kWh' },
      { factory: '结构厂', part_id: 'P01', data_source: 'ERP系统+能源账单', energy_consumption: { electricity: '80kWh/套', natural_gas: '0.5m³/套' }, emission_factor: '电力0.623kgCO₂eq/kWh，天然气2.24kgCO₂eq/m³' }
    ]
  },
  L6: {
    total_carbon_footprint: '98.67',
    breakdown: [
      { part_id: 'P01', part_name: '开关柜结构件', contribution: '50.96kg（51.6%）' },
      { part_id: 'P02', part_name: '铜排组件', contribution: '22.45kg（22.8%）' },
      { part_id: 'P03', part_name: '行程开关', contribution: '8.23kg（8.3%）' },
      { part_id: 'P04', part_name: '密封条', contribution: '2.34kg（2.4%）' },
      { part_id: 'P05', part_name: '橡胶垫', contribution: '1.56kg（1.6%）' },
      { part_id: 'P06', part_name: '20目不锈钢网', contribution: '3.12kg（3.2%）' },
      { part_id: 'ASSEMBLY', part_name: '组装过程', contribution: '10.01kg（10.1%）' }
    ],
    standard: 'ISO 14067:2018',
    validity: '2023-12至2024-12'
  }
})

// 权限控制
const rolePermissions = {
  consumer: ['L1', 'L6'],
  supplier: ['L1', 'L2', 'L6'],
  producer: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'],
  auditor: ['L1', 'L2', 'L3', 'L4', 'L5', 'L6']
}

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

// 权限提示信息
const permissionMessages = {
  consumer: {
    title: '消费者权限提示',
    type: 'info',
    message: '您当前以消费者身份查看，仅显示公开的碳足迹信息。如需查看详细数据，请联系相关企业。'
  },
  supplier: {
    title: '供应商权限提示',
    type: 'warning',
    message: '您当前以供应商身份查看，可查看产品结构、您参与的供应链上下游信息及碳足迹结果。部分敏感数据受权限限制，请联系相关企业'
  },
  producer: {
    title: '生产商权限提示',
    type: 'warning',
    message: '您当前以生产商身份查看，可查看产品结构、您参与的供应链上下游信息及碳足迹结果。部分敏感数据受权限限制，请联系相关企业'
  },
  auditor: {
    title: '审计机构权限提示',
    type: 'success',
    message: '您当前以审计机构身份查看，拥有最高权限，可查看所有数据的完整细节用于审计验证。'
  }
}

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

const getNodeClass = (type) => {
  const classes = {
    material: 'material-node',
    part: 'part-node',
    assembly: 'assembly-node',
    distribution: 'distribution-node'
  }
  return classes[type] || ''
}

const getNodeIcon = (type) => {
  const icons = {
    material: 'el-icon-box',
    part: 'el-icon-cpu',
    assembly: 'el-icon-s-operation',
    distribution: 'el-icon-truck'
  }
  return icons[type] || 'el-icon-question'
}

// 获取供应商类型标签样式
const getSupplierTypeTag = (type) => {
  return type === 'sub' ? 'success' : 'warning'
}

// 获取供应商行样式
const getSupplierRowClass = ({ row }) => {
  return row.disabled ? 'disabled-row' : ''
}

// 表单校验
const validateForm = () => {
  if (query.value.role !== 'consumer' && !query.value.authId) {
    ElMessage.warning('请提供身份验证ID')
    return false
  }
  
  // 供应商特定验证：必须输入"jiegou"才能查看
  if (query.value.role === 'supplier' && query.value.authId !== 'jiegou') {
    ElMessage.warning('供应商身份验证失败，请输入正确的验证ID')
    return false
  }
  
  // 生产商特定验证：必须输入"zongchang"才能查看
  if (query.value.role === 'producer' && query.value.authId !== 'zongchang') {
    ElMessage.warning('生产商身份验证失败，请输入正确的验证ID')
    return false
  }
  
  // 审计机构特定验证：必须输入"shenji"才能查看
  if (query.value.role === 'auditor' && query.value.authId !== 'shenji') {
    ElMessage.warning('审计机构身份验证失败，请输入正确的验证ID')
    return false
  }
  
  return true
}

// 查询处理
const handleSearch = () => {
  if (!validateForm()) {
    return
  }
  showResults.value = true
}

// 监听身份类型变化
const handleRoleChange = () => {
  // 当从消费者切换到其他身份时，清空结果并提示输入验证ID
  if (query.value.role !== 'consumer') {
    showResults.value = false
    // 如果已经显示结果但缺少验证ID，提示用户
    if (!query.value.authId) {
      switch (query.value.role) {
        case 'supplier':
          ElMessage.info('供应商请提供身份验证ID（请输入"jiegou"）')
          break
        case 'producer':
          ElMessage.info('生产商请提供身份验证ID（请输入"zongchang"）')
          break
        case 'auditor':
          ElMessage.info('审计机构请提供身份验证ID（请输入"shenji"）')
          break
        default:
          ElMessage.info('请提供身份验证ID以查看详细信息')
      }
    }
  }
}

// 监听查询结果显示变化，初始化图表
watch(showResults, (newVal) => {
  if (newVal) {
    nextTick(() => {
      initPieChart()
    })
  } else {
    // 重置时销毁图表
    if (pieChart.value) {
      const chart = echarts.getInstanceByDom(pieChart.value)
      if (chart) {
        chart.dispose()
      }
    }
  }
})

// 监听BOM标签页切换，重新初始化图表
watch(bomActiveTab, (newTab) => {
  if (newTab === 'carbon' && showResults.value) {
    nextTick(() => {
      initPieChart()
    })
  }
})

// 供应商列表数据
const supplierList = ref([
  {
    id: 1,
    name: "结构厂",
    creditCode: "91330000MA2C3XTC23",
    contact: "张伟",
    email: "154324212@qq.com",
    phone: "16575424562",
    type: "sub",
    registerTime: "2025-07-29 14:48:05",
    products: "开关柜结构件、铜排组件"
  },
  {
    id: 2,
    name: "开关厂",
    creditCode: "91330000MA2C3XTD02", 
    contact: "刘莉",
    email: "13800138000@qq.com",
    phone: "13800138000",
    type: "sub",
    registerTime: "2025-07-29 14:48:05",
    products: "开关柜结构件、行程开关"
  },
  {
    id: 3,
    name: "喷涂厂",
    creditCode: "91330000MA2C3XTD01",
    contact: "张明", 
    email: "13800138002@qq.com",
    phone: "13800138002",
    type: "sub",
    registerTime: "2025-07-29 14:48:05",
    products: "表面处理、防腐涂层"
  },
  {
    id: 4,
    name: "不设定具体来源",
    creditCode: "1234",
    contact: "123",
    email: "1380123999@11.com",
    phone: "13801320999",
    type: "external",
    registerTime: "2025-07-30 15:04:58",
    products: "密封条、橡胶垫、20目不锈钢网等"
  }
])

// 浮窗显示状态
const supplierDialogVisible = ref(false)

// 处理节点点击
const handleNodeClick = (item) => {
  if (item.type === 'part') {
    supplierDialogVisible.value = true
  }
}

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

const resetQuery = () => {
  query.value = {
    productName: '高压开关柜',
    productCode: 'PROD001',
    role: 'consumer',
    authId: ''
  }
  showResults.value = false
}

// 初始化饼状图
const initPieChart = () => {
  if (!pieChart.value) {
    console.error('饼图容器未找到')
    return
  }
  
  try {
    // 先销毁已存在的图表实例
    const existingChart = echarts.getInstanceByDom(pieChart.value)
    if (existingChart) {
      existingChart.dispose()
    }
    
    const chart = echarts.init(pieChart.value)
    
    const option = {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c}kg ({d}%)'
      },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center',
        textStyle: {
          fontSize: 12
        }
      },
      series: [
        {
          name: '碳足迹贡献',
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['40%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: true,
            formatter: '{b}: {d}%'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold'
            }
          },
          labelLine: {
            show: true
          },
          data: [
            { value: 50.96, name: '开关柜结构件' },
            { value: 22.45, name: '铜排组件' },
            { value: 8.23, name: '行程开关' },
            { value: 2.34, name: '密封条' },
            { value: 1.56, name: '橡胶垫' },
            { value: 3.12, name: '20目不锈钢网' },
            { value: 10.01, name: '组装过程' }
          ]
        }
      ]
    }
    
    chart.setOption(option)
    
    // 响应式调整
    const handleResize = () => {
      chart.resize()
    }
    window.addEventListener('resize', handleResize)
    
    // 返回清理函数
    return () => {
      window.removeEventListener('resize', handleResize)
      chart.dispose()
    }
  } catch (error) {
    console.error('饼图初始化失败:', error)
  }
}

// 组件挂载时监听图表初始化
onMounted(() => {
  // 监听DOM变化，确保图表容器已渲染
  const observer = new MutationObserver(() => {
    if (showResults.value && bomActiveTab.value === 'carbon' && pieChart.value) {
      nextTick(() => {
        initPieChart()
      })
      observer.disconnect()
    }
  })
  
  if (pieChart.value) {
    observer.observe(pieChart.value, { childList: true, subtree: true })
  }
  
  // 设置定时器确保图表初始化
  setTimeout(() => {
    if (showResults.value && bomActiveTab.value === 'carbon' && pieChart.value) {
      initPieChart()
    }
  }, 100)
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

.metric-card {
  text-align: center;
  padding: 20px;
  border-radius: 4px;
  color: #fff;
  
  &.primary { background: linear-gradient(135deg, #409EFF, #66B1FF); }
  &.success { background: linear-gradient(135deg, #67C23A, #85CE61); }
  &.warning { background: linear-gradient(135deg, #E6A23C, #E6C23C); }
  &.info { background: linear-gradient(135deg, #909399, #A6A9AD); }
  
  .metric-title {
    font-size: 14px;
    margin-bottom: 10px;
    opacity: 0.9;
  }
  
  .metric-value {
    font-size: 24px;
    font-weight: bold;
    margin-bottom: 5px;
  }
  
  .metric-unit {
    font-size: 12px;
    opacity: 0.8;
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