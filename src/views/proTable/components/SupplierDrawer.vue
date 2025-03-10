<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}供应商`">
    <el-form
      ref="ruleFormRef"
      label-width="100px"
      label-suffix=" :"
      :rules="rules"
      :disabled="drawerProps.isView"
      :model="drawerProps.row"
      :hide-required-asterisk="drawerProps.isView"
    >
      <el-form-item label="营业执照号码" prop="supplierLicense">
        <el-input v-model="drawerProps.row!.supplierLicense" placeholder="请填写供应商编号" clearable></el-input>
      </el-form-item>
      <el-form-item label="供应商名�?" prop="supplierName">
        <el-input v-model="drawerProps.row!.supplierName" placeholder="请填写供应商名称" clearable></el-input>
      </el-form-item>
      <el-form-item label="联系人姓�?" prop="contactName">
        <el-input v-model="drawerProps.row!.contactName" placeholder="请填写联系人姓名" clearable></el-input>
      </el-form-item>
      <el-form-item label="联系人邮�?" prop="contactEmail">
        <el-input v-model="drawerProps.row!.contactEmail" placeholder="请填写联系人邮箱" clearable></el-input>
      </el-form-item>
      <el-form-item label="联系人电�?" prop="contactPhone">
        <el-input v-model="drawerProps.row!.contactPhone" placeholder="请填写联系人电话" clearable></el-input>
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
import { ElMessage, FormInstance, FormRules } from "element-plus";
import { Supplier } from "@/api/interface";
import { supplierList } from "@/assets/mock/mockData";

const rules: FormRules = {
  supplierLicense: [{ required: true, message: "请输入营业执照编�?", trigger: "blur" }],
  supplierName: [{ required: true, message: "请输入供应商名称", trigger: "blur" }],
  contactName: [{ required: true, message: "请输入联系人姓名", trigger: "blur" }],
  contactEmail: [
    { required: true, message: "请输入联系人邮箱", trigger: "blur" },
    { type: "email", message: "请输入正确的邮箱格式", trigger: "blur" }
  ],
  contactPhone: [
    { required: true, message: "请输入联系人电话", trigger: "blur" },
    { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号格�?", trigger: "blur" }
  ]
};

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<Supplier.ResSupplier>;
}

const drawerVisible = ref(false);
const drawerProps = ref<DrawerProps>({
  isView: false,
  title: "",
  row: {}
});

// 接收父组件传过来的参�?
const acceptParams = (params: DrawerProps) => {
  drawerProps.value = params;
  drawerVisible.value = true;
};

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // 月份�?0开始，因此需要加1
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// 提交数据（新�?/编辑�?
const ruleFormRef = ref<FormInstance>();
const handleSubmit = () => {
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;
    try {
      //后端启用调用新增或编辑方�?
      // await drawerProps.value.api!(drawerProps.value.row);
      //静态数组新增数�?
      if (drawerProps.value.title === "新增") {
        drawerProps.value.row.id = Date.now().toString();
        drawerProps.value.row.createTime = formatDate(new Date());
        supplierList.value.push({ ...drawerProps.value.row });
      }
      //静态数组编辑数�?
      else if (drawerProps.value.title === "编辑") {
        const index = supplierList.value.findIndex(item => item.id === drawerProps.value.row.id);
        if (index !== -1) {
          supplierList.value[index] = { ...drawerProps.value.row }; // 更新对应数据
        } else {
          console.error("未找到要编辑的数�?");
        }
      }
      // 使用时间戳作�? ID);
      ElMessage.success({ message: `${drawerProps.value.title}供应商成功！` });
      //后端启用时刷新列�?
      // drawerProps.value.getTableList!();
      drawerVisible.value = false;
    } catch (error) {
      console.log(error);
    }
  });
};

defineExpose({
  acceptParams
});
</script>
