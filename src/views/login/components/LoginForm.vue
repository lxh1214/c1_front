<template>
  <div :class="['axure-form', themeClass]">
    <el-form ref="loginFormRef" :model="loginForm" :rules="loginRules" size="large" class="axure-form__body">
      <el-form-item prop="username" class="axure-form__item">
        <el-input v-model="loginForm.username" placeholder="用户名：kaiguan / jiegou / pentu / zhuzao / ziyuan">
          <template #prefix>
            <el-icon class="el-input__icon"><user /></el-icon>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item prop="password" class="axure-form__item">
        <el-input
          type="password"
          v-model="loginForm.password"
          placeholder="密码：123456"
          show-password
          autocomplete="new-password"
        >
          <template #prefix>
            <el-icon class="el-input__icon"><lock /></el-icon>
          </template>
        </el-input>
      </el-form-item>
    </el-form>
    <div class="login-btn">
      <el-button :icon="CircleClose" round @click="resetForm(loginFormRef)" size="large">重置</el-button>
      <el-button :icon="UserFilled" round @click="login(loginFormRef)" size="large" type="primary" :loading="loading">
        登录
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { HOME_URL } from "@/config";
import { getTimeState } from "@/utils";
import { Login } from "@/api/interface";
import { ElNotification } from "element-plus";
import { useUserStore } from "@/stores/modules/user";
import { useTabsStore } from "@/stores/modules/tabs";
import { useKeepAliveStore } from "@/stores/modules/keepAlive";
import { initDynamicRouter } from "@/routers/modules/dynamicRouter";
import { CircleClose, UserFilled } from "@element-plus/icons-vue";
import { loginApi } from "@/api/modules/user";
import type { ElForm } from "element-plus";

const router = useRouter();
const userStore = useUserStore();
const tabsStore = useTabsStore();
const keepAliveStore = useKeepAliveStore();

type FormInstance = InstanceType<typeof ElForm>;
const props = defineProps<{
  theme?: "light" | "dark";
}>();

const theme = computed(() => props.theme ?? "dark");
const themeClass = computed(() => `theme-${theme.value}`);

const loginFormRef = ref<FormInstance>();
const loginRules = reactive({
  username: [{ required: true, message: "请输入用户名", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }]
});

const loading = ref(false);
const loginForm = reactive<Login.ReqLoginForm>({
  username: "",
  password: ""
});

// login
const login = (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  formEl.validate(async valid => {
    if (!valid) return;
    loading.value = true;
    try {
      const res = await loginApi({ username: loginForm.username, password: loginForm.password });
      const user = res.data;
      // 登录成功
      userStore.setToken("dummy-token"); // 设置 token 以通过路由守卫
      userStore.setUserInfo(user);
      // 添加动态路由
      await initDynamicRouter();
      // 清空 tabs、keepAlive 数据
      tabsStore.closeMultipleTab();
      keepAliveStore.setKeepAliveName();
      // 等待路由注册完成后跳转首页，避免偶发 404
      await router.replace({ path: HOME_URL });
      ElNotification({
        title: getTimeState(),
        message: "欢迎登录产品碳足迹评价系统",
        type: "success",
        duration: 3000
      });
    } catch (error: any) {
      // 2. 错误区分处理
      let errorTitle = "登录失败";
      let errorMsg = "未知错误，请联系管理员";
      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;

        // 匹配 Go 后端的返回信息
        if (status === 400) {
          errorMsg = data.msg || "无效的请求参数";
        } else if (status === 401) {
          errorMsg = data.msg || "用户名或密码错误";
        } else if (status === 500) {
          errorMsg = data.msg || "服务器内部错误";
        } else if (data.msg) {
          errorMsg = data.msg;
        }
      } else if (error.msg) {
        errorMsg = error.msg;
      }
      // 弹出具体的错误提示
      ElNotification({
        title: errorTitle,
        message: errorMsg,
        type: "error",
        duration: 4000
      });
      console.error("Login process details:", error);
    } finally {
      loading.value = false;
    }
  });
};

// resetForm
const resetForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return;
  formEl.resetFields();
};

onMounted(() => {
  // 监听 enter 事件（调用登录）
  document.onkeydown = (e: KeyboardEvent) => {
    e = (window.event as KeyboardEvent) || e;
    if (e.code === "Enter" || e.code === "enter" || e.code === "NumpadEnter") {
      if (loading.value) return;
      login(loginFormRef.value);
    }
  };
});
</script>

<style scoped lang="scss">
@import "./login/login-form.scss";
</style>
