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
      <el-form-item label="设备编码" prop="id" v-if="drawerProps.title !== '新增'">
        <el-input v-model="drawerProps.row!.id" placeholder="设备编码" disabled></el-input>
      </el-form-item>
      <el-form-item label="设备名称" prop="equipmentName">
        <el-input v-model="drawerProps.row!.equipmentName" placeholder="请填写设备名称" clearable></el-input>
      </el-form-item>
      <el-form-item label="生产厂家" prop="manufacturer">
        <el-input v-model="drawerProps.row!.manufacturer" placeholder="请填写生产厂家" clearable></el-input>
      </el-form-item>
      <el-form-item label="额定功率" prop="ratedPower">
        <el-input v-model="drawerProps.row!.ratedPower" placeholder="请填写额定功率" clearable></el-input>
      </el-form-item>
      <el-form-item label="工作功率" prop="workingPower">
        <el-input v-model="drawerProps.row!.workingPower" placeholder="请填写工作功率" clearable></el-input>
      </el-form-item>
      <el-form-item label="空闲功率" prop="idlePower">
        <el-input v-model="drawerProps.row!.idlePower" placeholder="请填写空闲功率" clearable></el-input>
      </el-form-item>
      <el-form-item label="容量" prop="capacity">
        <el-input v-model="drawerProps.row!.capacity" placeholder="请填写容量" clearable></el-input>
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
import { useUserStore } from "@/stores/modules/user";
const emit = defineEmits(["refresh"]);

const userStore = useUserStore();

const rules = reactive({
  equipmentName: [{ required: true, message: "请填写设备名称" }], // 设备名称
  manufacturer: [{ required: true, message: "请填写生产厂家" }],
  ratedPower: [{ required: true, message: "请填写额定功率" }],
  workingPower: [{ required: true, message: "请填写工作功率" }],
  idlePower: [{ required: true, message: "请填写空闲功率" }],
  capacity: [{ required: true, message: "请填写容量" }],
  functionDescription: [{ required: true, message: "请填写功能描述" }] // 设备描述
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

// 提交数据（新增/编辑）
const ruleFormRef = ref<FormInstance>();
const handleSubmit = () => {
  const organizationId = userStore.userInfo.organizationId;
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;
    try {
      const data = {
        equipmentName: drawerProps.value.row.equipmentName!,
        organizationId: organizationId,
        manufacturer: drawerProps.value.row.manufacturer || "",
        ratedPower: Number(drawerProps.value.row.ratedPower) || 0,
        workingPower: Number(drawerProps.value.row.workingPower) || 0,
        idlePower: Number(drawerProps.value.row.idlePower) || 0,
        capacity: Number(drawerProps.value.row.capacity) || 0,
        functionDescription: drawerProps.value.row.functionDescription || ""
      };

      if (drawerProps.value.title === "新增") {
        await createEquipmentApi(data);
        ElMessage.success("新增设备成功！");
        emit("refresh");
        drawerVisible.value = false;
      } else if (drawerProps.value.title === "编辑") {
        await updateEquipmentApi({
          id: drawerProps.value.row.id!,
          ...data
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
