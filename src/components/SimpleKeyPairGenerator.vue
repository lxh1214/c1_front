<template>
  <div class="simple-key-pair-generator">
    <el-card class="key-pair-card">
      <template #header>
        <div class="card-header">
          <el-icon><Key /></el-icon>
          <span>RSA密钥对管理</span>
        </div>
      </template>
      
      <div v-if="!keyPairExists" class="no-key-section">
        <el-empty 
          description="您还没有生成密钥对"
          :image-size="80"
        >
          <template #image>
            <el-icon size="80" color="#C0C4CC">
              <Key />
            </el-icon>
          </template>
          <el-button 
            type="primary" 
            @click="generateKeyPair"
            :loading="loading"
          >
            {{ loading ? '正在生成...' : '本地生成并上传公钥' }}
          </el-button>
        </el-empty>
      </div>
      
      <div v-else class="key-exists-section">
        <el-result
          icon="success"
          title="密钥对已生成"
          sub-title="您的RSA密钥对已成功生成并保存"
        >
          <template #extra>
            <div class="key-actions">
              <el-button 
                type="primary" 
                @click="showPublicKey = !showPublicKey"
              >
                {{ showPublicKey ? '隐藏公钥' : '查看公钥' }}
              </el-button>
              <el-button 
                type="success" 
                @click="copyPublicKey"
              >
                复制公钥
              </el-button>
              <el-button 
                type="warning" 
                @click="regenerateKeyPair"
                :loading="loading"
              >
                重新生成
              </el-button>
            </div>
          </template>
        </el-result>
        
        <div v-if="showPublicKey" class="public-key-display">
          <el-divider content-position="left">公钥内容</el-divider>
          <el-input
            v-model="publicKey"
            type="textarea"
            :rows="6"
            readonly
            class="public-key-textarea"
          />
          <div class="key-info">
            <el-tag type="info" size="small">
              创建时间: {{ createdAt }}
            </el-tag>
            <el-tag type="success" size="small">
              密钥长度: RSA-2048
            </el-tag>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Key } from "@element-plus/icons-vue";
import axios from "axios";

// Props
interface Props {
  userId?: number;
  autoLoad?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  autoLoad: true
});

// Emits
const emits = defineEmits<{
  keyPairGenerated: [success: boolean, data?: any];
  keyPairLoaded: [data: any];
}>();

// 状态管理
const loading = ref(false);
const keyPairExists = ref(false);
const showPublicKey = ref(false);
const publicKey = ref("");
const createdAt = ref("");

const baseUrl = import.meta.env.VITE_BASE_URL;

// 本地生成 RSA-2048 并导出为PEM
const generateLocalRSA = async () => {
  const keyPair = await window.crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
      hash: "SHA-256",
    },
    true,
    ["sign", "verify"]
  );
  const spki = await window.crypto.subtle.exportKey("spki", keyPair.publicKey);
  const pkcs8 = await window.crypto.subtle.exportKey("pkcs8", keyPair.privateKey);
  const toPEM = (bin: ArrayBuffer, label: string) => {
    const b64 = btoa(String.fromCharCode(...new Uint8Array(bin))).replace(/(.{64})/g, "$1\n");
    return `-----BEGIN ${label}-----\n${b64}\n-----END ${label}-----\n`;
  };
  return { publicKeyPEM: toPEM(spki, "PUBLIC KEY"), privateKeyPEM: toPEM(pkcs8, "PRIVATE KEY") };
};

// 上传公钥（后端未上线时可能失败，做兼容处理）
const uploadPublicKey = async (userId: number, publicKeyPEM: string) => {
  return axios.post(`${baseUrl}/api/carbon/uploadPublicKey`, { userId, publicKey: publicKeyPEM });
};

// 下载私钥（不在页面显示明文）
const downloadPrivateKey = (pem: string) => {
  const blob = new Blob([pem], { type: "application/x-pem-file" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "private_key.pem";
  a.click();
  URL.revokeObjectURL(a.href);
};

// 获取用户ID
const getUserId = (): number => {
  if (props.userId) {
    return props.userId;
  }
  
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  return Number(userInfo.id) || 0;
};

// 生成密钥对
const generateKeyPair = async () => {
  const userId = getUserId();
  if (!userId) {
    ElMessage.error("无法获取用户信息，请重新登录");
    return;
  }
  loading.value = true;
  try {
    // 本地生成密钥对并导出为PEM
    const { publicKeyPEM, privateKeyPEM } = await generateLocalRSA();

    // 尝试上传公钥
    let uploaded = false;
    let respData: any = null;
    try {
      const resp = await uploadPublicKey(userId, publicKeyPEM);
      if (resp.data && resp.data.code === 200) {
        uploaded = true;
        respData = resp.data.data;
        publicKey.value = respData.publicKey;
        createdAt.value = respData.createdAt;
      }
    } catch (e) {
      // 后端未提供上传接口或失败时，前端仅本地生成与下载
      uploaded = false;
    }

    // 无论上传是否成功，都下载私钥并更新UI为“已生成”
    downloadPrivateKey(privateKeyPEM);
    keyPairExists.value = true;

    if (uploaded) {
      ElMessage.success("密钥对本地生成成功，公钥已上传，私钥已下载");
      emits("keyPairGenerated", true, respData);
    } else {
      // 上传失败的兼容提示
      publicKey.value = publicKeyPEM; // 本地生成的公钥用于展示
      createdAt.value = new Date().toLocaleString();
      ElMessage.success("密钥对本地生成成功，私钥已下载（公钥上传失败或未配置后端接口）");
      emits("keyPairGenerated", true, { publicKey: publicKeyPEM, createdAt: createdAt.value });
    }
  } catch (error: any) {
    console.error("本地生成或上传失败:", error);
    ElMessage.error("生成或上传失败，请稍后重试");
    emits("keyPairGenerated", false);
  } finally {
    loading.value = false;
  }
};

// 重新生成密钥对
const regenerateKeyPair = async () => {
  try {
    await ElMessageBox.confirm(
      '重新生成将覆盖现有密钥对，此操作不可逆。是否继续？',
      '确认重新生成',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );
    
    await generateKeyPair();
  } catch {
    // 用户取消操作
  }
};

// 检查现有密钥对
const checkExistingKeyPair = async () => {
  const userId = getUserId();
  if (!userId) return;

  try {
    const response = await axios.get(
      `${baseUrl}/api/carbon/getKeyPairByUser`,
      {
        params: {
          userId,
          requestUserId: userId
        }
      }
    );

    if (response.data && response.data.code === 200) {
      const keyPairData = response.data.data;
      publicKey.value = keyPairData.publicKey;
      createdAt.value = keyPairData.createdAt;
      keyPairExists.value = true;
      emits("keyPairLoaded", keyPairData);
    }
  } catch (error) {
    // 密钥对不存在是正常情况
    console.log("未找到现有密钥对");
  }
};

// 复制公钥
const copyPublicKey = async () => {
  try {
    await navigator.clipboard.writeText(publicKey.value);
    ElMessage.success("公钥已复制到剪贴板");
  } catch (error) {
    console.error("复制失败:", error);
    ElMessage.error("复制失败，请手动选择复制");
  }
};

// 组件挂载时检查现有密钥对
onMounted(() => {
  if (props.autoLoad) {
    checkExistingKeyPair();
  }
});

// 暴露方法供父组件调用
defineExpose({
  generateKeyPair,
  checkExistingKeyPair,
  keyPairExists,
  publicKey
});
</script>

<style scoped>
.simple-key-pair-generator {
  width: 100%;
}

.key-pair-card {
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #303133;
}

.no-key-section {
  padding: 20px;
  text-align: center;
}

.key-exists-section {
  padding: 20px;
}

.key-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}

.public-key-display {
  margin-top: 20px;
}

.public-key-textarea {
  font-family: 'Courier New', monospace;
  font-size: 12px;
}

.key-info {
  margin-top: 12px;
  display: flex;
  gap: 8px;
  justify-content: center;
}

:deep(.el-result__title) {
  color: #303133;
}

:deep(.el-result__subtitle) {
  color: #606266;
}

:deep(.el-empty__description) {
  color: #909399;
}

@media (max-width: 768px) {
  .key-actions {
    flex-direction: column;
    align-items: center;
  }
  
  .key-actions .el-button {
    width: 200px;
  }
}
</style>