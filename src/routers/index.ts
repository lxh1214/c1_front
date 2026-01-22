import { createRouter, createWebHashHistory } from "vue-router";
import { useUserStore } from "@/stores/modules/user";
import { useAuthStore } from "@/stores/modules/auth";
import { LOGIN_URL, ROUTER_WHITE_LIST } from "@/config";
import { initDynamicRouter } from "@/routers/modules/dynamicRouter";
import { staticRouter, errorRouter } from "@/routers/modules/staticRouter";
import NProgress from "@/config/nprogress";
import { getUserActiveProjectIdApi } from "@/api/modules/user";
import { ElMessage } from "element-plus";

/**
 * @description 📚 路由参数配置简介
 * @param path ==> 路由菜单访问路径
 * @param name ==> 路由 name (对应页面组件 name, 可用作 KeepAlive 缓存标识 && 按钮权限筛选)
 * @param redirect ==> 路由重定向地址
 * @param component ==> 视图文件路径
 * @param meta ==> 路由菜单元信息
 * @param meta.icon ==> 菜单和面包屑对应的图标
 * @param meta.title ==> 路由标题 (用作 document.title || 菜单的名称)
 * @param meta.activeMenu ==> 当前路由为详情页时，需要高亮的菜单
 * @param meta.isLink ==> 路由外链时填写的访问地址
 * @param meta.isHide ==> 是否在菜单中隐藏 (通常列表详情页需要隐藏)
 * @param meta.isFull ==> 菜单是否全屏 (示例：数据大屏页面)
 * @param meta.isAffix ==> 菜单是否固定在标签页中 (首页通常是固定项)
 * @param meta.isKeepAlive ==> 当前路由是否缓存
 * */
// 创建路由实例
const router = createRouter({
  history: createWebHashHistory(),
  // 包含所有路由信息
  routes: [...staticRouter, ...errorRouter],
  strict: false,
  // 路由跳转时返回页面顶部
  scrollBehavior: () => ({ left: 0, top: 0 })
});

/**
 * @description 路由拦截 beforeEach，路由跳转之前执行
 * */
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore();
  const authStore = useAuthStore();

  // 显示页面加载进度条
  NProgress.start();

  // 2.动态设置标题
  const title = import.meta.env.VITE_GLOB_APP_TITLE;
  document.title = to.meta.title ? `${to.meta.title} - ${title}` : title;

  // 3.判断是否进入登录页，如果是且已登录则页面跳转回原页面
  if (to.path.toLocaleLowerCase() === LOGIN_URL) {
    if (userStore.token) return next(from.fullPath);
    resetRouter();
    return next();
  }

  // 4.判断访问页面是否在路由白名单地址(静态路由)中，如果存在直接放行
  if (ROUTER_WHITE_LIST.includes(to.path)) return next();

  // 5.判断是否有 Token，没有重定向到 login 页面
  if (!userStore.token) return next({ path: LOGIN_URL, replace: true });

  // 6.如果没有菜单列表，就重新请求菜单列表并添加动态路由
  if (!authStore.authMenuListGet.length) {
    await initDynamicRouter();
    return next({ ...to, replace: true });
  }

  // 7.检测是否是 /lca/ 开头的路由
  if (to.path.startsWith('/lca/')) {
    try {
      // 从 localStorage 获取 userId
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
      const userId = Number(userInfo.id);
      
      if (!userId) {
        ElMessage.error("无法获取用户信息，请重新登录");
        return next({ path: LOGIN_URL, replace: true });
      }
      // 调用接口获取 activeProjectId
      const response = await getUserActiveProjectIdApi({ userId });
      const activeProjectId = response.data?.activeProjectId;
      
      // 如果路径中已经有 projectId
      const pathProjectIdMatch = to.path.match(/\/(\d+)/);
      const pathProjectId = pathProjectIdMatch ? Number(pathProjectIdMatch[1]) : null;
      
      if (activeProjectId) {
        // 如果有 activeProjectId
        let newPath = to.path;
        if (/\/\d+/.test(to.path)) {
          // 如果路径中有数字，替换第一个数字为 activeProjectId
          newPath = to.path.replace(/\/\d+/, `/${activeProjectId}`);
        } else {
          // 如果路径中没有数字，根据父级菜单跳转到对应的默认子路由
          if (to.path === '/lca/inventory') {
            // 清单分析 -> activityList
            newPath = `/lca/inventory/activityList/${activeProjectId}`;
          } else if (to.path === '/lca/impact') {
            // 影响评价 -> factorSelect
            newPath = `/lca/impact/factorSelect/${activeProjectId}`;
          } else {
            // 其他路径，直接追加 activeProjectId
            newPath = `${to.path}/${activeProjectId}`;
          }
        }
        
        // 如果路径发生了变化，进行跳转
        if (newPath !== to.path) {
          return next({ path: newPath, replace: true });
        }
      } else if (pathProjectId) {
        return next();
      } else {
        ElMessage.warning("请先选择当前项目");
        return next({ path: "/project/index", replace: true });
      }
    } catch (error) {
      console.error("获取 activeProjectId 失败:", error);
      ElMessage.error("获取项目信息失败，请重试");
      return next({ path: "/project/index", replace: true });
    }
  }

  // 8.存储 routerName 做按钮权限筛选
  authStore.setRouteName(to.name as string);

  // 9.正常访问页面
  next();
});

/**
 * @description 重置路由
 * */
export const resetRouter = () => {
  const authStore = useAuthStore();
  authStore.flatMenuListGet.forEach(route => {
    const { name } = route;
    if (name && router.hasRoute(name)) router.removeRoute(name);
  });
};

/**
 * @description 路由跳转错误
 * */
router.onError(error => {
  NProgress.done();
  console.warn("路由错误", error.message);
});

/**
 * @description 路由跳转结束
 * */
router.afterEach(() => {
  NProgress.done();
});

export default router;
