<template>
  <el-row class="container">
    <!-- 左侧个人信息部分 -->
    <el-col :span="4" class="info-left">
      <el-avatar class="avatar" :src="data_photo" />
      <div class="info-details">
        <div><strong>姓名：</strong> {{ userInfo.name || "" }}</div>
        <div><strong>邮箱：</strong> {{ userInfo.email || "" }}</div>
        <div><strong>电话：</strong> {{ userInfo.phone || "" }}</div>
      </div>
    </el-col>
    <!-- 右侧详细信息部分 -->
    <el-col :span="20">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="个人信息修改" name="edit-info">
          <!-- 个人信息修改内容 -->
          <el-form label-position="top">
            <el-form-item label="姓名">
              <el-input v-model="userInfo.name"></el-input>
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input v-model="userInfo.email"></el-input>
            </el-form-item>
            <el-form-item label="电话">
              <el-input v-model="userInfo.phone"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveChanges">保存修改</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <el-tab-pane label="企业信息查看" name="project-info">
          <!-- 企业信息修改内容 -->
          <el-form label-position="top">
            <el-form-item label="企业名称">
              <el-input v-model="organizationInfo.name"></el-input>
            </el-form-item>
            <el-form-item label="企业地址">
              <el-input v-model="organizationInfo.address"></el-input>
            </el-form-item>
            <el-form-item label="企业介绍">
              <el-input v-model="organizationInfo.intro" type="textarea" :rows="4"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveOrganizationChanges">保存修改</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-col>
  </el-row>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { getSupplierByIdApi, editSupplierApi } from "@/api/modules/supplier";
import { ElMessage } from "element-plus";
import msg02Img from "@/assets/images/msg02.png";

const activeTab = ref("edit-info");
const data_photo = ref(msg02Img);
const userInfo = ref({
  name: "",
  email: "",
  phone: ""
});
const organizationInfo = ref({
  name: "",
  address: "",
  intro: ""
});
const companyId = ref<number | null>(null);

const saveChanges = async () => {
  if (!companyId.value) {
    ElMessage.warning("未找到公司ID，无法保存");
    return;
  }

  if (!userInfo.value) {
    ElMessage.warning("用户信息未初始化");
    return;
  }

  try {
    await editSupplierApi({
      id: companyId.value,
      contactName: userInfo.value.name || "",
      contactEmail: userInfo.value.email || "",
      contactPhone: userInfo.value.phone || ""
    });
    ElMessage.success("信息已保存");
  } catch (error) {
    console.error("保存信息出错:", error);
  }
};

const saveOrganizationChanges = async () => {
  if (!companyId.value) {
    ElMessage.warning("未找到公司ID，无法保存");
    return;
  }

  try {
    await editSupplierApi({
      id: companyId.value,
      supplierName: organizationInfo.value.name || "",
      organizationAddress: organizationInfo.value.address || "",
      organizationIntro: organizationInfo.value.intro || ""
    });
    ElMessage.success("企业信息已保存");
  } catch (error) {
    console.error("保存企业信息出错:", error);
  }
};

onMounted(async () => {
  // 从localStorage中获取用户信息
  const userinform = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const companyIdValue = userinform.companyId;

  if (!companyIdValue) {
    ElMessage.warning("未找到公司ID，无法加载组织信息");
    return;
  }

  companyId.value = companyIdValue;

  try {
    // 根据 companyId 获取组织信息
    const response = await getSupplierByIdApi(companyIdValue);
    // 用返回的数据初始化字段
    if (response.data) {
      userInfo.value.name = response.data.contactName || "";
      userInfo.value.email = response.data.contactEmail || "";
      userInfo.value.phone = response.data.contactPhone || "";
      organizationInfo.value.name = response.data.supplierName || "";
      organizationInfo.value.address = response.data.organizationAddress || "";
      organizationInfo.value.intro = response.data.organizationIntro || "";
    }
  } catch (error) {
    console.error("获取组织信息出错:", error);
  }
});
</script>

<style scoped>
.container {
  height: calc(86vh - 40px); /* 减去margin空间 */
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}
.info-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  padding: 20px;
  background-color: #f6f8fa;
  border-right: 1px solid #e4e7ed;
}
.avatar {
  width: 120px !important;
  height: 120px !important;
  margin-bottom: 20px;
  border: 4px solid #ffffff;
  box-shadow: 0 2px 8px rgb(0 0 0 / 10%);
}
.info-details {
  width: 100%;
}
.info-details div {
  padding: 8px;
  margin-bottom: 15px;
  background-color: #ffffff;
  border-radius: 4px;
  box-shadow: 0 2px 6px rgb(0 0 0 / 10%); /* 阴影 */
}

/* 右侧内容区域滚动设置 */
:deep(.el-tabs) {
  height: 100%;
}

/* 让右侧内容区域使用flex布局，确保填充剩余空间 */
.el-col {
  display: flex;
  flex-direction: column;
  height: 100%;
}

/* 右侧内容区域的滚动设置 */
:deep(.el-tabs__content) {
  flex: 1; /* 让内容区域填满剩余的空间 */
  max-height: calc(100% - 40px); /* 设置最大高度，减去顶部或底部的空间 */
  padding: 20px;
  margin-bottom: 20px;
  overflow-y: auto; /* 启用垂直滚动条 */
  border-radius: 4px;
}
.el-tabs {
  margin-left: 20px; /* 给el-tabs组件增加左边距 */
}
.el-tabs__header {
  margin: 0;
  background-color: #f5f5f5;
}
.el-tabs__item {
  font-weight: bold;
}

/* 让form-item的label在顶部 */
.el-form-item__label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: bold;
}
</style>
