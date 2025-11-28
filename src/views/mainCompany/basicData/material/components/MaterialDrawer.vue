<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}外购物料`">
    <el-form
      ref="ruleFormRef"
      label-width="100px"
      label-suffix=" :"
      :rules="rules"
      :disabled="drawerProps.isView"
      :model="drawerProps"
      :hide-required-asterisk="drawerProps.isView"
    >
      <el-form-item label="工艺名称" prop="multiProcessId">
        <el-select v-model="drawerProps.multiProcessId" placeholder="请选择工艺名称" clearable>
          <el-option v-for="item in productList" :key="item.processId" :label="item.multiName" :value="item.processId" />
        </el-select>
      </el-form-item>
      <el-form-item label="厂商名称" prop="supplierId">
        <el-select v-model="drawerProps.supplierId" placeholder="请选择厂商" clearable @change="onSupplierChange">
          <el-option v-for="item in supplierList" :key="item.id" :label="item.supplierName" :value="item.id || ''" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="drawerVisible = false">取消</el-button>
      <el-button type="primary" v-show="!drawerProps.isView" @click="handleSubmit">确定</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts" name="MaterialDrawer">
import { ref } from "vue";
import { ElMessage, FormInstance, FormRules } from "element-plus";
import { Supplier } from "@/api/interface";
import { Product } from "@/api/interface";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASE_URL;
const emit = defineEmits(["refresh"]);
const supplierList = ref<Partial<Supplier.ResSupplier>[]>([]);
const productList = ref<any[]>([]);

const rules: FormRules = {
  materialName: [{ required: true, message: "请输入物料名称", trigger: "blur" }],
  materialType: [{ required: true, message: "请选择部件类型", trigger: "change" }],
  supplierId: [{ required: true, message: "请选择供应商", trigger: "change" }]
};

interface DrawerProps {
  owner: string;
  title: string;
  isView: boolean;
  row: Partial<Product.ResProduct>;
  supplierId?: number | string; // 供应商ID
  multiProcessId?: number | string; // 多工序ID
}

const drawerVisible = ref(false);
const drawerProps = ref<DrawerProps>({
  owner: "",
  isView: false,
  title: "",
  supplierId: undefined,
  multiProcessId: undefined,
  row: {}
});

// 接收父组件传过来的参数
const acceptParams = async (params: DrawerProps) => {
  Object.assign(drawerProps.value, params);
  // 获取供应商列表
  try {
    const response = await axios.get(baseUrl + "/api/carbonMain/getAllSubSuppliers");
    if (response.data && response.data.code === 200) {
      supplierList.value = response.data.data;
    } else {
      // 处理后端返回的错误信息
      const errorMsg = response.data.msg || "获取供应商列表失败";
      console.error("获取供应商列表错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("获取供应商列表出错:", error);
    ElMessage.error("获取供应商列表失败，可能是因为参数错误或网络问题");
  }
  // 获取当前已有的工艺信息
  try {
    const response = await axios.get(
      baseUrl + "/api/carbon/getProductProcessesWithSupplier?productId=" + drawerProps.value.row.id
    );
    if (response.data && response.data.code === 200) {
      console.log("获取工艺信息成功111:", response.data.data);
      if (response.data.data.length > 0) {
        drawerProps.value.multiProcessId = response.data.data[0].id;
        drawerProps.value.supplierId = response.data.data[0].supplier;
        onSupplierChange(drawerProps.value.supplierId!);
      }
    } else {
      // 处理后端返回的错误信息
      const errorMsg = response.data.msg || "获取工艺信息失败";
      console.error("获取工艺信息错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("获取工艺信息出错:", error);
    ElMessage.error("获取工艺信息失败，可能是因为参数错误或网络问题");
  }
  drawerVisible.value = true;
};

// 提交数据（新增/编辑）
const ruleFormRef = ref<FormInstance>();
const handleSubmit = () => {
  // const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  // const userId = Number(userInfo.id) || 0; // 如果没有 id，则使用默认值 0
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;
    try {
      console.log("提交的数据：", drawerProps.value);
      const response = await axios.post(baseUrl + "/api/carbonMain/setProductAssemblyMultiProcess", {
        productId: drawerProps.value.row.id,
        multiProcessId: drawerProps.value.multiProcessId,
      });
      if (response.data && response.data.code === 200) {
        supplierList.value = response.data.data;
      } else {
        // 处理后端返回的错误信息
        const errorMsg = response.data.msg || "获取供应商列表失败";
        console.error("获取供应商列表错误:", errorMsg);
        ElMessage.error(errorMsg);
      }
      // 添加以下代码：通知父组件数据已更新
      ElMessage.success("工艺信息更新成功");
      emit("refresh");
      drawerVisible.value = false;
    } catch (error) {
      console.log(error);
    }
  });
};

const onSupplierChange = async (id: string | number) => {
  // 请求目标公司产品列表
  try {
    const response = await axios.get(baseUrl + "/api/carbon/getAllMultiProcessByCompanyId?companyID=" + id);
    if (response.data && response.data.code === 200) {
      productList.value = response.data.data || [];
      console.log("工艺列表：", productList.value);
    } else {
      ElMessage.error(response.data.msg || "获取目标公司工艺失败");
    }
  } catch (error) {
    console.error("获取目标公司工艺出错:", error);
    ElMessage.error("获取目标公司工艺失败，可能是因为参数错误或网络问题");
  }
};

defineExpose({
  acceptParams
});
</script>
