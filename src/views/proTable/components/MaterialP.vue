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
      <el-form-item label="物料名称" prop="materialName">
        <el-input v-model="drawerProps.row!.materialName" placeholder="请填写物料名称" clearable></el-input>
      </el-form-item>

      <el-form-item label="部件类型" prop="materialType">
        <el-select v-model="drawerProps.row!.materialType" placeholder="请选择部件类型" clearable>
          <el-option v-for="item in materialType" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="供应商名称" prop="supplierId">
        <el-select v-model="drawerProps.row!.supplierId" placeholder="请选择部件类型" clearable>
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
import { Material } from "@/api/interface";
// 修改这行引用，删除materialList的导入
// import { materialList, supplierList } from "@/assets/mock/mockData";
import { supplierList } from "@/assets/mock/mockData";
// 添加这行引用
import { getMaterialListData, setMaterialListData } from "@/utils/localStorageHandler";
import { materialType } from "@/utils/serviceDict";
import { getPurchased, purchasedList } from "@/utils/materialUtils";
const emit = defineEmits(["submit"]);

// 添加这行，从localStorage获取材料列表
const materialList = ref(getMaterialListData());

const rules: FormRules = {
  materialName: [{ required: true, message: "请输入物料名称", trigger: "blur" }],
  materialType: [{ required: true, message: "请选择部件类型", trigger: "change" }],
  supplierId: [{ required: true, message: "请选择供应商", trigger: "change" }]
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
      //静态数组新增数据
      if (drawerProps.value.title === "新增") {
        drawerProps.value.row.id = Date.now().toString(); //生成个id
        // 自动生成物料编号
        let maxMaterialIdNumber = 0;
        materialList.value.forEach(item => {
          if (item.materialId && item.materialId.startsWith("MP")) {
            const numPart = parseInt(item.materialId.substring(2));
            if (!isNaN(numPart) && numPart > maxMaterialIdNumber) {
              maxMaterialIdNumber = numPart;
            }
          }
        });
        // 新编号 = MP + (最大编号 + 1)，使用3位数格式
        const newMaterialIdNumber = maxMaterialIdNumber + 1;
        drawerProps.value.row.materialId = `MP${newMaterialIdNumber.toString().padStart(3, "0")}`;
        drawerProps.value.row.createTime = formatDate(new Date());
        drawerProps.value.row.sourceType = 2;
        materialList.value.push({ ...drawerProps.value.row }); //添加到物料表
        purchasedList.value = getPurchased(materialList.value); //筛选出外购
        // 添加这行保存数据到localStorage
        setMaterialListData(materialList.value);
      }
      //静态数组编辑数据
      else if (drawerProps.value.title === "编辑") {
        const index = materialList.value.findIndex(item => item.id === drawerProps.value.row.id);
        if (index !== -1) {
          materialList.value[index] = { ...drawerProps.value.row }; // 更新对应数据
          purchasedList.value = getPurchased(materialList.value);
          // 添加这行保存数据到localStorage
          setMaterialListData(materialList.value);
        } else {
          console.error("未找到要编辑的数据");
        }
      }
      // 添加以下代码：通知父组件数据已更新
      emit("submit");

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

defineExpose({
  acceptParams
});
</script>
