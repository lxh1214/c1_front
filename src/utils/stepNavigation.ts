/**
 * 统一的步骤导航管理工具
 * 用于根据项目范围、外协工艺、分配节点等条件动态显示步骤和计算导航路径
 */

import { getProjectRangeApi } from "@/api/modules/project";
import { getMultiProcessPCFApi } from "@/api/modules/multiProcess";
import { getAllFlowchartsApi } from "@/api/modules/flowchart";

export interface StepNavigationConfig {
  projectRange: string; // 项目范围，如 "从大门到大门"
  hasMultiProcess: boolean; // 是否有外协工艺
  hasAllocation: boolean; // 是否有分配节点
}

/**
 * 所有可能的步骤定义
 */
export const ALL_STEPS = {
  ACTIVITY_ANALYSIS: "产品碳排放源分析",
  MATERIAL_COLLECTION: "外购原材料碳排放值收集",
  MULTI_PROCESS_COLLECTION: "外协工艺碳排放值收集",
  ALLOCATION_CONFIG: "分配参数配置",
  INVENTORY_DATA_COLLECTION: "生命周期清单数据收集表" // 影响评价的第一步
} as const;

/**
 * 步骤路径映射
 * 每个步骤名称对应一个路径模板（不包含项目ID）
 */
export const STEP_PATH_MAP: Record<string, string> = {
  [ALL_STEPS.ACTIVITY_ANALYSIS]: "/lca/inventory/activityList",
  [ALL_STEPS.MATERIAL_COLLECTION]: "/lca/inventory/structureTree",
  [ALL_STEPS.MULTI_PROCESS_COLLECTION]: "/lca/inventory/multiProcessRequest",
  [ALL_STEPS.ALLOCATION_CONFIG]: "/lca/inventory/allocationIndex",
  [ALL_STEPS.INVENTORY_DATA_COLLECTION]: "/lca/impact/index"
} as const;

/**
 * 根据配置计算应该显示的步骤
 * @param config 步骤导航配置
 * @returns 应该显示的步骤数组
 */
export function calculateSteps(config: StepNavigationConfig): string[] {
  const { projectRange, hasMultiProcess, hasAllocation } = config;
  const steps: string[] = [];

  // 第一步：产品碳排放源分析
  steps.push(ALL_STEPS.ACTIVITY_ANALYSIS);
    // 第二步：分配参数配置（有分配节点时显示）
  if (hasAllocation) {
    steps.push(ALL_STEPS.ALLOCATION_CONFIG);
  }

  // 如果是从大门到大门，只显示第一步
  if ( projectRange === "从大门到大门") {
    return steps;
  }

  // 第二步：外购原材料碳排放值收集（非"从大门到大门"时显示）
  steps.push(ALL_STEPS.MATERIAL_COLLECTION);

  // 第三步：外协工艺碳排放值收集（有外协工艺时显示）
  if (hasMultiProcess) {
    steps.push(ALL_STEPS.MULTI_PROCESS_COLLECTION);
  }

  return steps;
}

/**
 * 检查流程图数据中是否有分配节点
 * @param flowChartData 流程图数据
 * @param projectId 项目ID（可选，用于过滤）
 * @returns 是否有分配节点
 */
export function checkHasAllocation(flowChartData: any[], projectId?: string | number): boolean {
  if (!flowChartData || flowChartData.length === 0) {
    return false;
  }

  return flowChartData.some((flowChart: any) => {
    // 如果提供了 projectId，先过滤项目
    if (projectId && flowChart.projectId?.toString() !== projectId.toString()) {
      return false;
    }

    // 检查是否有分配节点
    return flowChart.nodes?.some((node: any) =>
      node.inputNodes?.some((input: any) => input.dataSource === "分配获取")
    );
  });
}

/**
 * 获取步骤在当前步骤列表中的索引
 * @param steps 步骤列表
 * @param stepName 步骤名称
 * @returns 步骤索引，如果不存在返回 -1
 */
export function getStepIndex(steps: string[], stepName: string): number {
  return steps.indexOf(stepName);
}

/**
 * 获取导航配置所需的所有数据
 * @param projectId 项目ID
 * @returns 导航配置对象
 */
export async function fetchNavigationConfig(
  projectId: string | number
): Promise<StepNavigationConfig> {
  try {
    // 并行获取所有需要的数据
    const [projectRangeRes, multiProcessRes, flowChartRes] = await Promise.all([
      getProjectRangeApi({ projectId }).catch(() => ({ data: { systemBoundary: "" } })),
      getMultiProcessPCFApi({ projectId }).catch(() => ({ data: [] })),
      getAllFlowchartsApi({ projectId }).catch(() => ({ data: [] }))
    ]);

    const projectRange = projectRangeRes.data?.systemBoundary || "";
    
    // 判断是否有外协工艺（如果返回数组且长度大于0，说明有外协工艺）
    const hasMultiProcess = Array.isArray(multiProcessRes.data) && multiProcessRes.data.length > 0;

    // 判断是否有分配节点
    const flowChartData = flowChartRes.data || [];
    const hasAllocation = checkHasAllocation(flowChartData, projectId);

    return {
      projectRange,
      hasMultiProcess,
      hasAllocation
    };
  } catch (error) {
    console.error("获取导航配置失败:", error);
    // 返回默认值
    return {
      projectRange: "",
      hasMultiProcess: false,
      hasAllocation: false
    };
  }
}

/**
 * 根据步骤名称和项目ID生成完整路径
 * @param stepName 步骤名称
 * @param projectId 项目ID
 * @param pathPrefix 路径前缀（用于支持 mainCompany 路径）
 * @returns 完整路径
 */
export function getStepPath(
  stepName: string,
  projectId: string | number,
  pathPrefix: string = "/lca"
): string {
  const basePath = STEP_PATH_MAP[stepName];
  if (!basePath) {
    console.warn(`未找到步骤 "${stepName}" 对应的路径`);
    return "";
  }
  // 替换路径前缀以支持 mainCompany
  const finalPath = basePath.replace("/lca", pathPrefix);
  return `${finalPath}/${projectId}`;
}

/**
 * 根据当前步骤名称和步骤列表，计算上一步路径
 * @param currentStepName 当前步骤名称
 * @param steps 步骤列表
 * @param projectId 项目ID
 * @param pathPrefix 路径前缀
 * @returns 上一步路径，如果没有上一步返回 null
 */
export function getPreviousStepPath(
  currentStepName: string,
  steps: string[],
  projectId: string | number,
  pathPrefix: string = "/lca"
): string | null {
  const currentIndex = steps.indexOf(currentStepName);
  if (currentIndex <= 0) {
    return null; // 没有上一步
  }
  const previousStepName = steps[currentIndex - 1];
  return getStepPath(previousStepName, projectId, pathPrefix);
}

/**
 * 根据当前步骤名称和步骤列表，计算下一步路径
 * @param currentStepName 当前步骤名称
 * @param steps 步骤列表
 * @param projectId 项目ID
 * @param config 步骤导航配置（用于判断最后一步后的跳转）
 * @param pathPrefix 路径前缀
 * @returns 下一步路径，如果没有下一步返回 null
 */
export function getNextStepPath(
  currentStepName: string,
  steps: string[],
  projectId: string | number,
  config: StepNavigationConfig,
  pathPrefix: string = "/lca"
): string | null {
  const currentIndex = steps.indexOf(currentStepName);
  
  // 如果还有下一步
  if (currentIndex >= 0 && currentIndex < steps.length - 1) {
    const nextStepName = steps[currentIndex + 1];
    return getStepPath(nextStepName, projectId, pathPrefix);
  }
  
  // 如果是最后一步，跳转到影响评价的第一步
  if (currentIndex === steps.length - 1) {
    return getStepPath(ALL_STEPS.INVENTORY_DATA_COLLECTION, projectId, pathPrefix);
  }
  
  return null;
}

/**
 * 获取步骤的完整导航信息
 * @param currentStepName 当前步骤名称
 * @param config 步骤导航配置
 * @param projectId 项目ID
 * @param pathPrefix 路径前缀（可选，用于支持 mainCompany）
 * @returns 导航信息对象
 */
export function getStepNavigation(
  currentStepName: string,
  config: StepNavigationConfig,
  projectId: string | number,
  pathPrefix: string = "/lca"
) {
  const steps = calculateSteps(config);
  const currentIndex = steps.indexOf(currentStepName);
  
  return {
    steps, // 所有步骤列表
    currentIndex, // 当前步骤索引
    previousPath: getPreviousStepPath(currentStepName, steps, projectId, pathPrefix),
    nextPath: getNextStepPath(currentStepName, steps, projectId, config, pathPrefix),
    isFirst: currentIndex === 0,
    isLast: currentIndex === steps.length - 1
  };
}

/**
 * 获取影响评价第一步的上一步路径
 * @param config 步骤导航配置
 * @param projectId 项目ID
 * @param pathPrefix 路径前缀
 * @returns 上一步路径
 */
export function getInventoryDataCollectionPreviousPath(
  config: StepNavigationConfig,
  projectId: string | number,
  pathPrefix: string = "/lca"
): string {
  const steps = calculateSteps(config);
  
  // 如果有步骤，返回最后一步
  if (steps.length > 0) {
    const lastStep = steps[steps.length - 1];
    return getStepPath(lastStep, projectId, pathPrefix);
  }
  
  // 如果没有步骤（从大门到大门的情况），返回第一步
  return getStepPath(ALL_STEPS.ACTIVITY_ANALYSIS, projectId, pathPrefix);
}

