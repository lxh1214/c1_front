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
import { ref, reactive, onMounted } from "vue";
import { ElMessage, FormInstance } from "element-plus";
import { Product, ProductTree } from "@/api/interface";
import { getProductListData, setProductListData, getProductTreeData, setProductTreeData } from "@/utils/localStorageHandler";

const rules = reactive({
  productId: [{ required: true, message: "请输入产品编号", trigger: "blur" }], // 产品编号
  productName: [{ required: true, message: "请输入产品名称", trigger: "blur" }], // 产品名称
  description: [{ required: true, message: "请输入产品描述", trigger: "blur" }] // 产品描述
});

interface DrawerProps {
  owner: string;
  title: string;
  isView: boolean;
  row: Partial<Product.ResProduct>;
}
/**实际使用的产品列表 */
const fetchedProductList = ref<Partial<Product.ResProduct>[]>([]);
const fetchedProductTree = ref<Partial<ProductTree.ResProduct_Tree>[]>([]);
const emit = defineEmits(["submit"]);

onMounted(() => {
  fetchedProductList.value = getProductListData();
  fetchedProductTree.value = getProductTreeData();
});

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
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;
    try {
      //静态数组新增数据
      if (drawerProps.value.title === "新增") {
        // productList新增编号
        let maxproductId = fetchedProductList.value.reduce((max, item) => Math.max(max, parseInt(item.id as string)), 0);
        let newproductId = (maxproductId + 1).toString();
        drawerProps.value.row.id = newproductId;
        drawerProps.value.row.productId = `P00${newproductId}`;
        drawerProps.value.row.createTime = formatDate(new Date());
        drawerProps.value.row.owner = drawerProps.value.owner;
        // productTree新增树根
        let maxId = fetchedProductTree.value.reduce((max, item) => Math.max(max, parseInt(item.id as string)), 0);
        let newId = (maxId + 1).toString();
        let treeId = `T00${newId}`;
        fetchedProductTree.value.push({
          id: newId,
          treeId: treeId,
          treeType: "2",
          node: [{ index: "-1", position: { x: 100, y: 100 } }],
          edge: []
        });
        drawerProps.value.row.treeId = newId;
        fetchedProductList.value.push({ ...drawerProps.value.row });
      }
      //静态数组编辑数据
      else if (drawerProps.value.title === "编辑") {
        const index = fetchedProductList.value.findIndex(item => item.id === drawerProps.value.row.id);
        if (index !== -1) {
          fetchedProductList.value[index] = { ...drawerProps.value.row }; // 更新对应数据
        } else {
          console.error("未找到要编辑的数据");
        }
      }
      // 使用时间戳作为 ID);
      ElMessage.success({ message: `${drawerProps.value.title}产品成功！` });
      drawerVisible.value = false;
      setProductListData(fetchedProductList.value);
      setProductTreeData(fetchedProductTree.value);
      emit("submit"); // 触发 submit 事件并传递数据给父组件
    } catch (error) {
      console.log(error);
    }
  });
};

defineExpose({
  acceptParams
});
</script>
