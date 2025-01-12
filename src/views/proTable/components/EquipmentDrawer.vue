<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}设备`">
    <el-form
      ref="ruleFormRef"
      label-width="100px"
      label-suffix=" :"
      :rules="rules"
      :disabled="drawerProps.isView"
      :model="drawerProps.row"
      :hide-required-asterisk="drawerProps.isView"
    >
      <el-form-item label="设备编号" prop="equipmentId">
        <el-input v-model="drawerProps.row!.equipmentId" placeholder="请填写设备编号" clearable></el-input>
      </el-form-item>
      <el-form-item label="设备名称" prop="equipmentName">
        <el-input v-model="drawerProps.row!.equipmentName" placeholder="请填写设备名称" clearable></el-input>
      </el-form-item>
      <el-form-item label="额定功率" prop="ratedPower">
        <el-input v-model="drawerProps.row!.ratedPower" placeholder="请填写额定功率" clearable></el-input>
      </el-form-item>
      <el-form-item label="功能描述" prop="functionDescription">
        <el-input
          type="textarea"
          v-model="drawerProps.row!.functionDescription"
          placeholder="请填写功能描述"
          clearable
          :rows="5"
        ></el-input>
      </el-form-item>
      <el-form-item label="操作文本" prop="safetyInstructions">
        <el-input
          type="textarea"
          v-model="drawerProps.row!.safetyInstructions"
          placeholder="请填写操作文本"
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

<script setup lang="ts" name="EquipmentDrawer">
import { ref, reactive } from "vue";
import { ElMessage, FormInstance } from "element-plus";
import { Equipment } from "@/api/interface";
import { equipmentList } from "@/assets/mock/mockData";

const rules = reactive({
  equipmentId: [{ required: true, message: "请填写设备编号" }], // 设备编号
  equipmentName: [{ required: true, message: "请填写设备名称" }], // 设备名称
  ratedPower: [{ required: true, message: "请填写额定功率" }], // 所需设备
  functionDescription: [{ required: true, message: "请填写功能描述" }], // 设备描述
  safetyInstructions: [{ required: true, message: "请填写操作文本" }] // 设备描述
});

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<Equipment.ResEquipment>;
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
        drawerProps.value.row.id = Date.now().toString();
        drawerProps.value.row.createTime = formatDate(new Date());
        equipmentList.value.push({ ...drawerProps.value.row });
      }
      //静态数组编辑数据
      else if (drawerProps.value.title === "编辑") {
        const index = equipmentList.value.findIndex(item => item.id === drawerProps.value.row.id);
        if (index !== -1) {
          equipmentList.value[index] = { ...drawerProps.value.row }; // 更新对应数据
        } else {
          console.error("未找到要编辑的数据");
        }
      }
      // 使用时间戳作为 ID);
      ElMessage.success({ message: `${drawerProps.value.title}设备成功！` });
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
