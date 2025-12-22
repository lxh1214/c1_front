<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}碳排因子`">
    <el-form
      ref="ruleFormRef"
      label-width="100px"
      label-suffix=" :"
      :rules="rules"
      :disabled="drawerProps.isView"
      :model="drawerProps.row"
      :hide-required-asterisk="drawerProps.isView"
    >
      <el-form-item v-if="drawerProps.title === '编辑' || drawerProps.title === '查看'" label="因子编号" prop="factorCode">
        <el-input v-model="drawerProps.row!.factorCode" placeholder="因子编号" clearable :disabled="true"></el-input>
      </el-form-item>
      <el-form-item label="因子名称" prop="factorLabel">
        <el-input v-model="drawerProps.row!.factorLabel" placeholder="请填写因子名称" clearable></el-input>
      </el-form-item>
      <el-form-item label="排放阶段" prop="emissionStage">
        <el-select v-model="drawerProps.row!.emissionStage" placeholder="请选择排放阶段" clearable>
          <el-option v-for="item in emissionStageType" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="因子数值" prop="factorValue">
        <el-input v-model="drawerProps.row!.factorValue" placeholder="请填写因子数值" clearable></el-input>
      </el-form-item>
      <el-form-item label="因子单位" prop="factorUnit">
        <el-select v-model="drawerProps.row!.factorUnit" placeholder="请选择因子单位" clearable>
          <el-option v-for="item in unitType" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="地域代表性" prop="region">
        <el-select v-model="drawerProps.row!.region" placeholder="请选择地域" clearable>
          <el-option v-for="item in regionType" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="数据时间" prop="dataYear">
        <el-date-picker
          v-model="drawerProps.row!.dataYear"
          type="year"
          placeholder="请选择数据时间"
          value-format="YYYY"
          clearable
        />
      </el-form-item>
      <el-form-item label="数据来源" prop="source">
        <el-input type="textarea" v-model="drawerProps.row!.source" placeholder="请填写数据来源" clearable :rows="5"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="drawerVisible = false">取消</el-button>
      <el-button type="primary" v-show="!drawerProps.isView" @click="handleSubmit">确定</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts" name="EmissionFactorDrawer">
import { ref, reactive } from "vue";
import { ElMessage, FormInstance } from "element-plus";
import { EmissionFactor } from "@/api/interface";
import { emissionStageType, unitType, regionType } from "@/utils/serviceDict";
import { createFactorApi, updateFactorApi } from "@/api/modules/emissionFactor";
const emit = defineEmits(["refresh"]);

const rules = reactive({
  factorCode: [{ required: false }], // 因子编号（新增时不需要，编辑时只读）
  factorLabel: [{ required: true, message: "请填写因子名称" }], // 碳排因子名称
  emissionStage: [{ required: true, message: "请选择排放阶段" }], // 排放阶段
  factorValue: [{ required: true, message: "请填写因子数值" }], // 因子数值
  factorUnit: [{ required: true, message: "请选择因子单位" }], // 因子单位
  region: [{ required: true, message: "请选择地域" }], // 地域
  dataYear: [{ required: true, message: "请填写数据时间" }], // 数据时间
  source: [{ required: true, message: "请填写数据来源" }] // 数据来源
});

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<EmissionFactor.ResEmissionFactor>;
  allFactors?: EmissionFactor.ResEmissionFactor[];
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
  // 确保 factorCode 字段存在（编辑和查看时）
  if (params.title === "编辑" || params.title === "查看") {
    if (!drawerProps.value.row.factorCode && params.row) {
      // 如果 row 中没有 factorCode，尝试从原始数据中获取
      drawerProps.value.row.factorCode = params.row.factorCode;
    }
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
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;

    try {
      if (drawerProps.value.title === "新增") {
        drawerProps.value.row.createTime = formatDate(new Date());
        await createFactorApi({
          factorLabel: drawerProps.value.row.factorLabel!,
          emissionStage: Number(drawerProps.value.row.emissionStage),
          factorValue: Number(drawerProps.value.row.factorValue),
          region: Number(drawerProps.value.row.region),
          factorUnit: Number(drawerProps.value.row.factorUnit),
          source: drawerProps.value.row.source!,
          dataYear: drawerProps.value.row.dataYear!,
          createTime: drawerProps.value.row.createTime
        });
      } else {
        await updateFactorApi({
          factorCode: drawerProps.value.row.factorCode!,
          factorLabel: drawerProps.value.row.factorLabel!,
          emissionStage: Number(drawerProps.value.row.emissionStage),
          factorValue: Number(drawerProps.value.row.factorValue),
          region: Number(drawerProps.value.row.region),
          factorUnit: Number(drawerProps.value.row.factorUnit),
          source: drawerProps.value.row.source!
        });
      }

      ElMessage.success(`${drawerProps.value.title}碳排因子成功！`);
      emit("refresh");
      drawerVisible.value = false;
    } catch (error) {
      // 错误已由后端返回处理，无需额外处理
    }
  });
};

defineExpose({
  acceptParams
});
</script>
