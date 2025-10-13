<template>
  <div class="key-management-page">
    <div class="page-header">
      <h2>密钥管理中心</h2>
      <p class="page-description">
        管理系统中所有用户的RSA密钥对，确保PCF数据的安全性和可信度
      </p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-section">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon">
                <el-icon size="24" color="#409EFF">
                  <Key />
                </el-icon>
              </div>
              <div class="stats-info">
                <div class="stats-number">{{ totalKeys }}</div>
                <div class="stats-label">总密钥对数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon">
                <el-icon size="24" color="#67C23A">
                  <User />
                </el-icon>
              </div>
              <div class="stats-info">
                <div class="stats-number">{{ activeUsers }}</div>
                <div class="stats-label">活跃用户数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon">
                <el-icon size="24" color="#E6A23C">
                  <Calendar />
                </el-icon>
              </div>
              <div class="stats-info">
                <div class="stats-number">{{ todayGenerated }}</div>
                <div class="stats-label">今日生成</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stats-card">
            <div class="stats-content">
              <div class="stats-icon">
                <el-icon size="24" color="#F56C6C">
                  <Lock />
                </el-icon>
              </div>
              <div class="stats-info">
                <div class="stats-number">RSA-2048</div>
                <div class="stats-label">加密强度</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 功能区域 -->
    <div class="function-section">
      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="公钥管理" name="publicKeys">
          <PublicKeyManager ref="publicKeyManagerRef" @update:stats="updateStats" />
        </el-tab-pane>
        
        <el-tab-pane label="密钥生成" name="keyGeneration">
          <div class="key-generation-panel">
            <el-card>
              <template #header>
                <div class="card-header">
                  <span>为用户生成密钥对</span>
                </div>
              </template>
              
              <div class="generation-form">
                <el-form :model="generationForm" label-width="100px">
                  <el-form-item label="用户ID">
                    <el-input-number 
                      v-model="generationForm.userId" 
                      :min="1" 
                      placeholder="请输入用户ID"
                      style="width: 200px;"
                    />
                  </el-form-item>
                  <el-form-item>
                    <el-button 
                      type="primary" 
                      @click="generateKeyPairForUser"
                      :loading="generationLoading"
                    >
                      {{ generationLoading ? '正在生成...' : '生成密钥对' }}
                    </el-button>
                  </el-form-item>
                </el-form>
              </div>
            </el-card>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="系统设置" name="settings">
          <div class="settings-panel">
            <el-card>
              <template #header>
                <div class="card-header">
                  <span>密钥管理设置</span>
                </div>
              </template>
              
              <el-form label-width="150px">
                <el-form-item label="密钥长度">
                  <el-select v-model="settings.keyLength" disabled>
                    <el-option label="2048 位" value="2048" />
                  </el-select>
                  <div class="form-tip">当前系统使用 RSA-2048 位密钥，提供高强度加密</div>
                </el-form-item>
                
                <el-form-item label="自动备份">
                  <el-switch v-model="settings.autoBackup" />
                  <div class="form-tip">启用后将自动备份密钥对信息</div>
                </el-form-item>
                
                <el-form-item label="访问权限">
                  <el-radio-group v-model="settings.accessControl">
                    <el-radio label="strict">严格模式（仅链主企业）</el-radio>
                    <el-radio label="normal" disabled>普通模式</el-radio>
                  </el-radio-group>
                  <div class="form-tip">当前为严格模式，只有链主企业可以管理公钥</div>
                </el-form-item>
              </el-form>
            </el-card>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { Key, User, Calendar, Lock } from "@element-plus/icons-vue";
import PublicKeyManager from "@/components/PublicKeyManager.vue";
import axios from "axios";

// 组件引用
const publicKeyManagerRef = ref<InstanceType<typeof PublicKeyManager> | null>(null);

// 状态管理
const activeTab = ref("publicKeys");
const generationLoading = ref(false);
const totalKeys = ref(0);
const activeUsers = ref(0);
const todayGenerated = ref(0);

// 表单数据
const generationForm = ref({
  userId: undefined as number | undefined
});

const settings = ref({
  keyLength: "2048",
  autoBackup: true,
  accessControl: "strict"
});

const baseUrl = import.meta.env.VITE_BASE_URL;

// 为指定用户生成密钥对
const generateKeyPairForUser = async () => {
  if (!generationForm.value.userId) {
    ElMessage.warning("请输入用户ID");
    return;
  }

  generationLoading.value = true;
  
  try {
    const response = await axios.post(
      `${baseUrl}/api/carbon/generateRSAKeyPair`,
      {
        userId: generationForm.value.userId
      }
    );

    if (response.data && response.data.code === 200) {
      ElMessage.success("密钥对生成成功！");
      
      // 刷新公钥列表
      if (publicKeyManagerRef.value) {
        publicKeyManagerRef.value.loadAllPublicKeys();
      }
      
      // 更新统计数据
      updateStats();
      
      // 清空表单
      generationForm.value.userId = undefined;
    } else {
      ElMessage.error(response.data?.msg || "密钥对生成失败");
    }
  } catch (error: any) {
    console.error("生成密钥对失败:", error);
    if (error.response?.status === 400) {
      ElMessage.error("用户不存在或参数错误");
    } else {
      ElMessage.error("生成密钥对失败，请稍后重试");
    }
  } finally {
    generationLoading.value = false;
  }
};

// 更新统计数据
const updateStats = async () => {
  try {
    if (publicKeyManagerRef.value && publicKeyManagerRef.value.publicKeys) {
      const keys = publicKeyManagerRef.value.publicKeys;
      totalKeys.value = keys.length;
      
      // 计算活跃用户数（有密钥对的用户）
      const uniqueUsers = new Set(keys.map(key => key.userId));
      activeUsers.value = uniqueUsers.size;
      
      // 计算今日生成的密钥对数量
      const today = new Date().toISOString().split('T')[0];
      todayGenerated.value = keys.filter(key => 
        key.createdAt.startsWith(today)
      ).length;
    }
  } catch (error) {
    console.error("更新统计数据失败:", error);
  }
};

// 组件挂载时初始化
onMounted(() => {
  // 延迟更新统计数据，等待子组件加载完成
  setTimeout(() => {
    updateStats();
  }, 1000);
});
</script>

<style scoped>
.key-management-page {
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

.stats-section {
  margin-bottom: 24px;
}

.stats-card {
  height: 100px;
}

.stats-content {
  display: flex;
  align-items: center;
  height: 100%;
}

.stats-icon {
  margin-right: 16px;
  padding: 12px;
  border-radius: 8px;
  background-color: #f0f9ff;
}

.stats-info {
  flex: 1;
}

.stats-number {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  line-height: 1;
  margin-bottom: 4px;
}

.stats-label {
  font-size: 14px;
  color: #909399;
}

.function-section {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.key-generation-panel,
.settings-panel {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.generation-form {
  max-width: 500px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

:deep(.el-tabs__header) {
  margin: 0;
  background-color: #fafafa;
}

:deep(.el-tabs__content) {
  padding: 0;
}

:deep(.el-card__body) {
  padding: 20px;
}
</style>