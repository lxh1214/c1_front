// import { defineStore } from "pinia";
// import { UserState } from "@/stores/interface";
// import piniaPersistConfig from "@/config/piniaPersist";

// export const useUserStore = defineStore({
//   id: "geeker-user",
//   state: (): UserState => ({
//     token: "",
//     userInfo: { name: "Geeker" }
//   }),
//   getters: {},
//   actions: {
//     // Set Token
//     setToken(token: string) {
//       this.token = token;
//     },
//     // Set setUserInfo
//     setUserInfo(userInfo: UserState["userInfo"]) {
//       this.userInfo = userInfo;
//     }
//   },
//   persist: piniaPersistConfig("geeker-user")
// });
import { defineStore } from "pinia";
import piniaPersistConfig from "@/config/piniaPersist";
import { userList } from "@/assets/mock/mockData";
import { User } from "@/api/interface";

export const useUserStore = defineStore("user", {
  state: () => ({
    token: "",
    userInfo: {} as User.ResUser
  }),
  actions: {
    login(username: string, password: string) {
      const user = userList.value.find(user => user.userName === username && user.password === password);
      if (user) {
        this.setToken("dummy-token"); // 生成一个假的 token
        this.setUserInfo(user);
        return true;
      } else {
        return false;
      }
    },
    logout() {
      this.setToken("");
      this.setUserInfo({} as User.ResUser);
    },
    loadUserFromLocalStorage() {
      const token = localStorage.getItem("token");
      const userInfo = localStorage.getItem("userInfo");
      if (token && userInfo) {
        this.setToken(token);
        this.setUserInfo(JSON.parse(userInfo));
      }
    },
    setToken(token: string) {
      this.token = token;
      localStorage.setItem("token", token);
    },
    setUserInfo(userInfo: any) {
      this.userInfo = userInfo;
      localStorage.setItem("userInfo", JSON.stringify(userInfo));
    }
  },
  persist: piniaPersistConfig("user") // 添加持久化配置
});
