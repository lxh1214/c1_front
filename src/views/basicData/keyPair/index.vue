<template>
  <div class="key-pair-page">
    <div class="page-header">
      <h2>密钥对管理</h2>
      <p class="page-description">
        管理您的RSA密钥对，用于PCF数据的数字签名和身份验证
      </p>
    </div>

    <!-- 密钥对状态卡片 -->
    <div class="status-section">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-card class="status-card">
            <div class="status-content">
              <div class="status-icon">
                <el-icon size="32" :color="keyPairExists ? '#67C23A' : '#F56C6C'">
                  <Key />
                </el-icon>
              </div>
              <div class="status-info">
                <div class="status-title">密钥对状态</div>
                <div class="status-value" :class="keyPairExists ? 'success' : 'danger'">
                  {{ keyPairExists ? '已生成' : '未生成' }}
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="status-card">
            <div class="status-content">
              <div class="status-icon">
                <el-icon size="32" color="#409EFF">
                  <Lock />
                </el-icon>
              </div>
              <div class="status-info">
                <div class="status-title">加密强度</div>
                <div class="status-value">RSA-2048</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card class="status-card">
            <div class="status-content">
              <div class="status-icon">
                <el-icon size="32" color="#E6A23C">
                  <Calendar />
                </el-icon>
              </div>
              <div class="status-info">
                <div class="status-title">创建时间</div>
                <div class="status-value">{{ createdAt || '未创建' }}</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 密钥对管理区域 -->
    <div class="management-section">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>密钥对管理</span>
            <div class="header-actions">
              <el-button 
                type="primary" 
                icon="Refresh" 
                @click="refreshKeyPair"
                :loading="loading"
              >
                刷新状态
              </el-button>
            </div>
          </div>
        </template>

        <SimpleKeyPairGenerator 
          ref="keyPairGeneratorRef"
          :userId="currentUserId"
          :autoLoad="true"
          @key-pair-generated="handleKeyPairGenerated"
          @key-pair-loaded="handleKeyPairLoaded"
        />
      </el-card>
    </div>

    <!-- 使用说明 -->
    <div class="help-section">
      <el-card>
        <template #header>
          <div class="card-header">
            <el-icon><QuestionFilled /></el-icon>
            <span>使用说明</span>
          </div>
        </template>
        
        <div class="help-content">
          <el-steps :active="keyPairExists ? 3 : 1" finish-status="success">
            <el-step title="生成密钥对" description="点击生成按钮创建您的RSA密钥对" />
            <el-step title="保存公钥" description="系统自动保存您的公钥用于验证" />
            <el-step title="开始使用" description="现在可以进行PCF数据的数字签名了" />
          </el-steps>
          
          <div class="help-tips">
            <el-alert
              title="重要提示"
              type="info"
              :closable="false"
              show-icon
            >
              <ul>
                <li>密钥对用于确保PCF数据的安全性和可信度</li>
                <li>私钥由系统安全保管，公钥用于验证您的数字签名</li>
                <li>每个用户只能拥有一个密钥对，重新生成将覆盖原有密钥</li>
                <li>如有疑问，请联系系统管理员</li>
              </ul>
            </el-alert>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { Key, Lock, Calendar, QuestionFilled } from "@element-plus/icons-vue";
import SimpleKeyPairGenerator from "@/components/SimpleKeyPairGenerator.vue";

// 组件引用
const keyPairGeneratorRef = ref<InstanceType<typeof SimpleKeyPairGenerator> | null>(null);

// 状态管理
const loading = ref(false);
const keyPairExists = ref(false);
const createdAt = ref("");
const currentUserId = ref(0);

// 获取当前用户信息
const getCurrentUser = () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    currentUserId.value = Number(userInfo.id) || 0;
    return userInfo;
  } catch (error) {
    console.error("获取用户信息失败:", error);
    ElMessage.error("获取用户信息失败，请重新登录");
    return {};
  }
};

// 刷新密钥对状态
const refreshKeyPair = async () => {
  loading.value = true;
  try {
    if (keyPairGeneratorRef.value) {
      await keyPairGeneratorRef.value.checkExistingKeyPair();
    }
  } catch (error) {
    console.error("刷新密钥对状态失败:", error);
  } finally {
    loading.value = false;
  }
};

// 处理密钥对生成成功
const handleKeyPairGenerated = (success: boolean, data?: any) => {
  if (success && data) {
    keyPairExists.value = true;
    createdAt.value = data.createdAt ? formatDate(data.createdAt) : '';
    ElMessage.success("密钥对生成成功！");
  }
};

// 处理密钥对加载成功
const handleKeyPairLoaded = (data: any) => {
  keyPairExists.value = true;
  createdAt.value = data.createdAt ? formatDate(data.createdAt) : '';
};

// 格式化日期
const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  } catch (error) {
    return dateString;
  }
};

// 组件挂载时初始化
onMounted(() => {
  getCurrentUser();
});
</script>

<style scoped>
.key-pair-page {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.page-header {
  margin-bottom: 24px;
}

.page-header h2 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.page-description {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.status-section {
  margin-bottom: 24px;
}

.status-card {
  height: 120px;
}

.status-content {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 16px;
}

.status-icon {
  margin-right: 16px;
  padding: 16px;
  border-radius: 12px;
  background-color: #f0f9ff;
}

.status-info {
  flex: 1;
}

.status-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.status-value {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.status-value.success {
  color: #67C23A;
}

.status-value.danger {
  color: #F56C6C;
}

.management-section {
  margin-bottom: 24px;
}

.help-section {
  margin-bottom: 24px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.help-content {
  padding: 20px 0;
}

.help-tips {
  margin-top: 24px;
}

.help-tips ul {
  margin: 8px 0 0 0;
  padding-left: 20px;
}

.help-tips li {
  margin-bottom: 8px;
  color: #606266;
  line-height: 1.5;
}

:deep(.el-steps) {
  margin-bottom: 24px;
}

:deep(.el-card__body) {
  padding: 20px;
}

:deep(.el-alert__content) {
  line-height: 1.6;
}

@media (max-width: 768px) {
  .key-pair-page {
    padding: 16px;
  }
  
  .status-section .el-col {
    margin-bottom: 16px;
  }
  
  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>