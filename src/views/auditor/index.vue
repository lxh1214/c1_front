<template>
  <div class="table-box">
    <!-- 统计卡片区域 -->
    <div class="stats-section">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon pending">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statsData.pendingAudits }}</div>
              <div class="stat-label">待审计项目</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon processing">
              <el-icon><Loading /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statsData.processingAudits }}</div>
              <div class="stat-label">审计中项目</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon completed">
              <el-icon><CircleCheckFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statsData.completedAudits }}</div>
              <div class="stat-label">已完成审计</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon certified">
              <el-icon><Medal /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statsData.certifiedProjects }}</div>
              <div class="stat-label">已认证项目</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 审计项目表格 -->
    <div class="card table-main">
      <div class="table-header">
        <div class="header-button-lf">
          <el-button type="primary" :icon="DocumentChecked" @click="navigateToAuditList">项目审计</el-button>
          <el-button type="success" :icon="Stamp" @click="navigateToCertification">认证管理</el-button>
          <el-button type="warning" :icon="Document" @click="navigateToReports">审计报告</el-button>
          <el-button :icon="SetUp" @click="navigateToStandards">审计标准</el-button>
          <el-button type="info" :icon="Key" @click="openKeyDistributionDialog">密钥管理</el-button>
        </div>
      </div>
      
      <el-table :data="recentAudits" border style="width: 100%">
        <el-table-column prop="id" label="项目编号" width="120" align="center" />
        <el-table-column prop="projectName" label="项目名称" min-width="200" />
        <el-table-column prop="companyName" label="项目信息" width="150" />
        <el-table-column prop="auditDate" label="审计日期" width="120" align="center" />
        <el-table-column label="审计状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center">
          <template #default="{ row }">
            <el-button type="primary" link :icon="DocumentChecked" @click="auditProject(row)">审计</el-button>
            <el-button type="success" link :icon="Stamp" @click="certifyProject(row)">认证</el-button>
            <el-button type="warning" link :icon="Document" @click="viewReport(row)">报告</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 功能面板 -->
    <div class="function-section">
      <el-row :gutter="20">
        <el-col :span="12">
          <div class="card function-panel">
            <div class="panel-header">
              <h3>审计功能</h3>
            </div>
            <div class="function-list">
              <div class="function-item" @click="navigateToAuditList">
                <div class="function-icon audit">
                  <el-icon><DocumentChecked /></el-icon>
                </div>
                <div class="function-content">
                  <div class="function-title">项目审计</div>
                  <div class="function-desc">对碳足迹项目进行第三方审计验证</div>
                </div>
                <el-icon class="arrow-icon"><ArrowRight /></el-icon>
              </div>

              <div class="function-item" @click="navigateToCertification">
                <div class="function-icon cert">
                  <el-icon><Stamp /></el-icon>
                </div>
                <div class="function-content">
                  <div class="function-title">认证管理</div>
                  <div class="function-desc">颁发和管理碳足迹认证证书</div>
                </div>
                <el-icon class="arrow-icon"><ArrowRight /></el-icon>
              </div>
            </div>
          </div>
        </el-col>

        <el-col :span="12">
          <div class="card function-panel">
            <div class="panel-header">
              <h3>管理功能</h3>
            </div>
            <div class="function-list">
              <div class="function-item" @click="navigateToReports">
                <div class="function-icon report">
                  <el-icon><Document /></el-icon>
                </div>
                <div class="function-content">
                  <div class="function-title">审计报告</div>
                  <div class="function-desc">生成和管理审计报告文档</div>
                </div>
                <el-icon class="arrow-icon"><ArrowRight /></el-icon>
              </div>

              <div class="function-item" @click="navigateToStandards">
                <div class="function-icon standard">
                  <el-icon><SetUp /></el-icon>
                </div>
                <div class="function-content">
                  <div class="function-title">审计标准</div>
                  <div class="function-desc">管理审计标准和评价准则</div>
                </div>
                <el-icon class="arrow-icon"><ArrowRight /></el-icon>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 密钥分发弹窗 -->
    <el-dialog
      v-model="keyDistributionVisible"
      title="密钥对分发管理"
      width="1200px"
      :before-close="handleCloseKeyDialog"
    >
      <div class="key-distribution-content">
        <el-row :gutter="20">
          <!-- 左列：密钥生成和分发 -->
          <el-col :span="12">
            <!-- 密钥生成区域 -->
            <div class="key-section">
              <div class="section-header">
                <h4>密钥对生成</h4>
                <el-button type="primary" :icon="Refresh" @click="generateKeyPair" :loading="generating">
                  生成新密钥对
                </el-button>
              </div>
              
              <div class="key-display" v-if="currentKeyPair.publicKey">
                <div class="key-item">
                  <label>公钥 (Public Key):</label>
                  <el-input
                    v-model="currentKeyPair.publicKey"
                    type="textarea"
                    :rows="3"
                    readonly
                    class="key-textarea"
                  />
                  <el-button 
                    type="text" 
                    :icon="CopyDocument" 
                    @click="copyToClipboard(currentKeyPair.publicKey, '公钥')"
                    class="copy-btn"
                  >
                    复制
                  </el-button>
                </div>
                
                <div class="key-item">
                  <label>私钥 (Private Key):</label>
                  <el-input
                    v-model="currentKeyPair.privateKey"
                    type="textarea"
                    :rows="3"
                    readonly
                    class="key-textarea"
                    show-password
                  />
                  <el-button 
                    type="text" 
                    :icon="CopyDocument" 
                    @click="copyToClipboard(currentKeyPair.privateKey, '私钥')"
                    class="copy-btn"
                  >
                    复制
                  </el-button>
                </div>
              </div>
            </div>

            <!-- 密钥分发区域 -->
            <div class="key-section">
              <div class="section-header">
                <h4>密钥分发</h4>
              </div>
              
              <el-form :model="distributionForm" label-width="80px" size="small">
                <el-form-item label="接收方类型">
                  <el-select v-model="distributionForm.recipientType" placeholder="请选择接收方类型" style="width: 100%">
                    <el-option label="企业用户" value="enterprise" />
                    <el-option label="审计机构" value="auditor" />
                    <el-option label="监管机构" value="regulator" />
                  </el-select>
                </el-form-item>
                
                <el-form-item label="接收方ID">
                  <el-input v-model="distributionForm.recipientId" placeholder="请输入接收方用户ID" />
                </el-form-item>
                
                <el-form-item label="密钥用途">
                  <el-input v-model="distributionForm.purpose" placeholder="请描述密钥用途" />
                </el-form-item>
                
                <el-form-item label="有效期">
                  <el-date-picker
                    v-model="distributionForm.expiryDate"
                    type="date"
                    placeholder="选择有效期"
                    format="YYYY-MM-DD"
                    value-format="YYYY-MM-DD"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-form>
              
              <div class="distribution-actions">
                <el-button 
                  type="success" 
                  :icon="Share" 
                  @click="distributeKey"
                  :disabled="!canDistribute"
                  :loading="distributing"
                >
                  分发密钥
                </el-button>
              </div>
            </div>
          </el-col>

          <!-- 右列：已分发密钥列表 -->
          <el-col :span="12">
            <div class="key-section full-height">
              <div class="section-header">
                <h4>已分发密钥记录</h4>
                <el-button type="text" :icon="Refresh" @click="refreshDistributionList">刷新</el-button>
              </div>
              
              <el-table :data="distributionList" border style="width: 100%" size="small">
                <el-table-column prop="id" label="记录ID" width="60" />
                <el-table-column prop="recipientType" label="类型" width="80">
                  <template #default="{ row }">
                    <el-tag :type="getRecipientTypeTag(row.recipientType)" size="small">
                      {{ getRecipientTypeName(row.recipientType) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="recipientId" label="接收方ID" width="90" />
                <el-table-column prop="purpose" label="用途" min-width="100" show-overflow-tooltip />
                <el-table-column prop="distributionDate" label="分发时间" width="90" />
                <el-table-column prop="expiryDate" label="有效期" width="90" />
                <el-table-column prop="status" label="状态" width="60">
                  <template #default="{ row }">
                    <el-tag :type="row.status === 'active' ? 'success' : 'info'" size="small">
                      {{ row.status === 'active' ? '有效' : '已过期' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="60">
                  <template #default="{ row }">
                    <el-button 
                      type="danger" 
                      link 
                      :icon="Delete" 
                      @click="revokeKey(row)"
                      :disabled="row.status !== 'active'"
                      size="small"
                    >
                      撤销
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-col>
        </el-row>
      </div>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="keyDistributionVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="auditor">
import { ref, onMounted, computed } from "vue";
// import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { Project } from "@/api/interface";
import axios from "axios";
import {
  Clock,
  Loading,
  CircleCheckFilled,
  Medal,
  DocumentChecked,
  Stamp,
  Document,
  SetUp,
  ArrowRight,
  Key,
  Refresh,
  CopyDocument,
  Share,
  Delete
} from "@element-plus/icons-vue";

// const router = useRouter();

// 项目列表数据
const projectList = ref<Partial<Project.ResProject>[]>([]);
const baseUrl = import.meta.env.VITE_BASE_URL;

// 统计数据
const statsData = ref({
  pendingAudits: 0,
  processingAudits: 0,
  completedAudits: 0,
  certifiedProjects: 0
});

// 最近审计项目数据
const recentAudits = ref<any[]>([]);

// 密钥分发相关数据
const keyDistributionVisible = ref(false);
const generating = ref(false);
const distributing = ref(false);

// 当前生成的密钥对
const currentKeyPair = ref({
  publicKey: '',
  privateKey: ''
});

// 分发表单数据
const distributionForm = ref({
  recipientType: '',
  recipientId: '',
  purpose: '',
  expiryDate: ''
});

// 已分发密钥列表
const distributionList = ref<any[]>([]);

// 获取项目列表数据
const fetchProjectList = async () => {
  try {
    // 获取当前用户信息
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = userInfo.id || "";
    
    const response = await axios.post(baseUrl + "/api/carbon/getProjectList", {
      userId: userId
    });
    
    if (response.data && response.data.data) {
      projectList.value = response.data.data;
      calculateStats();
      getRecentAudits();
    }
  } catch (error) {
    console.error("获取项目列表失败:", error);
    ElMessage.error("获取项目数据失败");
  }
};

// 计算统计数据
const calculateStats = () => {
  const total = projectList.value.length;
  const completed = projectList.value.filter(p => p.totalPCF && p.totalPCF > 0).length;
  const pending = total - completed;
  
  // 基于实际数据进行合理分配
  statsData.value = {
    pendingAudits: pending,
    processingAudits: Math.floor(completed * 0.3),
    completedAudits: Math.floor(completed * 0.5),
    certifiedProjects: Math.floor(completed * 0.2)
  };
};

// 获取最近的审计项目
const getRecentAudits = () => {
  // 取最近的4个项目作为最近审计项目
  const recent = projectList.value
    .slice(0, 4)
    .map((project, index) => {
      const statusList = ["待审计", "审计中", "已完成", "已认证"];
      
      return {
        id: project.id,
        projectName: `${project.productName || "未知产品"}碳足迹审计`,
        companyName: `项目编号: ${project.id}`,
        auditDate: project.projectStart || new Date().toISOString().split('T')[0],
        status: statusList[index % statusList.length]
      };
    });
  
  recentAudits.value = recent;
};

// 获取状态标签类型
const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    "待审计": "info",
    "审计中": "warning",
    "已完成": "success",
    "已认证": "success"
  };
  return statusMap[status] || "info";
};

// 导航函数
const navigateToAuditList = () => {
  ElMessage.info("项目审计功能开发中...");
  // router.push("/auditor/audit-list");
};

const navigateToCertification = () => {
  ElMessage.info("认证管理功能开发中...");
  // router.push("/auditor/certification");
};

const navigateToReports = () => {
  ElMessage.info("审计报告功能开发中...");
  // router.push("/auditor/reports");
};

const navigateToStandards = () => {
  ElMessage.info("审计标准功能开发中...");
  // router.push("/auditor/standards");
};

// 表格操作函数
const auditProject = (row: any) => {
  ElMessage.info(`开始审计项目：${row.projectName}`);
};

const certifyProject = (row: any) => {
  ElMessage.info(`认证项目：${row.projectName}`);
};

const viewReport = (row: any) => {
  ElMessage.info(`查看项目报告：${row.projectName}`);
};

// 密钥分发相关方法
const openKeyDistributionDialog = () => {
  keyDistributionVisible.value = true;
  refreshDistributionList();
};

const handleCloseKeyDialog = () => {
  keyDistributionVisible.value = false;
  // 清空当前密钥对（安全考虑）
  currentKeyPair.value = {
    publicKey: '',
    privateKey: ''
  };
  // 重置表单
  distributionForm.value = {
    recipientType: '',
    recipientId: '',
    purpose: '',
    expiryDate: ''
  };
};

// 生成密钥对
const generateKeyPair = async () => {
  generating.value = true;
  try {
    // 模拟密钥对生成（实际项目中应该使用加密库）
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const timestamp = Date.now();
    const publicKey = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA${timestamp}xvKQAGHYEtku
YMMPiw0sK4UBwkHPAkmhRwx6ATMsgEVbtHq6RlpM7nkHVcnDFS9YgYs71CcE
P6sjJ8yJZAaVYoBCjcWs8sbLieFePiU1u9wEzM6KAXzJZSd7+oK9VqNbt5iI
-----END PUBLIC KEY-----`;
    
    const privateKey = `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC${timestamp}
xvKQAGHYEtkuYMMPiw0sK4UBwkHPAkmhRwx6ATMsgEVbtHq6RlpM7nkHVcnD
FS9YgYs71CcEP6sjJ8yJZAaVYoBCjcWs8sbLieFePiU1u9wEzM6KAXzJZSd7
+oK9VqNbt5iIwIDAQABAoIBAQCxhGBtQRF8aUvYjsRVRqaIVwwFhu1YEGL4
-----END PRIVATE KEY-----`;

    currentKeyPair.value = {
      publicKey,
      privateKey
    };
    
    ElMessage.success('密钥对生成成功');
  } catch (error) {
    console.error('密钥对生成失败:', error);
    ElMessage.error('密钥对生成失败');
  } finally {
    generating.value = false;
  }
};

// 复制到剪贴板
const copyToClipboard = async (text: string, type: string) => {
  try {
    await navigator.clipboard.writeText(text);
    ElMessage.success(`${type}已复制到剪贴板`);
  } catch (error) {
    console.error('复制失败:', error);
    ElMessage.error('复制失败，请手动复制');
  }
};

// 检查是否可以分发密钥
const canDistribute = computed(() => {
  return currentKeyPair.value.publicKey && 
         distributionForm.value.recipientType && 
         distributionForm.value.recipientId && 
         distributionForm.value.purpose;
});

// 分发密钥
const distributeKey = async () => {
  if (!canDistribute.value) {
    ElMessage.warning('请填写完整的分发信息');
    return;
  }

  distributing.value = true;
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const newDistribution = {
      id: Date.now(),
      recipientType: distributionForm.value.recipientType,
      recipientId: distributionForm.value.recipientId,
      purpose: distributionForm.value.purpose,
      distributionDate: new Date().toISOString().split('T')[0],
      expiryDate: distributionForm.value.expiryDate || '长期有效',
      status: 'active',
      publicKey: currentKeyPair.value.publicKey
    };
    
    distributionList.value.unshift(newDistribution);
    
    // 重置表单
    distributionForm.value = {
      recipientType: '',
      recipientId: '',
      purpose: '',
      expiryDate: ''
    };
    
    ElMessage.success('密钥分发成功');
  } catch (error) {
    console.error('密钥分发失败:', error);
    ElMessage.error('密钥分发失败');
  } finally {
    distributing.value = false;
  }
};

// 刷新分发列表
const refreshDistributionList = () => {
  // 模拟从后端获取分发记录
  const mockData = [
    {
      id: 1001,
      recipientType: 'enterprise',
      recipientId: 'ENT001',
      purpose: '碳足迹数据加密',
      distributionDate: '2024-01-15',
      expiryDate: '2024-12-31',
      status: 'active'
    },
    {
      id: 1002,
      recipientType: 'auditor',
      recipientId: 'AUD002',
      purpose: '审计报告签名',
      distributionDate: '2024-01-10',
      expiryDate: '2024-06-30',
      status: 'expired'
    }
  ];
  
  distributionList.value = mockData;
};

// 获取接收方类型标签
const getRecipientTypeTag = (type: string) => {
  const tagMap: Record<string, string> = {
    'enterprise': 'primary',
    'auditor': 'success',
    'regulator': 'warning'
  };
  return tagMap[type] || 'info';
};

// 获取接收方类型名称
const getRecipientTypeName = (type: string) => {
  const nameMap: Record<string, string> = {
    'enterprise': '企业用户',
    'auditor': '审计机构',
    'regulator': '监管机构'
  };
  return nameMap[type] || type;
};

// 撤销密钥
const revokeKey = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要撤销分发给 ${row.recipientId} 的密钥吗？`,
      '撤销确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );
    
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    row.status = 'revoked';
    ElMessage.success('密钥已撤销');
    
  } catch (error) {
    if (error !== 'cancel') {
      console.error('撤销密钥失败:', error);
      ElMessage.error('撤销密钥失败');
    }
  }
};

// 页面初始化
onMounted(async () => {
  console.log("审计机构页面已加载");
  // 获取项目数据
  await fetchProjectList();
});
</script>

<style scoped lang="scss">
.table-box {
  .stats-section {
    margin-bottom: 20px;

    .stat-card {
      background: white;
      border-radius: 8px;
      padding: 20px;
      display: flex;
      align-items: center;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease;

      &:hover {
        transform: translateY(-2px);
      }

      .stat-icon {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 15px;
        font-size: 24px;

        &.pending {
          background: #fef0e6;
          color: #fa8c16;
        }

        &.processing {
          background: #e6f7ff;
          color: #1890ff;
        }

        &.completed {
          background: #f6ffed;
          color: #52c41a;
        }

        &.certified {
          background: #f9f0ff;
          color: #722ed1;
        }
      }

      .stat-content {
        .stat-number {
          font-size: 24px;
          font-weight: 600;
          color: #333;
          margin-bottom: 4px;
        }

        .stat-label {
          font-size: 14px;
          color: #666;
        }
      }
    }
  }

  .card {
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    margin-bottom: 20px;
  }

  .table-main {
    .table-header {
      padding: 20px;
      border-bottom: 1px solid #f0f0f0;

      .header-button-lf {
        display: flex;
        gap: 12px;
      }
    }

    .el-table {
      border: none;
    }
  }

  .function-section {
    .function-panel {
      padding: 20px;

      .panel-header {
        margin-bottom: 16px;
        padding-bottom: 12px;
        border-bottom: 1px solid #f0f0f0;

        h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
          color: #333;
        }
      }

      .function-list {
        .function-item {
          display: flex;
          align-items: center;
          padding: 16px 0;
          border-bottom: 1px solid #f5f5f5;
          cursor: pointer;
          transition: all 0.3s ease;

          &:last-child {
            border-bottom: none;
          }

          &:hover {
            background-color: #f8f9fa;
            border-radius: 8px;
            padding-left: 8px;
            padding-right: 8px;
          }

          .function-icon {
            width: 40px;
            height: 40px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-right: 12px;
            font-size: 20px;

            &.audit {
              background: #e6f7ff;
              color: #1890ff;
            }

            &.cert {
              background: #f6ffed;
              color: #52c41a;
            }

            &.report {
              background: #fef0e6;
              color: #fa8c16;
            }

            &.standard {
              background: #f9f0ff;
              color: #722ed1;
            }
          }

          .function-content {
            flex: 1;

            .function-title {
              font-size: 14px;
              font-weight: 600;
              color: #333;
              margin-bottom: 4px;
            }

            .function-desc {
              font-size: 12px;
              color: #666;
            }
          }

          .arrow-icon {
            font-size: 16px;
            color: #ccc;
          }
        }
      }
    }
  }
}

// 密钥分发弹窗样式
.key-distribution-content {
  .key-section {
    margin-bottom: 20px;
    padding: 16px;
    background: #fafafa;
    border-radius: 8px;
    height: fit-content;

    &:last-child {
      margin-bottom: 0;
    }

    &.full-height {
      height: auto;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid #e8e8e8;

      h4 {
        margin: 0;
        font-size: 14px;
        font-weight: 600;
        color: #333;
      }
    }

    .key-display {
      .key-item {
        margin-bottom: 12px;
        position: relative;

        &:last-child {
          margin-bottom: 0;
        }

        label {
          display: block;
          margin-bottom: 6px;
          font-weight: 500;
          color: #555;
          font-size: 12px;
        }

        .key-textarea {
          font-family: 'Courier New', monospace;
          font-size: 11px;
        }

        .copy-btn {
          position: absolute;
          top: 28px;
          right: 8px;
          z-index: 10;
          font-size: 12px;
        }
      }
    }

    .distribution-actions {
      display: flex;
      justify-content: center;
      margin-top: 16px;
    }
  }

  // 两列布局样式调整
  .el-row {
    .el-col {
      &:first-child {
        .key-section:last-child {
          margin-bottom: 0;
        }
      }
      
      &:last-child {
        .key-section {
          height: auto;
        }
      }
    }
  }
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-table) {
  font-size: 12px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>