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
      <el-form-item label="序列号" prop="equipmentId">
        <el-input v-model="drawerProps.row!.equipmentId" placeholder="请填写序列号" clearable></el-input>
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
import { createEquipmentApi, updateEquipmentApi } from "@/api/modules/equipment";
const emit = defineEmits(["refresh"]);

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
const acceptParams = async (params: DrawerProps) => {
  drawerProps.value = params;
  drawerVisible.value = true;
};

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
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
  const userId = Number(userInfo.id) || 0;
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;
    try {
      if (drawerProps.value.title === "新增") {
        drawerProps.value.row.createTime = formatDate(new Date());
        await createEquipmentApi({
          userId: userId,
          equipmentId: drawerProps.value.row.equipmentId!,
          equipmentName: drawerProps.value.row.equipmentName!,
          ratedPower: Number(drawerProps.value.row.ratedPower),
          functionDescription: drawerProps.value.row.functionDescription!,
          safetyInstructions: drawerProps.value.row.safetyInstructions!
        });
        ElMessage.success("新增设备成功！");
        emit("refresh");
        drawerVisible.value = false;
      } else if (drawerProps.value.title === "编辑") {
        await updateEquipmentApi({
          id: drawerProps.value.row.id!,
          equipmentId: drawerProps.value.row.equipmentId,
          equipmentName: drawerProps.value.row.equipmentName!,
          ratedPower: Number(drawerProps.value.row.ratedPower),
          functionDescription: drawerProps.value.row.functionDescription!,
          safetyInstructions: drawerProps.value.row.safetyInstructions!
        });
        ElMessage.success("修改设备信息成功！");
        emit("refresh");
        drawerVisible.value = false;
      }
    } catch (error) {
      console.log(error);
    }
  });
};

defineExpose({
  acceptParams
});
</script>
