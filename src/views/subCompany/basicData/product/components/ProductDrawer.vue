<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}产品`">
    <el-form
      ref="ruleFormRef"
      label-width="100px"
      label-suffix=" :"
      :rules="rules"
      :disabled="drawerProps.isView"
      :model="drawerProps.row"
      :hide-required-asterisk="drawerProps.isView"
    >
      <el-form-item label="产品名称" prop="productName">
        <el-input v-model="drawerProps.row!.productName" placeholder="请填写产品名称" clearable></el-input>
      </el-form-item>
      <el-form-item label="产品类型" prop="productType">
        <el-select v-model="drawerProps.row!.productType" placeholder="请选择产品类型" clearable>
          <el-option v-for="item in productType" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="产品描述" prop="description">
        <el-input
          type="textarea"
          v-model="drawerProps.row!.description"
          placeholder="请填写产品描述"
          clearable
          :rows="5"
        ></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="drawerVisible = false">取消</el-button>
      <el-button type="primary" v-show="!drawerProps.isView" @click="handleSubmit">确定</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts" name="ProductDrawer">
import { ref, reactive } from "vue";
import { ElMessage, FormInstance } from "element-plus";
import { Product } from "@/api/interface";
import { createProductApi, updateProductApi } from "@/api/modules/product";
import { productType } from "@/utils/serviceDict";
import { useUserStore } from "@/stores/modules/user";
const userStore = useUserStore();
const rules = reactive({
  productName: [{ required: true, message: "请输入产品名称", trigger: "blur" }], // 产品名称
  productType: [{ required: true, message: "请选择产品类型", trigger: "change" }], // 产品类型
  description: [{ required: true, message: "请输入产品描述", trigger: "blur" }] // 产品描述
});

interface DrawerProps {
  owner: string;
  title: string;
  isView: boolean;
  row: Partial<Product.ResProduct>;
}
const emit = defineEmits(["submit"]);

const drawerVisible = ref(false);
const drawerProps = ref<DrawerProps>({
  owner: "",
  isView: false,
  title: "",
  row: {}
});

// 接收父组件传过来的参数
const acceptParams = (params: DrawerProps) => {
  drawerProps.value = params;
  drawerVisible.value = true;
};

// 提交数据（新增/编辑）
const ruleFormRef = ref<FormInstance>();
const handleSubmit = () => {
  const organizationId = userStore.userInfo.organizationId;
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;
    try {
      if (drawerProps.value.title === "新增") {
        await createProductApi({
          productName: drawerProps.value.row.productName!,
          organizationId: organizationId,
          description: drawerProps.value.row.description!,
          productType: drawerProps.value.row.productType!
        });
        ElMessage.success("新增产品成功！");
      } else if (drawerProps.value.title === "编辑") {
        await updateProductApi({
          id: drawerProps.value.row.id!,
          productName: drawerProps.value.row.productName!,
          description: drawerProps.value.row.description!,
          productType: drawerProps.value.row.productType!
        });
        ElMessage.success("更新产品信息成功！");
      }
      emit("submit");
      drawerVisible.value = false;
    } catch (error: any) {
      console.error(error);
      ElMessage.error(error?.msg || "操作失败");
    }
  });
};

defineExpose({
  acceptParams
});
</script>
