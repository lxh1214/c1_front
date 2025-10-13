<template>
  <div class="public-key-manager">
    <div class="header-section">
      <h3>公钥管理中心</h3>
      <p class="description">作为链主企业，您可以查看和管理所有用户的公钥信息</p>
    </div>
    
    <div class="action-section">
      <el-button 
        type="primary" 
        icon="Refresh" 
        @click="loadAllPublicKeys"
        :loading="loading"
      >
        刷新公钥列表
      </el-button>
      <el-button 
        type="success" 
        icon="Download" 
        @click="exportPublicKeys"
        :disabled="publicKeys.length === 0"
      >
        导出公钥
      </el-button>
    </div>

    <div class="table-section">
      <el-table 
        :data="publicKeys" 
        v-loading="loading"
        style="width: 100%"
        :default-sort="{ prop: 'createdAt', order: 'descending' }"
      >
        <el-table-column prop="id" label="密钥ID" width="80" />
        <el-table-column prop="userId" label="用户ID" width="100" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="companyName" label="企业名称" width="150" />
        <el-table-column 
          prop="publicKey" 
          label="公钥" 
          min-width="300"
          show-overflow-tooltip
        >
          <template #default="scope">
            <div class="public-key-cell">
              <code class="public-key-preview">
                {{ scope.row.publicKey.substring(0, 60) }}...
              </code>
            </div>
          </template>
        </el-table-column>
        <el-table-column 
          prop="createdAt" 
          label="创建时间" 
          width="160"
          sortable
        />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button 
              size="small" 
              type="primary" 
              @click="viewPublicKey(scope.row)"
            >
              查看完整公钥
            </el-button>
            <el-button 
              size="small" 
              type="success" 
              @click="copyPublicKey(scope.row.publicKey)"
            >
              复制
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 公钥详情对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      title="公钥详情" 
      width="60%"
      :before-close="handleClose"
    >
      <div v-if="selectedKeyPair">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="密钥ID">{{ selectedKeyPair.id }}</el-descriptions-item>
          <el-descriptions-item label="用户ID">{{ selectedKeyPair.userId }}</el-descriptions-item>
          <el-descriptions-item label="用户名">{{ selectedKeyPair.username || '未知' }}</el-descriptions-item>
          <el-descriptions-item label="企业名称">{{ selectedKeyPair.companyName || '未知' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ selectedKeyPair.createdAt }}</el-descriptions-item>
        </el-descriptions>
        
        <div style="margin-top: 20px;">
          <label style="font-weight: bold; margin-bottom: 8px; display: block;">完整公钥:</label>
          <el-input
            v-model="selectedKeyPair.publicKey"
            type="textarea"
            :rows="8"
            readonly
            style="font-family: monospace; font-size: 12px;"
          />
        </div>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">关闭</el-button>
          <el-button 
            type="primary" 
            @click="copyPublicKey(selectedKeyPair?.publicKey || '')"
          >
            复制公钥
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import axios from "axios";

interface PublicKeyInfo {
  id: number;
  userId: number;
  username?: string;
  companyName?: string;
  publicKey: string;
  createdAt: string;
  message: string;
}

// 状态管理
const loading = ref(false);
const publicKeys = ref<PublicKeyInfo[]>([]);
const dialogVisible = ref(false);
const selectedKeyPair = ref<PublicKeyInfo | null>(null);

const baseUrl = import.meta.env.VITE_BASE_URL;

// 获取所有公钥
const loadAllPublicKeys = async () => {
  loading.value = true;
  
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const currentUserId = Number(userInfo.id) || 0;
    
    const response = await axios.get(
      `${baseUrl}/api/carbon/getAllPublicKeys`,
      {
        params: {
          requestUserId: currentUserId
        }
      }
    );

    if (response.data && response.data.code === 200) {
      publicKeys.value = response.data.data || [];
      ElMessage.success(`成功加载 ${publicKeys.value.length} 个公钥`);
    } else {
      const errorMsg = response.data.msg || "获取公钥列表失败";
      ElMessage.error(errorMsg);
    }
  } catch (error: any) {
    console.error("获取公钥列表出错:", error);
    if (error.response?.status === 403) {
      ElMessage.error("权限不足：只有链主企业可以查看所有公钥");
    } else {
      ElMessage.error("获取公钥列表失败，请检查网络连接");
    }
  } finally {
    loading.value = false;
  }
};

// 查看公钥详情
const viewPublicKey = (keyPair: PublicKeyInfo) => {
  selectedKeyPair.value = keyPair;
  dialogVisible.value = true;
};

// 复制公钥
const copyPublicKey = async (publicKey: string) => {
  try {
    await navigator.clipboard.writeText(publicKey);
    ElMessage.success("公钥已复制到剪贴板");
  } catch (error) {
    console.error("复制失败:", error);
    ElMessage.error("复制失败，请手动选择复制");
  }
};

// 导出公钥
const exportPublicKeys = () => {
  try {
    const exportData = publicKeys.value.map(key => ({
      用户ID: key.userId,
      用户名: key.username || '未知',
      企业名称: key.companyName || '未知',
      公钥: key.publicKey,
      创建时间: key.createdAt
    }));
    
    const jsonStr = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `public_keys_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    ElMessage.success("公钥数据已导出");
  } catch (error) {
    console.error("导出失败:", error);
    ElMessage.error("导出失败，请稍后重试");
  }
};

// 关闭对话框
const handleClose = () => {
  dialogVisible.value = false;
  selectedKeyPair.value = null;
};

// 组件挂载时加载数据
onMounted(() => {
  loadAllPublicKeys();
});

// 暴露方法供父组件调用
defineExpose({
  loadAllPublicKeys,
  publicKeys
});
</script>

<style scoped>
.public-key-manager {
  padding: 20px;
}

.header-section {
  margin-bottom: 20px;
}

.header-section h3 {
  margin: 0 0 8px 0;
  color: #303133;
}

.description {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.action-section {
  margin-bottom: 20px;
  display: flex;
  gap: 12px;
}

.table-section {
  background: white;
  border-radius: 4px;
  overflow: hidden;
}

.public-key-cell {
  font-family: monospace;
}

.public-key-preview {
  background: #f5f7fa;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #606266;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-table) {
  font-size: 14px;
}

:deep(.el-table th) {
  background-color: #fafafa;
}
</style>