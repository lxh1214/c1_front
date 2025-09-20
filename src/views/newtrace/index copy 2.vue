<template>
  <div class="carbon-trace-container">
    <!-- 产品碳足迹追溯系统内容 -->
    <header class="page-header">
      <h1>产品碳足迹追溯</h1>
      <p>输入批次号，查询产品全生命周期的碳足迹数据及相关生产信息</p>
    </header>
    
    <main class="main-content">
      <!-- 批次查询区域 -->
      <div class="query-section hoverable-card">
        <h2>批次查询</h2>
        <p class="query-hint">请输入产品批次号进行碳足迹追溯</p>
        <div class="query-form">
          <input 
            type="text" 
            v-model="batchNumber" 
            placeholder="例如：B20230615001"
            class="batch-input hoverable-input"
          >
          <button @click="searchBatch" class="search-btn hoverable-btn">查询</button>
          <button @click="resetSearch" class="reset-btn hoverable-btn">重置</button>
        </div>
      </div>
      
      <!-- 权限选择器 -->
      <div class="permission-selector hoverable-card">
        <span>权限视图:</span>
        <div class="role-buttons">
          <button 
            v-for="role in roles" 
            :key="role"
            @click="currentRole = role"
            :class="{ active: currentRole === role }"
            class="hoverable-btn"
          >
            {{ roleLabels[role] }}
          </button>
        </div>
      </div>
      
      <!-- 结果展示区域 -->
      <div v-if="showResults" class="results-section hoverable-card">
        <!-- 碳足迹概览 -->
        <div class="carbon-overview">
          <h2>碳足迹概览</h2>
          <div class="stats-cards">
            <div class="stat-card hoverable-card" v-for="(stat, index) in stats" :key="index">
              <p>{{ stat.label }}</p>
              <h3>{{ stat.value }} kg CO₂e</h3>
              <div class="trend" :class="stat.trend">
                <i :class="stat.trendIcon"></i> {{ stat.change }}%
              </div>
            </div>
          </div>
        </div>
        
        <!-- 详细数据区域 -->
        <div class="detailed-data">
          <div v-if="hasPermission(['admin', 'manager', 'operator', 'supplier'])" class="data-section hoverable-card">
            <h2>产品基本信息</h2>
            <!-- 产品信息表格 -->
          </div>
          
          <div v-if="hasPermission(['admin', 'manager', 'operator'])" class="data-section hoverable-card">
            <h2>产线数据</h2>
            <!-- 产线数据表格 -->
          </div>
          
          <div v-if="hasPermission(['admin', 'manager', 'supplier'])" class="data-section hoverable-card">
            <h2>原材料数据</h2>
            <!-- 原材料数据表格 -->
          </div>
          
          <div v-if="hasPermission(['admin', 'manager'])" class="data-section hoverable-card">
            <h2>碳减排建议</h2>
            <!-- 建议列表 -->
          </div>
        </div>
      </div>
      
      <!-- 无结果状态 -->
      <div v-else class="no-results hoverable-card">
        <div class="empty-state">
          <i class="fa fa-search empty-icon"></i>
          <p>请输入批次号查询碳足迹数据</p>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import {ref} from 'vue';

// 批次号查询相关
const batchNumber = ref('');
const showResults = ref(false);

// 碳足迹数据
const stats = ref([
  { label: '总碳足迹', value: 246.8, trend: 'up', trendIcon: 'fa fa-arrow-up', change: 3.2 },
  { label: '生产阶段碳排放', value: 128.5, trend: 'down', trendIcon: 'fa fa-arrow-down', change: 1.8 },
  { label: '运输阶段碳排放', value: 42.3, trend: 'up', trendIcon: 'fa fa-arrow-up', change: 5.7 },
  { label: '原材料碳排放', value: 76.0, trend: 'down', trendIcon: 'fa fa-arrow-down', change: 2.4 }
]);

// 权限相关
const roles = ref(['auditor', 'producer', 'supplier', 'consumer']);
const roleLabels = ref({
  'auditor': '审计人员',
  'producer': '生产者',
  'supplier': '供应商',
  'consumer': '消费者'
});
const currentRole = ref('auditor');

// 权限检查方法
const hasPermission = (allowedRoles) => {
  return allowedRoles.includes(currentRole.value);
};

// 查询批次号
const searchBatch = () => {
  if (batchNumber.value.trim()) {
    showResults.value = true;
  }
};

// 重置查询
const resetSearch = () => {
  batchNumber.value = '';
  showResults.value = false;
};
</script>

<style scoped>
/* 基础样式 */
.carbon-trace-container {
  font-family: 'Inter', sans-serif;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  color: #172B4D;
}

.page-header {
  margin-bottom: 30px;
  text-align: center;
}

.page-header h1 {
  font-size: 28px;
  font-weight: 600;
  color: #179372;
}

/* 悬浮效果类 */
.hoverable-card {
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.hoverable-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 15px rgba(0,0,0,0.1);
}

.hoverable-btn {
  transition: all 0.2s ease;
}

.hoverable-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}

.hoverable-input {
  transition: all 0.3s ease;
}

.hoverable-input:focus {
  border-color: #165DFF;
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.2);
}

/* 查询区域样式 */
.query-section {
  background: white;
  padding: 25px;
  border-radius: 12px;
  margin-bottom: 25px;
}

.query-section h2 {
  font-size: 20px;
  margin-bottom: 8px;
  color: #172B4D;
}

.query-hint {
  color: #666;
  font-size: 14px;
  margin-bottom: 15px;
}

.query-form {
  display: flex;
  gap: 12px;
  margin-top: 15px;
}

.batch-input {
  flex: 1;
  padding: 10px 15px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
}

.search-btn {
  background: #165DFF;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
}

.reset-btn {
  background: white;
  color: #666;
  border: 1px solid #e0e0e0;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
}

/* 权限选择器样式 */
.permission-selector {
  margin-bottom: 25px;
  display: flex;
  align-items: center;
  gap: 15px;
  background: white;
  padding: 20px;
  border-radius: 12px;
}

.permission-selector span {
  font-weight: 500;
}

.role-buttons {
  display: flex;
  gap: 8px;
}

.role-buttons button {
  padding: 8px 16px;
  border: 1px solid #e0e0e0;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.role-buttons button.active {
  background: #165DFF;
  color: white;
  border-color: #165DFF;
}

/* 结果区域样式 */
.results-section {
  background: white;
  padding: 25px;
  border-radius: 12px;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.stat-card {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 10px;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: #165DFF;
}

.stat-card p {
  color: #666;
  font-size: 14px;
  margin-bottom: 5px;
}

.stat-card h3 {
  font-size: 24px;
  margin: 10px 0;
  color: #172B4D;
}

.trend {
  display: flex;
  align-items: center;
  font-size: 14px;
}

.trend i {
  margin-right: 5px;
}

.trend.up {
  color: #FF5630;
}

.trend.down {
  color: #36B37E;
}

.detailed-data {
  margin-top: 30px;
}

.data-section {
  margin-bottom: 25px;
  padding: 20px;
  background: white;
  border-radius: 10px;
}

.data-section h2 {
  font-size: 18px;
  margin-bottom: 15px;
  color: #172B4D;
}

/* 无结果状态 */
.no-results {
  text-align: center;
  padding: 50px;
  background: white;
  border-radius: 12px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-icon {
  font-size: 40px;
  color: #165DFF;
  margin-bottom: 15px;
}

.no-results p {
  color: #666;
  font-size: 16px;
}

/* 动画效果 */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.results-section {
  animation: fadeIn 0.5s ease-out;
}

.stat-card {
  animation: fadeIn 0.5s ease-out;
  animation-fill-mode: both;
}

.stat-card:nth-child(1) { animation-delay: 0.1s; }
.stat-card:nth-child(2) { animation-delay: 0.2s; }
.stat-card:nth-child(3) { animation-delay: 0.3s; }
.stat-card:nth-child(4) { animation-delay: 0.4s; }
</style>