<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}物料`">
    <el-form
      ref="ruleFormRef"
      label-width="100px"
      label-suffix=" :"
      :rules="rules"
      :disabled="drawerProps.isView"
      :model="drawerProps.row"
      :hide-required-asterisk="drawerProps.isView"
    >
      <el-form-item label="物料名称" prop="materialName">
        <el-input v-model="drawerProps.row!.materialName" placeholder="请填写物料名称" clearable></el-input>
      </el-form-item>

      <el-form-item label="部件类型" prop="materialType">
        <el-select v-model="drawerProps.row!.materialType" placeholder="请选择部件类型" clearable>
          <el-option v-for="item in materialType" :key="item.value" :label="item.label" :value="item.value" />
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
import { ref, onMounted } from "vue";
import { ElMessage, FormInstance, FormRules } from "element-plus";
import { Material, ProductTree } from "@/api/interface";
// 删除这行导入
// import { materialList } from "@/assets/mock/mockData";
// 添加这行导入
import { getMaterialListData, setMaterialListData, getProductTreeData, setProductTreeData } from "@/utils/localStorageHandler";
import { materialType } from "@/utils/serviceDict";
import { getSelfMade, selfMadeList } from "@/utils/materialUtils";

// 添加本地materialList引用
const materialList = ref(getMaterialListData());
const fetchedProductTree = ref<Partial<ProductTree.ResProduct_Tree>[]>([]);

const rules: FormRules = {
  materialId: [{ required: true, message: "请输入物料编号", trigger: "blur" }],
  materialName: [{ required: true, message: "请输入物料名称", trigger: "blur" }],
  materialType: [{ required: true, message: "请选择部件类型", trigger: "change" }]
};

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<Material.ResMaterial>;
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
      //后端启用调用新增或编辑方法
      // await drawerProps.value.api!(drawerProps.value.row);
      //静态数组新增数据
      if (drawerProps.value.title === "新增") {
        let maxproductId = materialList.value.reduce((max, item) => Math.max(max, parseInt(item.id as string)), 0);
        let newproductId = (maxproductId + 1).toString();
        drawerProps.value.row.id = newproductId;
        drawerProps.value.row.materialId = `ML0${newproductId}`;
        drawerProps.value.row.createTime = formatDate(new Date());
        drawerProps.value.row.sourceType = 1;
        // 添加新的树
        let maxId = fetchedProductTree.value.reduce((max, item) => Math.max(max, parseInt(item.id as string)), 0);
        let newId = (maxId + 1).toString();
        let treeId = `T00${newId}`;
        fetchedProductTree.value.push({
          id: newId,
          treeId: treeId,
          treeType: "2",
          node: ["-1"],
          edge: []
        });
        drawerProps.value.row.treeId = newId;
        materialList.value.push({ ...drawerProps.value.row }); //添加到物料表
        selfMadeList.value = getSelfMade(materialList.value);
        setMaterialListData(materialList.value);
        setProductTreeData(fetchedProductTree.value);
      }
      //静态数组编辑数据
      else if (drawerProps.value.title === "编辑") {
        const index = materialList.value.findIndex(item => item.id === drawerProps.value.row.id);
        if (index !== -1) {
          materialList.value[index] = { ...drawerProps.value.row }; // 更新对应数据
          selfMadeList.value = getSelfMade(materialList.value);
          // 添加这行来保存数据
          setMaterialListData(materialList.value);
        } else {
          console.error("未找到要编辑的数据");
        }
      }
      // 使用时间戳作为 ID);
      ElMessage.success({ message: `${drawerProps.value.title}物料成功！` });
      //后端启用时刷新列表
      // drawerProps.value.getTableList!();
      drawerVisible.value = false;
    } catch (error) {
      console.log(error);
    }
  });
};

onMounted(() => {
  fetchedProductTree.value = getProductTreeData();
});

defineExpose({
  acceptParams
});
</script>
