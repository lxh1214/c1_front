<template>
  <div class="traceability-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="logo-section">
          <div class="logo-icon">
            <svg viewBox="0 0 24 24" width="24" height="24">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor"/>
              <path d="M2 17L12 22L22 17" fill="currentColor"/>
              <path d="M2 12L12 17L22 12" fill="currentColor"/>
            </svg>
          </div>
          <h1 class="title">碳足迹联盟链</h1>
        </div>
      </div>
    </div>
    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 左侧信息面板 -->
      <div class="left-panel">
        <!-- 区块链信息 -->
        <div class="info-card">
          <h3 class="card-title">区块链信息</h3>
          <div class="info-item">
            <span class="label">区块哈希:</span>
            <span class="value">{{ traceabilityData.blockHash }}</span>
          </div>
          <div class="info-item">
            <span class="label">区块块高:</span>
            <span class="value">{{ traceabilityData.blockHeight }}</span>
          </div>
          <div class="info-item">
            <span class="label">上链时间:</span>
            <span class="value">{{ traceabilityData.onChainTime }}</span>
          </div>
        </div>

        <!-- 交易信息 -->
        <div class="info-card">
          <h3 class="card-title">交易信息</h3>
          <div class="info-item">
            <span class="label">交易ID:</span>
            <span class="value">{{ traceabilityData.txId }}</span>
          </div>
          <div class="info-item">
            <span class="label">交易类型:</span>
            <span class="value">{{ traceabilityData.transactionType }}</span>
          </div>
          <div class="info-item">
            <span class="label">交易状态:</span>
            <span class="value status-success">{{ traceabilityData.transactionStatus }}</span>
          </div>
          <div class="info-item">
            <span class="label">交易发起时间:</span>
            <span class="value">{{ traceabilityData.onChainTime }}</span>
          </div>
        </div>

        <!-- 合约执行信息 -->
        <div class="info-card">
          <h3 class="card-title">合约执行信息</h3>
          <div class="info-item">
            <span class="label">合约执行结果码:</span>
            <span class="value status-ok">OK</span>
          </div>
          <div class="info-item">
            <span class="label">合约调用方法:</span>
            <span class="value">{{ traceabilityData.contractMethod }}</span>
          </div>
          <div class="info-item">
            <span class="label">合约读写集哈希:</span>
            <span class="value">{{ traceabilityData.readWriteSetHash }}</span>
          </div>
        </div>
      </div>

      <!-- 右侧信息面板 -->
      <div class="right-panel">
        <!-- 产品信息 -->
        <div class="info-card">
          <h3 class="card-title">产品信息</h3>
          <div class="product-info">
            <div class="product-image">
              <svg viewBox="0 0 100 100" width="60" height="60">
                <circle cx="50" cy="50" r="40" fill="#e0e0e0" stroke="#ccc" stroke-width="2"/>
                <text x="50" y="55" text-anchor="middle" font-size="12" fill="#666">产品</text>
              </svg>
            </div>
            <div class="product-details">
              <div class="info-item">
                <span class="label">Product Name:</span>
                <span class="value">{{ traceabilityData.data?.productName }}</span>
              </div>
              <div class="info-item">
                <span class="label">规格型号:</span>
                <span class="value">{{ traceabilityData.data?.specificationModel }}</span>
              </div>
              <div class="info-item">
                <span class="label">声明单位:</span>
                <span class="value">{{ traceabilityData.data?.declaredUnit }}</span>
              </div>
              <div class="info-item">
                <span class="label">系统边界:</span>
                <span class="value">{{ traceabilityData.data?.systemBoundary }}</span>
              </div>
              <div class="info-item">
                <span class="label">核算周期:</span>
                <span class="value">{{ traceabilityData.data?.accountingPeriod }}</span>
              </div>
              <div class="info-item">
                <span class="label">产品碳足迹:</span>
                <span class="value highlight">{{ traceabilityData.data?.carbonFootprint }}kgCO2e (每声明单位)</span>
              </div>
            </div>
          </div>

          <!-- 外购件列表（仅zongchang用户显示） -->
          <div v-if="userType === 'zongchang' && traceabilityData.data?.supplierData?.length" class="supplier-list">
            <h4 class="supplier-title">外购件存证信息</h4>
            <div class="supplier-items">
              <div 
                v-for="(supplier, index) in traceabilityData.data.supplierData" 
                :key="index"
                class="supplier-item"
                @click="viewSupplierDetail(supplier)"
              >
                <div class="supplier-info">
                  <span class="supplier-name">{{ supplier.supplierName }}</span>
                  <span class="material-name">{{ supplier.materialName }}</span>
                </div>
                <div class="supplier-pcf">
                  <span class="pcf-value">{{ supplier.pcfValue }}</span>
                  <span class="pcf-unit">{{ supplier.pcfUnit }}</span>
                </div>
                <div class="supplier-arrow">
                  <svg viewBox="0 0 24 24" width="16" height="16">
                    <path d="M8.59 16.59L13.17 12L8.59 7.41L10 6L16 12L10 18L8.59 16.59Z" fill="currentColor"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 企业信息 -->
        <div class="info-card">
          <h3 class="card-title">企业信息</h3>
          <div class="info-item">
            <span class="label">Enterprise Name:</span>
            <span class="value">{{ traceabilityData.data?.enterpriseName }}</span>
          </div>
          <div class="info-item">
            <span class="label">统一社会信用码:</span>
            <span class="value">{{ traceabilityData.data?.socialCreditCode }}</span>
          </div>
        </div>

        <!-- 认证信息 -->
        <div class="info-card">
          <h3 class="card-title">认证信息</h3>
          <div class="certification-info">
            <div class="cert-logo">
              <span class="cert-text">CTI</span>
            </div>
            <div class="cert-details">
              <div class="info-item">
                <span class="label">认证名称:</span>
                <span class="value">{{ traceabilityData.data?.certificationName }}</span>
              </div>
              <div class="info-item">
                <span class="label">认证机构:</span>
                <span class="value">{{ traceabilityData.data?.certificationBody }}</span>
              </div>
              <div class="info-item">
                <span class="label">认证编号:</span>
                <span class="value">{{ traceabilityData.data?.certificationNumber }}</span>
              </div>
              <div class="info-item">
                <span class="label">认证时间:</span>
                <span class="value">{{ traceabilityData.data?.certificationDate }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 供应商详情弹窗 -->
    <el-dialog
      v-model="supplierDialogVisible"
      title="供应商存证详情"
      width="80%"
      :before-close="handleSupplierDialogClose"
    >
      <div v-if="selectedSupplier" class="supplier-detail">
        <div class="supplier-header">
          <h3>{{ selectedSupplier.supplierName }}</h3>
          <p>{{ selectedSupplier.materialName }}</p>
        </div>
        <div class="supplier-content">
          <div class="supplier-info-grid">
            <div class="info-item">
              <span class="label">供应商ID:</span>
              <span class="value">{{ selectedSupplier.supplierId }}</span>
            </div>
            <div class="info-item">
              <span class="label">物料ID:</span>
              <span class="value">{{ selectedSupplier.materialId }}</span>
            </div>
            <div class="info-item">
              <span class="label">PCF值:</span>
              <span class="value">{{ selectedSupplier.pcfValue }}</span>
            </div>
            <div class="info-item">
              <span class="label">PCF单位:</span>
              <span class="value">{{ selectedSupplier.pcfUnit }}</span>
            </div>
            <div class="info-item">
              <span class="label">认证信息:</span>
              <span class="value">{{ selectedSupplier.certificationInfo }}</span>
            </div>
            <div class="info-item">
              <span class="label">Fabric2存证ID:</span>
              <span class="value">{{ selectedSupplier.fabric2TxId }}</span>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { queryCarbonFootprintFromBlockchain, querySupplierDataFromFabric2, type BlockchainTraceabilityRecord, type SupplierData } from '@/api/modules/carbonTraceability';
import { useUserStore } from '@/stores/modules/user';

const route = useRoute();
const userStore = useUserStore();

// 响应式数据
const traceabilityData = ref<BlockchainTraceabilityRecord>({
  txId: '',
  blockHash: '',
  blockHeight: 0,
  onChainTime: '',
  transactionType: '',
  transactionStatus: '',
  contractMethod: '',
  readWriteSetHash: '',
  data: {
    projectId: '',
    productId: '',
    productName: '',
    specificationModel: '',
    declaredUnit: '',
    systemBoundary: '',
    accountingPeriod: '',
    carbonFootprint: '',
    enterpriseName: '',
    socialCreditCode: '',
    certificationName: '',
    certificationBody: '',
    certificationNumber: '',
    certificationDate: '',
    sourceAnalysis: '',
    productionEmissions: '',
    allocationParams: '',
    emissionFactors: '',
    calculationResult: '',
    userName: '',
    userType: ''
  }
});

const userType = ref<string>('');
const supplierDialogVisible = ref(false);
const selectedSupplier = ref<SupplierData | null>(null);

// 获取用户类型
const getUserType = () => {
  const userInfo = userStore.userInfo;
  if (userInfo && userInfo.userName) {
    userType.value = userInfo.userName;
  }
};

// 加载溯源数据
const loadTraceabilityData = async () => {
  try {
    const txId = route.query.txId as string;
    if (!txId) {
      ElMessage.error('缺少交易ID参数');
      return;
    }

    const response = await queryCarbonFootprintFromBlockchain({
      txId,
      userType: userType.value
    });

    if (response.code === 200) {
      traceabilityData.value = response.data;
    } else {
      ElMessage.error(response.msg || '加载溯源数据失败');
    }
  } catch (error) {
    console.error('加载溯源数据失败:', error);
    ElMessage.error('加载溯源数据失败');
  }
};

// 查看供应商详情
const viewSupplierDetail = async (supplier: SupplierData) => {
  try {
    if (!supplier.fabric2TxId) {
      ElMessage.warning('该供应商没有存证ID');
      return;
    }

    const response = await querySupplierDataFromFabric2({
      txId: supplier.fabric2TxId
    });

    if (response.code === 200) {
      selectedSupplier.value = supplier;
      supplierDialogVisible.value = true;
    } else {
      ElMessage.error(response.msg || '加载供应商详情失败');
    }
  } catch (error) {
    console.error('加载供应商详情失败:', error);
    ElMessage.error('加载供应商详情失败');
  }
};

// 关闭供应商详情弹窗
const handleSupplierDialogClose = () => {
  supplierDialogVisible.value = false;
  selectedSupplier.value = null;
};

// 组件挂载时执行
onMounted(() => {
  getUserType();
  loadTraceabilityData();
});
</script>

<style lang="scss" scoped>
.traceability-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
}

.page-header {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  padding: 20px;

  .header-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .logo-section {
    display: flex;
    align-items: center;
    gap: 12px;

    .logo-icon {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .title {
      font-size: 24px;
      font-weight: 600;
      color: #2c3e50;
      margin: 0;
    }
  }
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.left-panel,
.right-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  }

  .card-title {
    font-size: 18px;
    font-weight: 600;
    color: #2c3e50;
    margin: 0 0 20px 0;
    padding-bottom: 12px;
    border-bottom: 2px solid #e9ecef;
  }
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f8f9fa;

  &:last-child {
    border-bottom: none;
  }

  .label {
    font-weight: 500;
    color: #6c757d;
    min-width: 120px;
  }

  .value {
    color: #2c3e50;
    font-weight: 500;
    text-align: right;
    word-break: break-all;

    &.highlight {
      color: #e74c3c;
      font-weight: 600;
    }

    &.status-success {
      color: #27ae60;
      font-weight: 600;
    }

    &.status-ok {
      color: #27ae60;
      font-weight: 600;
    }
  }
}

.product-info {
  display: flex;
  gap: 20px;
  align-items: flex-start;

  .product-image {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .product-details {
    flex: 1;
  }
}

.supplier-list {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e9ecef;

  .supplier-title {
    font-size: 16px;
    font-weight: 600;
    color: #2c3e50;
    margin: 0 0 16px 0;
  }

  .supplier-items {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .supplier-item {
    display: flex;
    align-items: center;
    padding: 16px;
    background: #f8f9fa;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: #e9ecef;
      transform: translateX(4px);
    }

    .supplier-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;

      .supplier-name {
        font-weight: 600;
        color: #2c3e50;
      }

      .material-name {
        font-size: 14px;
        color: #6c757d;
      }
    }

    .supplier-pcf {
      display: flex;
      flex-direction: column;
      align-items: center;
      margin: 0 16px;

      .pcf-value {
        font-weight: 600;
        color: #e74c3c;
      }

      .pcf-unit {
        font-size: 12px;
        color: #6c757d;
      }
    }

    .supplier-arrow {
      color: #6c757d;
    }
  }
}

.certification-info {
  display: flex;
  gap: 20px;
  align-items: flex-start;

  .cert-logo {
    width: 60px;
    height: 60px;
    background: #2c3e50;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    .cert-text {
      color: white;
      font-weight: 600;
      font-size: 14px;
    }
  }

  .cert-details {
    flex: 1;
  }
}

.supplier-detail {
  .supplier-header {
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #e9ecef;

    h3 {
      font-size: 20px;
      font-weight: 600;
      color: #2c3e50;
      margin: 0 0 8px 0;
    }

    p {
      color: #6c757d;
      margin: 0;
    }
  }

  .supplier-content {
    .supplier-info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;

      .info-item {
        padding: 12px;
        background: #f8f9fa;
        border-radius: 8px;
        display: flex;
        flex-direction: column;
        gap: 4px;

        .label {
          font-size: 14px;
          color: #6c757d;
          min-width: auto;
        }

        .value {
          font-weight: 600;
          color: #2c3e50;
          text-align: left;
          word-break: break-all;
        }
      }
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .traceability-container {
    padding: 10px;
  }

  .page-header {
    padding: 16px;

    .title {
      font-size: 20px;
    }
  }

  .info-card {
    padding: 16px;
  }

  .product-info {
    flex-direction: column;
    gap: 16px;
  }

  .certification-info {
    flex-direction: column;
    gap: 16px;
  }

  .supplier-detail .supplier-info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
