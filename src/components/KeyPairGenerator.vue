<template>
  <div class="key-pair-generator">
    <div class="key-pair-section" style="margin-top: 20px; padding: 15px; background-color: #f8f9fa; border-radius: 4px; border-left: 3px solid #007bff;">
      <h4 style="margin: 0 0 15px 0; color: #007bff;">身份验证密钥对</h4>
      <div v-if="!keyPairGenerated" class="generate-key-section">
        <p style="margin-bottom: 15px; color: #666; font-size: 14px;">
          为确保PCF数据的安全性和可信度，请生成RSA数字签名密钥对
        </p>
        <el-button 
          type="primary" 
          icon="Key" 
          @click="generateKeyPair"
          :loading="keyPairLoading"
        >
          {{ keyPairLoading ? '正在生成密钥对...' : '生成RSA密钥对' }}
        </el-button>
      </div>
      <div v-else class="key-pair-result">
        <el-alert
          title="密钥对生成成功"
          type="success"
          :closable="false"
          style="margin-bottom: 15px;"
        >
          <template #default>
            <p>RSA密钥对已成功生成并保存，可用于PCF数据的数字签名验证</p>
          </template>
        </el-alert>
        <div class="public-key-display">
          <label style="font-weight: bold; margin-bottom: 8px; display: block;">公钥 (用于验证):</label>
          <el-input
            v-model="generatedPublicKey"
            type="textarea"
            :rows="4"
            readonly
            style="font-family: monospace; font-size: 12px;"
          />
          <div style="margin-top: 10px; display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 12px; color: #666;">
              此公钥将用于验证PCF数据的数字签名
            </span>
            <el-button 
              size="small" 
              type="primary" 
              @click="copyPublicKey"
            >
              复制公钥
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import axios from "axios";

// Props
interface Props {
  userId: number;
}

const props = defineProps<Props>();

// Emits
const emits = defineEmits<{
  keyPairGenerated: [success: boolean];
}>();

// 状态管理
const keyPairGenerated = ref(false);
const keyPairLoading = ref(false);
const generatedPublicKey = ref("");

const baseUrl = import.meta.env.VITE_BASE_URL;

// 生成密钥对
const generateKeyPair = async () => {
  keyPairLoading.value = true;
  
  try {
    const response = await axios.post(
      `${baseUrl}/api/carbon/generateRSAKeyPair`,
      {
        userId: props.userId
      }
    );

    if (response.data && response.data.code === 200) {
      const keyPairData = response.data.data;
      generatedPublicKey.value = keyPairData.publicKey;
      keyPairGenerated.value = true;
      
      ElMessage.success(keyPairData.message || "密钥对生成成功");
      emits("keyPairGenerated", true);
    } else {
      const errorMsg = response.data.msg || "生成密钥对失败";
      ElMessage.error(errorMsg);
      emits("keyPairGenerated", false);
    }
  } catch (error) {
    console.error("生成密钥对出错:", error);
    ElMessage.error("生成密钥对失败，请检查网络连接");
    emits("keyPairGenerated", false);
  } finally {
    keyPairLoading.value = false;
  }
};

// 复制公钥
const copyPublicKey = async () => {
  try {
    await navigator.clipboard.writeText(generatedPublicKey.value);
    ElMessage.success("公钥已复制到剪贴板");
  } catch (error) {
    console.error("复制失败:", error);
    ElMessage.error("复制失败，请手动选择复制");
  }
};

// 检查是否已存在密钥对
const checkExistingKeyPair = async () => {
  try {
    // 获取当前用户信息，假设当前用户就是链主企业或有权限查看自己的密钥对
    const currentUserId = props.userId;
    
    const response = await axios.get(
      `${baseUrl}/api/carbon/getKeyPairByUser`,
      {
        params: {
          userId: currentUserId,
          requestUserId: currentUserId // 用户查看自己的密钥对
        }
      }
    );

    if (response.data && response.data.code === 200) {
      const keyPairData = response.data.data;
      generatedPublicKey.value = keyPairData.publicKey;
      keyPairGenerated.value = true;
      emits("keyPairGenerated", true);
    }
  } catch (error) {
    // 如果没有找到密钥对，这是正常的，不需要显示错误
    console.log("未找到现有密钥对，需要生成新的");
  }
};

// 组件挂载时检查是否已存在密钥对
import { onMounted } from "vue";
onMounted(() => {
  if (props.userId) {
    checkExistingKeyPair();
  }
});

// 暴露方法供父组件调用
defineExpose({
  generateKeyPair,
  keyPairGenerated,
  generatedPublicKey
});
</script>

<style scoped>
.key-pair-generator {
  width: 100%;
}

.generate-key-section {
  text-align: center;
}

.key-pair-result {
  width: 100%;
}

.public-key-display {
  width: 100%;
}
</style>