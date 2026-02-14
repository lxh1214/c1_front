import { defineStore } from "pinia";
import piniaPersistConfig from "@/config/piniaPersist";
import { User } from "@/api/interface";

export const useUserStore = defineStore("user", {
  state: () => ({
    token: "",
    userInfo: {} as User.ResUser,
  }),
  actions: {
    setToken(token: string) {
      this.token = token;
    },
    setUserInfo(userInfo: User.ResUser) {
      this.userInfo = userInfo;
    }
  },
  persist: piniaPersistConfig("user")
});
