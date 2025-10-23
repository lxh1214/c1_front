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
          <el-row :gutter="10" style="width: 100%; flex-wrap: nowrap;">
            <el-col :span="4">
              <el-form-item label="产品名称">
                <el-input v-model="query.productName" placeholder="高压开关柜" style="width: 120px"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="3">
              <el-form-item label="产品编码">
                <el-input v-model="query.productCode" placeholder="P014" style="width: 120px"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="3">
              <el-form-item label="批次信息">
                <el-input v-model="query.batchInfo" placeholder="批次信息" style="width: 120px"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="5">
              <el-form-item label="身份类型">
                <el-select v-model="query.role" placeholder="身份" style="width: 220px" popper-class="role-select-dropdown" @change="handleRoleChange">
                  <el-option label="消费者" value="consumer"></el-option>
                  <el-option label="供应商" value="supplier"></el-option>
                  <el-option label="生产商" value="producer"></el-option>
                  <el-option label="审计机构" value="auditor"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="3" v-if="query.role !== 'consumer'">
              <el-form-item label="验证ID">
                <el-input v-model="query.authId" placeholder="验证ID" style="width: 120px"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="3">
              <el-form-item>
                <el-button type="primary" @click="handleSearch" size="default">查询</el-button>
                <el-button @click="resetQuery" size="default">重置</el-button>
              </el-form-item>
            </el-col>
          </el-row>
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
                <h4>供应链信息</h4>
                <div class="supply-chain-filter">
                  <el-radio-group v-model="supplyChainLevel" @change="filterSupplyChain">
                    <el-radio-button label="all">全部</el-radio-button>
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
                
                <!-- 上方：公司简略信息 -->
                <div class="production-summary">
                  <div class="production-filter">
                    <el-radio-group v-model="productionLevel" @change="filterProduction">
                      <el-radio-button label="all">全部</el-radio-button>
                      <el-radio-button label="product">产品层</el-radio-button>
                      <el-radio-button label="component">零部件层</el-radio-button>
                      <el-radio-button label="raw">原材料层</el-radio-button>
                    </el-radio-group>
                  </div>
                  <el-table :data="filteredProduction" border style="width: 100%" @row-click="handleProductionRowClick">
                    <el-table-column prop="level" label="层级" width="100">
                      <template #default="{row}">
                        <el-tag :type="getProductionLevelTagType(row.level)">{{ getProductionLevelName(row.level) }}</el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column prop="factory" label="公司名称" width="150"></el-table-column>
                    <el-table-column prop="order_id" label="订单号" width="120"></el-table-column>
                    <el-table-column prop="production_line" label="产线编号" width="100"></el-table-column>
                    <el-table-column prop="line_name" label="产线名称" width="120"></el-table-column>
                    <el-table-column prop="data_source" label="数据来源" width="120"></el-table-column>
                    <el-table-column label="状态" width="100">
                      <template #default="{row}">
                        <el-tag :type="getStatusTagType(row.batch_info.status)">{{ row.batch_info.status }}</el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column label="操作" width="100" v-if="showDetail('L3')">
                      <template #default="{row}">
                        <el-button type="primary" size="small" @click="showProductionDetails(row)">查看详情</el-button>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
                
                <!-- 下方：选中的公司生产信息 -->
                <div v-if="selectedProduction" class="production-details">
                  <div class="details-header">
                    <h5>{{ selectedProduction.factory }} - 生产详细信息</h5>
                    <el-button type="text" @click="selectedProduction = null">关闭详情</el-button>
                  </div>
                  
                  <div class="production-info">
                    <div class="production-item">
                      <div class="production-header">
                        <div class="factory-info">
                          <span class="factory-name">{{ selectedProduction.factory }}</span>
                          <span class="data-source">数据来源: {{ selectedProduction.data_source }}</span>
                        </div>
                        <div class="order-info">
                          <span class="order-id">订单号: {{ selectedProduction.order_id }}</span>
                          <span class="production-line">产线: {{ selectedProduction.line_name }} ({{ selectedProduction.production_line }})</span>
                        </div>
                      </div>
                      
                      <div class="batch-info">
                        <div class="batch-details">
                          <span class="batch-no">批次号: {{ selectedProduction.batch_info.batch_no }}</span>
                          <span class="planned-quantity">计划数量: {{ selectedProduction.batch_info.planned_quantity }}</span>
                          <span class="actual-quantity">实际数量: {{ selectedProduction.batch_info.actual_quantity }}</span>
                          <span class="production-period">生产周期: {{ selectedProduction.batch_info.start_date }} 至 {{ selectedProduction.batch_info.end_date }}</span>
                          <span class="status" :class="getStatusClass(selectedProduction.batch_info.status)">状态: {{ selectedProduction.batch_info.status }}</span>
                        </div>
                      </div>
                      
                      <div class="process-details">
                        <h5>工序详情</h5>
                        <el-table :data="selectedProduction.processes" border style="width: 100%">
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
                      
                      <div class="order-details">
                        <div class="order-summary">
                          <span class="order-detail">订单详情: {{ selectedProduction.order_detail }}</span>
                          <span class="production-plan">生产计划: {{ selectedProduction.production_plan }}</span>
                        </div>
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
  productCode: 'P014',
  batchInfo: '',
  role: 'consumer',
  authId: ''
})

const showResults = ref(false)
const activeLayer = ref('L1')
const pieChart = ref(null)
const bomActiveTab = ref('structure')
const supplyChainLevel = ref('all')
const filteredSupplyChain = ref([])

// L3组织生产层相关变量
const productionLevel = ref('all')
const filteredProduction = ref([])
const selectedProduction = ref(null)

// 模拟数据
const carbonData = ref({
  total: 86.45,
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
  { name: '外购开关柜结构件', material: 'SPCC、敷铝锌板、304不锈钢', quantity: '1套', carbon: '2.12' },
  { name: '外购铜排组件', material: 'T2紫铜', quantity: '2套', carbon: '3.22' },
  { name: '外购行程开关', material: '塑料+金属', quantity: '3个', carbon: '2.12' },
  { name: '外购密封条', material: '橡胶', quantity: '1套', carbon: '73.66' },
  { name: '外购橡胶垫', material: '橡胶', quantity: '2块', carbon: '2.12' },
  { name: '外购20目不锈钢网', material: '不锈钢', quantity: '1张', carbon: '3.21' }
])

// 完整的六层数据
const layerData = ref({
  L1: {
    structure_parts: [
      { part_id: 'P01', part_name: '开关柜结构件', material: 'SPCC、敷铝锌板、304不锈钢', quantity: '1套', description: '柜体框架，含左侧板、右侧板、顶板、底板', producer: '结构厂', level: '零部件层', parentId: 'PROD001' },
      { part_id: 'P02', part_name: '铜排组件', material: 'T2紫铜', quantity: '2套', description: '主电路导电连接件', producer: '电器厂', level: '零部件层', parentId: 'PROD001' },
      { part_id: 'P03', part_name: '行程开关', material: '塑料+金属触点', quantity: '3个', description: '柜门联动安全装置', producer: '电子厂', level: '零部件层', parentId: 'PROD001' },
      { part_id: 'P04', part_name: '密封条', material: 'EPDM橡胶', quantity: '1套', description: '柜门密封防水', producer: '橡胶厂', level: '零部件层', parentId: 'PROD001' },
      { part_id: 'P05', part_name: '橡胶垫', material: '橡胶', quantity: '2块', description: '减震缓冲垫片', producer: '橡胶制品厂', level: '零部件层', parentId: 'PROD001' },
      { part_id: 'P06', part_name: '20目不锈钢网', material: '不锈钢', quantity: '1张', description: '通风散热过滤网', producer: '金属制品厂', level: '零部件层', parentId: 'PROD001' }
    ]
  },
  L2: {
    supply_chain: [
      // 产品层供应链（总厂采购零部件）
      { level: '产品层', parentId: null, item_id: 'PROD001', item_name: '高压开关柜', supplier: '总厂', order_id: 'ORD-PROD001', quantity: '100台', delivery_time: '2023-12-15', quality_cert: 'ISO 9001' },
      
      // 零部件层供应链（开关厂统一负责所有零部件）
      { level: '零部件层', parentId: 'PROD001', item_id: 'COMP001', item_name: '开关柜结构件', supplier: '结构厂', order_id: 'ORD-COMP001', quantity: '100套', delivery_time: '2023-12-02', quality_cert: 'GB/T 3047.1-2013' },
      { level: '零部件层', parentId: 'PROD001', item_id: 'COMP002', item_name: '铜排组件', supplier: '开关厂', order_id: 'ORD-COMP002', quantity: '200套', delivery_time: '2023-11-28', quality_cert: 'GB/T 5585.1-2005' },
      { level: '零部件层', parentId: 'PROD001', item_id: 'COMP003', item_name: '行程开关', supplier: '开关厂', order_id: 'ORD-COMP003', quantity: '300个', delivery_time: '2023-11-25', quality_cert: 'GB/T 14048.1' },
      { level: '零部件层', parentId: 'PROD001', item_id: 'COMP004', item_name: '密封条', supplier: '开关厂', order_id: 'ORD-COMP004', quantity: '100套', delivery_time: '2023-11-30', quality_cert: 'GB/T 3452.1' },
      { level: '零部件层', parentId: 'PROD001', item_id: 'COMP005', item_name: '橡胶垫', supplier: '开关厂', order_id: 'ORD-COMP005', quantity: '200块', delivery_time: '2023-11-29', quality_cert: 'GB/T 5574' },
      { level: '零部件层', parentId: 'PROD001', item_id: 'COMP006', item_name: '20目不锈钢网', supplier: '开关厂', order_id: 'ORD-COMP006', quantity: '100张', delivery_time: '2023-11-27', quality_cert: 'GB/T 5330' },
      
      // 原材料层供应链（开关厂统一采购所有原材料）
      { level: '原材料层', parentId: 'COMP001', item_id: 'RAW001', item_name: 'SPCC钢板', supplier: '钢材供应商A', order_id: 'ORD-RAW001', quantity: '5000kg', delivery_time: '2023-11-20', quality_cert: 'GB/T 708' },
      { level: '原材料层', parentId: 'COMP001', item_id: 'RAW002', item_name: '敷铝锌板', supplier: '金属材料厂B', order_id: 'ORD-RAW002', quantity: '3000kg', delivery_time: '2023-11-18', quality_cert: 'GB/T 2518' },
      { level: '原材料层', parentId: 'COMP001', item_id: 'RAW003', item_name: '304不锈钢', supplier: '不锈钢厂C', order_id: 'ORD-RAW003', quantity: '2000kg', delivery_time: '2023-11-22', quality_cert: 'GB/T 3280' },
      { level: '原材料层', parentId: 'COMP002', item_id: 'RAW004', item_name: 'T2紫铜', supplier: '铜材供应商D', order_id: 'ORD-RAW004', quantity: '1500kg', delivery_time: '2023-11-15', quality_cert: 'GB/T 5231' },
      { level: '原材料层', parentId: 'COMP003', item_id: 'RAW005', item_name: '工程塑料', supplier: '塑料厂E', order_id: 'ORD-RAW005', quantity: '200kg', delivery_time: '2023-11-12', quality_cert: 'GB/T 1843' },
      { level: '原材料层', parentId: 'COMP003', item_id: 'RAW006', item_name: '金属触点', supplier: '电子元件厂F', order_id: 'ORD-RAW006', quantity: '50kg', delivery_time: '2023-11-10', quality_cert: 'GB/T 2423' },
      { level: '原材料层', parentId: 'COMP004', item_id: 'RAW007', item_name: 'EPDM橡胶', supplier: '橡胶原料厂G', order_id: 'ORD-RAW007', quantity: '500kg', delivery_time: '2023-11-08', quality_cert: 'GB/T 5576' },
      { level: '原材料层', parentId: 'COMP005', item_id: 'RAW008', item_name: '天然橡胶', supplier: '橡胶原料厂H', order_id: 'ORD-RAW008', quantity: '100kg', delivery_time: '2023-11-05', quality_cert: 'GB/T 8081' },
      { level: '原材料层', parentId: 'COMP006', item_id: 'RAW009', item_name: '不锈钢丝', supplier: '金属丝网厂I', order_id: 'ORD-RAW009', quantity: '300kg', delivery_time: '2023-11-03', quality_cert: 'GB/T 4240' }
    ]
  },
  L3: {
    production_info: [
      // 总厂生产信息
      {
        factory: '总厂',
        data_source: 'MES系统',
        order_id: 'ORD-PROD001',
        order_detail: '高压开关柜生产订单-批次20231215',
        production_plan: '2023年12月生产计划-批次001',
        production_line: 'PL-05',
        line_name: '总装生产线',
        processes: [
          { process_id: 'P001', process_name: '零部件组装', equipment: ['组装台EQ01', '传送带CV01'], duration: '2小时', operator: '张三' },
          { process_id: 'P002', process_name: '电气接线', equipment: ['接线台EQ02', '测试仪EQ03'], duration: '1.5小时', operator: '李四' },
          { process_id: 'P003', process_name: '耐压测试', equipment: ['耐压测试仪EQ08', '绝缘测试仪EQ09'], duration: '0.5小时', operator: '王五' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231215-001',
          planned_quantity: 100,
          actual_quantity: 98,
          start_date: '2023-12-01',
          end_date: '2023-12-15',
          status: '已完成'
        }
      },
      
      // 结构厂生产信息
      {
        factory: '结构厂',
        data_source: 'ERP系统+MES系统',
        order_id: 'ORD-COMP001',
        order_detail: '开关柜结构件生产订单-批次20231202',
        production_plan: '2023年11月结构件生产计划',
        production_line: 'PL-03',
        line_name: '结构件生产线',
        processes: [
          { process_id: 'P101', process_name: '钢材切割', equipment: ['激光切割机EQ03', '剪板机EQ11'], duration: '3小时', operator: '赵六' },
          { process_id: 'P102', process_name: '折弯成型', equipment: ['折弯机EQ04', '冲压机EQ12'], duration: '2小时', operator: '钱七' },
          { process_id: 'P103', process_name: '焊接', equipment: ['焊接机器人EQ15', '焊接台EQ16'], duration: '4小时', operator: '孙八' },
          { process_id: 'P104', process_name: '表面喷涂', equipment: ['喷涂机EQ17', '烘干炉EQ18'], duration: '1.5小时', operator: '周九' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231202-001',
          planned_quantity: 100,
          actual_quantity: 100,
          start_date: '2023-11-20',
          end_date: '2023-12-02',
          status: '已完成'
        }
      },
      
      // 开关厂生产信息（统一负责多个零部件）
      {
        factory: '开关厂',
        data_source: 'MES系统+WMS系统',
        order_id: 'ORD-COMP002',
        order_detail: '铜排组件生产订单-批次20231128',
        production_plan: '2023年11月铜排生产计划',
        production_line: 'PL-07',
        line_name: '铜排生产线',
        processes: [
          { process_id: 'P201', process_name: '铜材切割', equipment: ['铜材切割机EQ21', '校直机EQ22'], duration: '1小时', operator: '吴十' },
          { process_id: 'P202', process_name: '冲孔加工', equipment: ['冲孔机EQ23', '钻孔机EQ24'], duration: '0.5小时', operator: '郑十一' },
          { process_id: 'P203', process_name: '表面处理', equipment: ['镀锡机EQ25', '清洗机EQ26'], duration: '0.5小时', operator: '王十二' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231128-001',
          planned_quantity: 200,
          actual_quantity: 198,
          start_date: '2023-11-15',
          end_date: '2023-11-28',
          status: '已完成'
        }
      },
      {
        factory: '开关厂',
        data_source: 'MES系统+WMS系统',
        order_id: 'ORD-COMP003',
        order_detail: '行程开关生产订单-批次20231125',
        production_plan: '2023年11月开关生产计划',
        production_line: 'PL-08',
        line_name: '开关生产线',
        processes: [
          { process_id: 'P301', process_name: '注塑成型', equipment: ['注塑机EQ31', '模具EQ32'], duration: '0.5小时', operator: '冯十三' },
          { process_id: 'P302', process_name: '触点安装', equipment: ['触点安装机EQ33', '检测仪EQ34'], duration: '0.3小时', operator: '陈十四' },
          { process_id: 'P303', process_name: '组装测试', equipment: ['组装台EQ35', '功能测试仪EQ36'], duration: '0.2小时', operator: '褚十五' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231125-001',
          planned_quantity: 300,
          actual_quantity: 295,
          start_date: '2023-11-10',
          end_date: '2023-11-25',
          status: '已完成'
        }
      },
      {
        factory: '开关厂',
        data_source: 'MES系统+WMS系统',
        order_id: 'ORD-COMP004',
        order_detail: '密封条生产订单-批次20231130',
        production_plan: '2023年11月橡胶件生产计划',
        production_line: 'PL-09',
        line_name: '橡胶制品线',
        processes: [
          { process_id: 'P401', process_name: '混炼', equipment: ['密炼机EQ41', '开炼机EQ42'], duration: '1小时', operator: '卫十六' },
          { process_id: 'P402', process_name: '挤出成型', equipment: ['挤出机EQ43', '冷却槽EQ44'], duration: '0.5小时', operator: '蒋十七' },
          { process_id: 'P403', process_name: '硫化处理', equipment: ['硫化机EQ45', '修边机EQ46'], duration: '0.5小时', operator: '沈十八' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231130-001',
          planned_quantity: 100,
          actual_quantity: 100,
          start_date: '2023-11-20',
          end_date: '2023-11-30',
          status: '已完成'
        }
      },
      {
        factory: '开关厂',
        data_source: 'MES系统+WMS系统',
        order_id: 'ORD-COMP005',
        order_detail: '橡胶垫生产订单-批次20231129',
        production_plan: '2023年11月橡胶件生产计划',
        production_line: 'PL-09',
        line_name: '橡胶制品线',
        processes: [
          { process_id: 'P501', process_name: '模压成型', equipment: ['平板硫化机EQ47', '模具EQ48'], duration: '0.3小时', operator: '韩十九' },
          { process_id: 'P502', process_name: '修边整理', equipment: ['修边机EQ49', '检验台EQ50'], duration: '0.2小时', operator: '杨二十' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231129-001',
          planned_quantity: 200,
          actual_quantity: 200,
          start_date: '2023-11-18',
          end_date: '2023-11-29',
          status: '已完成'
        }
      },
      {
        factory: '开关厂',
        data_source: 'MES系统+WMS系统',
        order_id: 'ORD-COMP006',
        order_detail: '20目不锈钢网生产订单-批次20231127',
        production_plan: '2023年11月金属网生产计划',
        production_line: 'PL-10',
        line_name: '金属网生产线',
        processes: [
          { process_id: 'P601', process_name: '拉丝', equipment: ['拉丝机EQ51', '退火炉EQ52'], duration: '1小时', operator: '朱二十一' },
          { process_id: 'P602', process_name: '编织', equipment: ['编织机EQ53', '定型机EQ54'], duration: '1.5小时', operator: '秦二十二' },
          { process_id: 'P603', process_name: '裁剪包装', equipment: ['裁剪机EQ55', '包装机EQ56'], duration: '0.5小时', operator: '尤二十三' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231127-001',
          planned_quantity: 100,
          actual_quantity: 100,
          start_date: '2023-11-15',
          end_date: '2023-11-27',
          status: '已完成'
        }
      },
      
      // 原材料工厂生产信息
      {
        factory: '钢材供应商A',
        data_source: 'ERP系统+生产管理系统',
        order_id: 'ORD-RAW001',
        order_detail: 'SPCC钢板生产订单-批次20231120',
        production_plan: '2023年11月钢材生产计划',
        production_line: 'PL-11',
        line_name: '冷轧钢板生产线',
        processes: [
          { process_id: 'P701', process_name: '热轧处理', equipment: ['热轧机EQ61', '加热炉EQ62'], duration: '4小时', operator: '许二十四' },
          { process_id: 'P702', process_name: '冷轧精整', equipment: ['冷轧机EQ63', '平整机EQ64'], duration: '3小时', operator: '何二十五' },
          { process_id: 'P703', process_name: '酸洗钝化', equipment: ['酸洗槽EQ65', '钝化机EQ66'], duration: '2小时', operator: '吕二十六' },
          { process_id: 'P704', process_name: '检验包装', equipment: ['检验台EQ67', '包装机EQ68'], duration: '1小时', operator: '施二十七' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231120-001',
          planned_quantity: 5000,
          actual_quantity: 4980,
          start_date: '2023-11-10',
          end_date: '2023-11-20',
          status: '已完成'
        }
      },
      {
        factory: '金属材料厂B',
        data_source: 'MES系统+质量管理系统',
        order_id: 'ORD-RAW002',
        order_detail: '敷铝锌板生产订单-批次20231118',
        production_plan: '2023年11月金属板材生产计划',
        production_line: 'PL-12',
        line_name: '镀层板材生产线',
        processes: [
          { process_id: 'P801', process_name: '基板清洗', equipment: ['清洗机EQ71', '烘干机EQ72'], duration: '1小时', operator: '张二十八' },
          { process_id: 'P802', process_name: '热浸镀铝锌', equipment: ['镀槽EQ73', '冷却塔EQ74'], duration: '3小时', operator: '孔二十九' },
          { process_id: 'P803', process_name: '表面处理', equipment: ['钝化机EQ75', '涂油机EQ76'], duration: '1小时', operator: '曹三十' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231118-001',
          planned_quantity: 3000,
          actual_quantity: 3000,
          start_date: '2023-11-08',
          end_date: '2023-11-18',
          status: '已完成'
        }
      },
      {
        factory: '不锈钢厂C',
        data_source: 'ERP系统+生产执行系统',
        order_id: 'ORD-RAW003',
        order_detail: '304不锈钢生产订单-批次20231122',
        production_plan: '2023年11月不锈钢生产计划',
        production_line: 'PL-13',
        line_name: '不锈钢冶炼生产线',
        processes: [
          { process_id: 'P901', process_name: '原料配比', equipment: ['配料系统EQ81', '混料机EQ82'], duration: '2小时', operator: '严三十一' },
          { process_id: 'P902', process_name: '电弧炉冶炼', equipment: ['电弧炉EQ83', '精炼炉EQ84'], duration: '6小时', operator: '华三十二' },
          { process_id: 'P903', process_name: '连铸连轧', equipment: ['连铸机EQ85', '热连轧机EQ86'], duration: '4小时', operator: '金三十三' },
          { process_id: 'P904', process_name: '固溶处理', equipment: ['固溶炉EQ87', '水淬槽EQ88'], duration: '2小时', operator: '魏三十四' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231122-001',
          planned_quantity: 2000,
          actual_quantity: 1985,
          start_date: '2023-11-12',
          end_date: '2023-11-22',
          status: '已完成'
        }
      },
      {
        factory: '铜材供应商D',
        data_source: '生产管理系统+质量追溯系统',
        order_id: 'ORD-RAW004',
        order_detail: 'T2紫铜生产订单-批次20231115',
        production_plan: '2023年11月铜材生产计划',
        production_line: 'PL-14',
        line_name: '铜材加工生产线',
        processes: [
          { process_id: 'P1001', process_name: '电解精炼', equipment: ['电解槽EQ91', '阴极板EQ92'], duration: '8小时', operator: '陶三十五' },
          { process_id: 'P1002', process_name: '熔铸成型', equipment: ['熔炼炉EQ93', '连铸机EQ94'], duration: '4小时', operator: '姜三十六' },
          { process_id: 'P1003', process_name: '轧制加工', equipment: ['热轧机EQ95', '冷轧机EQ96'], duration: '3小时', operator: '戚三十七' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231115-001',
          planned_quantity: 1500,
          actual_quantity: 1492,
          start_date: '2023-11-05',
          end_date: '2023-11-15',
          status: '已完成'
        }
      },
      {
        factory: '塑料厂E',
        data_source: '注塑管理系统+ERP系统',
        order_id: 'ORD-RAW005',
        order_detail: '工程塑料生产订单-批次20231112',
        production_plan: '2023年11月塑料原料生产计划',
        production_line: 'PL-15',
        line_name: '工程塑料生产线',
        processes: [
          { process_id: 'P1101', process_name: '原料混合', equipment: ['高速混合机EQ101', '冷却混合机EQ102'], duration: '1小时', operator: '谢三十八' },
          { process_id: 'P1102', process_name: '挤出造粒', equipment: ['双螺杆挤出机EQ103', '切粒机EQ104'], duration: '2小时', operator: '邹三十九' },
          { process_id: 'P1103', process_name: '干燥包装', equipment: ['干燥机EQ105', '包装机EQ106'], duration: '1小时', operator: '喻四十' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231112-001',
          planned_quantity: 200,
          actual_quantity: 200,
          start_date: '2023-11-02',
          end_date: '2023-11-12',
          status: '已完成'
        }
      },
      {
        factory: '电子元件厂F',
        data_source: '精密制造系统+质量控制系统',
        order_id: 'ORD-RAW006',
        order_detail: '金属触点生产订单-批次20231110',
        production_plan: '2023年11月电子元件生产计划',
        production_line: 'PL-16',
        line_name: '精密触点生产线',
        processes: [
          { process_id: 'P1201', process_name: '冲压成型', equipment: ['精密冲床EQ111', '模具EQ112'], duration: '0.5小时', operator: '柏四十一' },
          { process_id: 'P1202', process_name: '电镀处理', equipment: ['电镀槽EQ113', '清洗机EQ114'], duration: '0.3小时', operator: '水四十二' },
          { process_id: 'P1203', process_name: '质量检测', equipment: ['显微镜EQ115', '测试仪EQ116'], duration: '0.2小时', operator: '窦四十三' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231110-001',
          planned_quantity: 50,
          actual_quantity: 50,
          start_date: '2023-11-05',
          end_date: '2023-11-10',
          status: '已完成'
        }
      },
      {
        factory: '橡胶原料厂G',
        data_source: '橡胶生产系统+ERP系统',
        order_id: 'ORD-RAW007',
        order_detail: 'EPDM橡胶生产订单-批次20231108',
        production_plan: '2023年11月橡胶原料生产计划',
        production_line: 'PL-17',
        line_name: '合成橡胶生产线',
        processes: [
          { process_id: 'P1301', process_name: '聚合反应', equipment: ['反应釜EQ121', '催化剂系统EQ122'], duration: '6小时', operator: '章四十四' },
          { process_id: 'P1302', process_name: '脱水干燥', equipment: ['脱水机EQ123', '干燥塔EQ124'], duration: '2小时', operator: '云四十五' },
          { process_id: 'P1303', process_name: '造粒包装', equipment: ['造粒机EQ125', '自动包装机EQ126'], duration: '1小时', operator: '苏四十六' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231108-001',
          planned_quantity: 500,
          actual_quantity: 495,
          start_date: '2023-11-01',
          end_date: '2023-11-08',
          status: '已完成'
        }
      },
      {
        factory: '橡胶原料厂H',
        data_source: '天然橡胶加工系统',
        order_id: 'ORD-RAW008',
        order_detail: '天然橡胶生产订单-批次20231105',
        production_plan: '2023年11月天然橡胶生产计划',
        production_line: 'PL-18',
        line_name: '天然橡胶加工线',
        processes: [
          { process_id: 'P1401', process_name: '胶乳采集', equipment: ['采集设备EQ131', '储罐EQ132'], duration: '2小时', operator: '潘四十七' },
          { process_id: 'P1402', process_name: '凝固处理', equipment: ['凝固槽EQ133', '压片机EQ134'], duration: '3小时', operator: '葛四十八' },
          { process_id: 'P1403', process_name: '干燥打包', equipment: ['干燥房EQ135', '打包机EQ136'], duration: '2小时', operator: '奚四十九' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231105-001',
          planned_quantity: 100,
          actual_quantity: 100,
          start_date: '2023-10-30',
          end_date: '2023-11-05',
          status: '已完成'
        }
      },
      {
        factory: '金属丝网厂I',
        data_source: '金属加工系统+质量追溯系统',
        order_id: 'ORD-RAW009',
        order_detail: '不锈钢丝生产订单-批次20231103',
        production_plan: '2023年11月金属丝生产计划',
        production_line: 'PL-19',
        line_name: '金属丝拉拔生产线',
        processes: [
          { process_id: 'P1501', process_name: '原料准备', equipment: ['退火炉EQ141', '酸洗槽EQ142'], duration: '2小时', operator: '范五十' },
          { process_id: 'P1502', process_name: '多道拉拔', equipment: ['拉丝机EQ143', '润滑系统EQ144'], duration: '4小时', operator: '彭五十一' },
          { process_id: 'P1503', process_name: '热处理', equipment: ['热处理炉EQ145', '冷却系统EQ146'], duration: '1小时', operator: '郎五十二' },
          { process_id: 'P1504', process_name: '检验包装', equipment: ['检验台EQ147', '绕线机EQ148'], duration: '0.5小时', operator: '鲁五十三' }
        ],
        batch_info: {
          batch_no: 'BATCH-20231103-001',
          planned_quantity: 300,
          actual_quantity: 300,
          start_date: '2023-10-28',
          end_date: '2023-11-03',
          status: '已完成'
        }
      }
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
    total_carbon_footprint: '86.45',
    breakdown: [
      { part_id: 'P01', part_name: '外购开关柜结构件', contribution: '2.12kg（2.5%）' },
      { part_id: 'P02', part_name: '外购铜排组件', contribution: '3.22kg（3.7%）' },
      { part_id: 'P03', part_name: '外购行程开关', contribution: '2.12kg（2.5%）' },
      { part_id: 'P04', part_name: '外购密封条', contribution: '73.66kg（85.2%）' },
      { part_id: 'P05', part_name: '外购橡胶垫', contribution: '2.12kg（2.5%）' },
      { part_id: 'P06', part_name: '外购20目不锈钢网', contribution: '3.21kg（3.7%）' }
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
  // 产品名称和编码校验：只有当输入为"高压开关柜"和"P014"时才显示数据
  if (query.value.productName !== '高压开关柜' || query.value.productCode !== 'P014') {
    ElMessage.warning('请输入正确的产品名称和编码组合：产品名称"高压开关柜"，产品编码"P014"')
    return false
  }
  
  // 批次信息校验：只有当输入为"4"时才显示数据
  if (query.value.batchInfo !== '4') {
    ElMessage.warning('请输入正确的批次信息：4')
    return false
  }
  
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

// 监听查询结果显示变化，初始化供应链数据
watch(showResults, (newVal) => {
  if (newVal) {
    nextTick(() => {
      filterSupplyChain()
      filterProduction()
    })
  }
})

// 分层供应链相关函数
const filterSupplyChain = () => {
  const allData = layerData.value.L2.supply_chain
  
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
  const allData = layerData.value.L2.supply_chain
  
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

// 获取生产状态样式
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

// L3组织生产层相关函数
const filterProduction = () => {
  const allData = layerData.value.L3.production_info
  
  // 为每个生产信息添加层级信息
  const productionWithLevel = allData.map(item => {
    let level = 'raw'
    if (item.factory === '总厂') {
      level = 'product'
    } else if (['结构厂', '开关厂', '喷涂厂'].includes(item.factory)) {
      level = 'component'
    }
    return { ...item, level }
  })
  
  switch (productionLevel.value) {
    case 'product':
      filteredProduction.value = productionWithLevel.filter(item => item.level === 'product')
      break
    case 'component':
      filteredProduction.value = productionWithLevel.filter(item => item.level === 'component')
      break
    case 'raw':
      filteredProduction.value = productionWithLevel.filter(item => item.level === 'raw')
      break
    default:
      filteredProduction.value = productionWithLevel
  }
}

const getProductionLevelTagType = (level) => {
  const types = {
    'product': 'primary',
    'component': 'success',
    'raw': 'warning'
  }
  return types[level] || 'info'
}

const getProductionLevelName = (level) => {
  const names = {
    'product': '产品层',
    'component': '零部件层',
    'raw': '原材料层'
  }
  return names[level] || level
}

const getStatusTagType = (status) => {
  const types = {
    '已完成': 'success',
    '进行中': 'warning',
    '待开始': 'info',
    '已暂停': 'danger',
    '已取消': 'danger'
  }
  return types[status] || 'info'
}

const handleProductionRowClick = (row) => {
  selectedProduction.value = row
}

const showProductionDetails = (row) => {
  selectedProduction.value = row
}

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
    productCode: 'P014',
    batchInfo: '',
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
            { value: 2.12, name: '外购开关柜结构件' },
            { value: 3.22, name: '外购铜排组件' },
            { value: 2.12, name: '外购行程开关' },
            { value: 73.66, name: '外购密封条' },
            { value: 2.12, name: '外购橡胶垫' },
            { value: 3.21, name: '外购20目不锈钢网' }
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

// L3组织生产层样式
.production-summary {
  margin-bottom: 20px;
  
  .production-filter {
    margin-bottom: 15px;
    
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
  
  .el-table {
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    
    :deep(.el-table__header-wrapper) {
      th {
        background: linear-gradient(135deg, #67C23A, #85CE61) !important;
        color: white !important;
        font-weight: 600;
        font-size: 14px;
      }
    }
    
    :deep(.el-table__body-wrapper) {
      .el-table__row {
        transition: all 0.3s ease;
        cursor: pointer;
        
        &:hover {
          background-color: #f0f9ff !important;
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(103, 194, 58, 0.2);
        }
        
        td {
          padding: 12px 8px;
          font-size: 13px;
          border-color: #e8f4ff;
        }
      }
    }
  }
}

.production-details {
  margin-top: 20px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
  
  .details-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px 20px;
    background: linear-gradient(135deg, #f5f7fa, #e4e7ed);
    border-bottom: 1px solid #ebeef5;
    
    h5 {
      margin: 0;
      color: #303133;
      font-size: 16px;
    }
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