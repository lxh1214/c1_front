import { API_BASE } from "@/api/config/servicePort";
import { Project } from "@/api/interface";
import http from "@/api/index";

/**
 * @name 项目管理模块
 */

// 获取项目范围
export const getProjectRangeApi = (params: { projectId: string | number }) => {
  return http.get<{ systemBoundary: string }>(API_BASE + "/getProjectRange", params);
};

// 获取项目列表
export const getProjectsListApi = (params: Project.ReqGetProjectsList) => {
  return http.post<Project.ResProject[]>(API_BASE + "/getProjectList", params);
};

// 删除项目
export const deleteProjectApi = (params: { id: string | number }) => {
  return http.post(API_BASE + "/deleteProject", params);
};

// 新建项目
export const createProjectApi = (params: Project.ReqCreateProject) => {
  return http.post<{ id: number }>(API_BASE + "/createNewProject", params);
};

// 重新核算项目
export const recalculateProjectApi = (params: { projectId: number }) => {
  return http.post<{ newProjectId: number }>(API_BASE + "/recalculateProject", params);
};

// 更新项目状态
export const updateProjectStatusApi = (params: { projectId: number; status: number }) => {
  return http.post(API_BASE + "/updateProjectStatus", params);
};

