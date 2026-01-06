export type AsideThemeType = "light" | "inverted" | "dark";

export const asideTheme: Record<AsideThemeType, { [key: string]: string }> = {
  light: {
    "--el-logo-text-color": "#ffffff",
    "--el-menu-bg-color": "#162648",
    "--el-menu-hover-bg-color": "#0f1a35",
    "--el-menu-active-bg-color": "#0f1a35",
    "--el-menu-text-color": "#e0e0e0",
    "--el-menu-active-color": "#009688",
    "--el-menu-hover-text-color": "#ffffff",
    "--el-menu-horizontal-sub-item-height": "50px"
  },
  inverted: {
    "--el-logo-text-color": "#dadada",
    "--el-menu-bg-color": "#191a20",
    "--el-menu-hover-bg-color": "#000000",
    "--el-menu-active-bg-color": "#000000",
    "--el-menu-text-color": "#bdbdc0",
    "--el-menu-active-color": "#ffffff",
    "--el-menu-hover-text-color": "#ffffff",
    "--el-menu-horizontal-sub-item-height": "50px"
  },
  dark: {
    "--el-logo-text-color": "#dadada",
    "--el-menu-bg-color": "#141414",
    "--el-menu-hover-bg-color": "#000000",
    "--el-menu-active-bg-color": "#000000",
    "--el-menu-text-color": "#bdbdc0",
    "--el-menu-active-color": "#ffffff",
    "--el-menu-hover-text-color": "#ffffff",
    "--el-menu-horizontal-sub-item-height": "50px"
  }
};
