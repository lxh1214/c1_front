<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}外购物料`">
    <el-form
      ref="ruleFormRef"
      label-width="100px"
      label-suffix=" :"
      :rules="rules"
      :disabled="drawerProps.isView"
      :model="drawerProps.row"
      :hide-required-asterisk="drawerProps.isView"
    >
      <el-form-item label="物料名称" prop="productId">
        <template v-if="drawerProps.isView">
          <span>{{ drawerProps.row.materialName }}</span>
        </template>
        <el-select
          v-else
          v-model="drawerProps.row!.productId"
          placeholder="请选择物料名称"
          clearable
          :disabled="!drawerProps.row.supplierName"
        >
          <el-option v-for="item in productList" :key="item.id" :label="item.productName" :value="item.id" />
        </el-select>
      </el-form-item>

      <el-form-item label="部件类型" prop="materialType">
        <el-select v-model="drawerProps.row!.materialType" placeholder="请选择部件类型" clearable>
          <el-option v-for="item in materialType" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="供应商名称" prop="supplierName">
        <el-select v-model="drawerProps.row!.supplierName" placeholder="请选择供应商" clearable @change="onSupplierChange">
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
import { materialType } from "@/utils/serviceDict";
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

interface MaterialRow {
  id?: number;
  materialName?: string;
  materialType?: string;
  owner?: number;
  supplierName?: string;
  createTime?: string;
  sourceType?: number;
  status?: number;
  pcfValue?: number;
  productId?: number;
}

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<MaterialRow>;
  supplierId?: string; // 可选属性，用于显示供应商名称
}

const drawerVisible = ref(false);
const drawerProps = ref<DrawerProps>({
  isView: false,
  title: "",
  row: {}
});

// 接收父组件传过来的参数
const acceptParams = async (params: DrawerProps) => {
  drawerProps.value = params;
  if (drawerProps.value.row.materialType) {
    drawerProps.value.row.materialType = String(drawerProps.value.row.materialType);
  }
  try {
    //数据库
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0; // 如果没有 id，则使用默认值 0
    const response = await axios.post(baseUrl + "/api/carbon/getAllSuppliersExceptUserId", {
      userId: userId
    });
    if (response.data && response.data.code === 200) {
      supplierList.value = response.data.data;
      console.log("获取供应商列表成功:", supplierList.value);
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
  drawerVisible.value = true;
};

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // 月份从0开始，因此需要加1
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// 提交数据（新增/编辑）
const ruleFormRef = ref<FormInstance>();
const handleSubmit = () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0; // 如果没有 id，则使用默认值 0
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;
    try {
      //静态数组新增数据
      if (drawerProps.value.title === "新增") {
        drawerProps.value.row.id = Date.now();
        drawerProps.value.row.createTime = formatDate(new Date());
        const product = productList.value.find(item => item.id === drawerProps.value.row.productId);
        let productName = product ? product.productName : "";
        const response = await axios.post(baseUrl + "/api/carbon/createMaterial", {
          owner: userId,
          materialType: Number(drawerProps.value.row.materialType),
          sourceType: 2,
          productId: drawerProps.value.row.productId,
          MaterialName: productName
        });
        if (response.data && response.data.code === 200) {
          ElMessage.success("新增外购数据成功！");
          emit("refresh"); // 通知父组件刷新
        } else {
          ElMessage.error(response.data.msg || "新增外购数据失败");
        }
      }
      //静态数组编辑数据
      else if (drawerProps.value.title === "编辑") {
        const response = await axios.post(baseUrl + "/api/carbon/editMaterial", {
          id: drawerProps.value.row.id, // 编辑时需要传id
          materialName: drawerProps.value.row.materialName,
          owner: userId,
          materialType: Number(drawerProps.value.row.materialType)
        });
        if (response.data && response.data.code === 200) {
          ElMessage.success("更新外购数据成功！");
          emit("refresh"); // 通知父组件刷新
        } else {
          ElMessage.error(response.data.msg || "更新外购数据失败");
        }
      }
      // 添加以下代码：通知父组件数据已更新
      emit("refresh");
      drawerVisible.value = false;
    } catch (error) {
      console.log(error);
    }
  });
};

const onSupplierChange = async (id: string | number) => {
  // 获取当前用户id
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;

  // 请求目标公司产品列表
  try {
    const response = await axios.post(baseUrl + "/api/carbon/getTargetCompanyProductsExceptCurrentUser", {
      currentUserId: userId,
      targetCompanyId: id
    });
    if (response.data && response.data.code === 200) {
      console.log("目标公司产品列表：", response.data.data);
      productList.value = response.data.data || [];
      // 你可以在这里对数据做进一步处理
    } else {
      ElMessage.error(response.data.msg || "获取目标公司产品失败");
    }
  } catch (error) {
    console.error("获取目标公司产品出错:", error);
    ElMessage.error("获取目标公司产品失败，可能是因为参数错误或网络问题");
  }
};

defineExpose({
  acceptParams
});
</script>
