<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}供应商`">
    <!-- 查看模式：显示所有信息（只读） -->
    <el-form v-if="drawerProps.isView" label-width="120px" label-suffix=" :" :model="drawerProps.row">
      <el-form-item label="营业执照号码">
        <el-input v-model="drawerProps.row!.supplierLicense" disabled />
      </el-form-item>
      <el-form-item label="供应商名称">
        <el-input v-model="drawerProps.row!.supplierName" disabled />
      </el-form-item>
      <el-form-item label="联系人姓名">
        <el-input v-model="drawerProps.row!.contactName" disabled />
      </el-form-item>
      <el-form-item label="联系人邮箱">
        <el-input v-model="drawerProps.row!.contactEmail" disabled />
      </el-form-item>
      <el-form-item label="联系人电话">
        <el-input v-model="drawerProps.row!.contactPhone" disabled />
      </el-form-item>
      <el-form-item label="供应商类型">
        <el-select v-model="drawerProps.row!.supplierCategory" disabled>
          <el-option v-for="item in supplierCategoryOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <!-- <el-form-item label="公钥信息" v-if="drawerProps.isView">
        <el-input
          v-model="drawerProps.row!.publicKey"
          type="textarea"
          :rows="3"
          readonly
          placeholder="公钥信息将在此显示"
          clearable
        />
      </el-form-item> -->
    </el-form>

    <!-- 编辑模式：仅显示供应商类型下拉框 -->
    <el-form v-else ref="ruleFormRef" label-width="120px" label-suffix=" :" :rules="rules" :model="drawerProps.row">
      <el-form-item label="供应商类型" prop="supplierCategory">
        <el-select v-model="drawerProps.row!.supplierCategory" placeholder="请选择供应商类型" clearable>
          <el-option v-for="item in supplierCategoryOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="drawerVisible = false">取消</el-button>
      <el-button type="primary" v-show="!drawerProps.isView" @click="handleSubmit">确定</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts" name="SupplierDrawer">
import { ref } from "vue";
import { ElMessage, FormRules } from "element-plus";
import { Supplier } from "@/api/interface";
import { supplierCategory } from "@/utils/serviceDict";
import axios from "axios";

const baseUrl = import.meta.env.VITE_BASE_URL;
const emit = defineEmits(["refresh"]);

// 供应商类型选项
const supplierCategoryOptions = supplierCategory;

const rules: FormRules = {
  supplierCategory: [{ required: false, message: "请选择供应商类型", trigger: "change" }]
};

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<Supplier.ResSupplier & { parentCompanyId?: number }>;
}

const drawerVisible = ref(false);
const drawerProps = ref<DrawerProps>({
  isView: false,
  title: "",
  row: {}
});

// 接收父组件传过来的参数
const acceptParams = (params: DrawerProps) => {
  drawerProps.value = params;
  drawerVisible.value = true;
};

// 提交数据 - 仅处理编辑供应商类型
const handleSubmit = async () => {
  if (drawerProps.value.title !== "编辑") return;

  const parentCompanyId = drawerProps.value.row.parentCompanyId;
  const companyId = Number(drawerProps.value.row.id);

  if (!parentCompanyId || !companyId) {
    ElMessage.error("缺少必要的参数信息");
    return;
  }

  try {
    // 更新供应商类型（company_relation 表）
    const response = await axios.post(baseUrl + "/api/carbon/updateSupplierCategory", {
      parentCompanyID: parentCompanyId,
      companyID: companyId,
      supplierCategory: drawerProps.value.row.supplierCategory || null
    });

    if (response.data && response.data.code === 200) {
      ElMessage.success("更新供应商类型成功！");
      drawerVisible.value = false;
      emit("refresh");
    } else {
      ElMessage.error(response.data?.msg || "更新供应商类型失败");
    }
  } catch (error) {
    console.error("更新供应商类型出错:", error);
    ElMessage.error("更新供应商类型失败");
  }
};

defineExpose({
  acceptParams
});
</script>
