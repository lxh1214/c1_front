<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}供应商`">
    <!-- 查看模式：显示所有信息（只读） -->
    <el-form v-if="drawerProps.isView" label-width="120px" label-suffix=" :" :model="drawerProps.row">
      <el-form-item label="营业执照号码">
        <el-input v-model="drawerProps.row!.license" disabled />
      </el-form-item>
      <el-form-item label="供应商名称">
        <el-input v-model="drawerProps.row!.name" disabled />
      </el-form-item>
      <el-form-item label="联系人姓名">
        <el-input v-model="drawerProps.row!.contactName" disabled />
      </el-form-item>
      <el-form-item label="联系人邮箱">
        <el-input v-model="drawerProps.row!.contactEmail" disabled />
      </el-form-item>
      <el-form-item label="联系人电话">
        <el-input v-model="drawerProps.row!.contactPhone" disabled />
      </el-form-item>
      <el-form-item label="供应商类型">
        <el-select v-model="drawerProps.row!.parentCategory" disabled>
          <el-option v-for="item in orgCategory" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
      <!-- <el-form-item label="公钥信息" v-if="drawerProps.isView">
        <el-input
          v-model="drawerProps.row!.publicKey"
          type="textarea"
          :rows="3"
          readonly
          placeholder="公钥信息将在此显示"
          clearable
        />
      </el-form-item> -->
    </el-form>

    <!-- 编辑模式：仅显示供应商类型下拉框 -->
    <el-form v-else ref="ruleFormRef" label-width="120px" label-suffix=" :" :rules="rules" :model="drawerProps.row">
      <el-form-item label="组织类型" prop="parentCategory">
        <el-select v-model="drawerProps.row!.parentCategory" placeholder="请选择组织类型" clearable>
          <el-option v-for="item in orgCategory" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="drawerVisible = false">取消</el-button>
      <el-button type="primary" v-show="!drawerProps.isView" @click="handleSubmit">确定</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts" name="organizationDrawer">
import { ref } from "vue";
import { ElMessage, FormRules } from "element-plus";
import { Organization } from "@/api/interface";
import { orgCategory } from "@/utils/serviceDict";
import { updateOrganizationCategoryApi } from "@/api/modules/organization";
import { useUserStore } from "@/stores/modules/user";

const userStore = useUserStore();
const emit = defineEmits(["refresh"]);

const rules: FormRules = {
  parentCategory: [{ required: false, message: "请选择组织类型", trigger: "change" }]
};

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<Organization.ResOrgRelation>;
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

// 提交数据 - 仅处理编辑供应商类型
const handleSubmit = async () => {
  if (drawerProps.value.title !== "编辑") return;
  const parentOrgId = drawerProps.value.row.id;
  const organizationId = userStore.userInfo.organizationId;

  if (!parentOrgId || !organizationId) {
    ElMessage.error("缺少必要的参数信息");
    return;
  }

  try {
    await updateOrganizationCategoryApi({
      organizationId: String(organizationId),
      parentOrganizationId: String(parentOrgId),
      parentCategory: Number(drawerProps.value.row.parentCategory)
    });
    ElMessage.success("供应商类型更新成功");
    emit("refresh");
  } catch (error) {
    console.error("更新供应商类型出错:", error);
    ElMessage.error("更新供应商类型失败");
  }
};

defineExpose({
  acceptParams
});
</script>
