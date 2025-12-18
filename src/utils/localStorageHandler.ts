import { ref } from "vue";
import { Product, ProductTree, Project, PCFrequest, Material, SelfMadeEmission, PurposeScope } from "@/api/interface";
import { getAllFlowchartsApi } from "@/api/modules/flowchart";
import { getProductByProjectByIdApi } from "@/api/modules/product";
import { getProjectRangeApi } from "@/api/modules/project";
import {
  getProjectMultiProcessDetailsApi,
  getTreeByProductIdApi
} from "@/api/modules/navigation";
import { checkHasAllocation,  checkHasOutMaterials } from "@/utils/stepNavigation";

const productList = ref<Partial<Product.ResProduct>[]>([]);
const projectList = ref<Partial<Project.ResProject>[]>([]);
const productTree = ref<Partial<ProductTree.ResProduct_Tree>[]>([]);
const PCFrequestList = ref<Partial<PCFrequest.ResPCFrequest>[]>([]);
const materialList = ref<Partial<Material.ResMaterial>[]>([]);
const selfMadeEmissionList = ref<Partial<SelfMadeEmission.ResSelfMadeEmission>[]>([]);
const purposeScopeList = ref<Partial<PurposeScope.PurposeScopeData>[]>([]);

/**从缓存或mock中获取产品列表信息 */
const getProductListData = (): Partial<Product.ResProduct>[] => {
  const key = "productList";
  const savedProducts = localStorage.getItem(key);

  if (savedProducts) {
    try {
      const productsData = JSON.parse(savedProducts);
      console.log("从缓存中读取的产品列表:", productsData);
      return productsData;
    } catch (error) {
      console.error("解析缓存数据时出错:", error);
      localStorage.setItem(key, JSON.stringify(productList.value));
      console.log("缓存数据无效，已重新写入默认产品列表:", productList.value);
      return productList.value;
    }
  } else {
    localStorage.setItem(key, JSON.stringify(productList.value));
    console.log("缓存中没有找到产品列表，已写入默认产品列表:", productList.value);
    return productList.value;
  }
};
/**将传入的产品列表信息写入缓存 */
const setProductListData = (products: Partial<Product.ResProduct>[]): void => {
  const key = "productList";
  try {
    localStorage.setItem(key, JSON.stringify(products));
    productList.value = products;
    console.log("产品列表已成功写入缓存:6", products);
  } catch (error) {
    console.error("写入缓存时出错:", error);
  }
};

/**从缓存或mock中获取产品结构树信息 */
const getProductTreeData = (): Partial<ProductTree.ResProduct_Tree>[] => {
  const key = "productTree";
  const savedProductTree = localStorage.getItem(key);

  if (savedProductTree) {
    try {
      const productTreeData = JSON.parse(savedProductTree);
      console.log("从缓存中读取的产品结构树:", productTreeData);
      return productTreeData;
    } catch (error) {
      console.error("解析缓存数据时出错:", error);
      localStorage.setItem(key, JSON.stringify(productTree.value));
      console.log("缓存数据无效，已重新写入默认产品结构树:", productTree.value);
      return productTree.value;
    }
  } else {
    localStorage.setItem(key, JSON.stringify(productTree.value));
    console.log("缓存中没有找到产品结构树，已写入默认产品结构树:", productTree.value);
    return productTree.value;
  }
};
/**将传入的产品结构树信息写入缓存 */
const setProductTreeData = (trees: Partial<ProductTree.ResProduct_Tree>[]): void => {
  const key = "productTree";
  try {
    localStorage.setItem(key, JSON.stringify(trees));
    productTree.value = trees;
    console.log("产品结构树已成功写入缓存:", trees);
    console.log("产品结构树:", productTree.value);
  } catch (error) {
    console.error("写入缓存时出错:", error);
  }
};

/**从缓存或mock中获取项目列表信息 */
const getProjectData = (): Partial<Project.ResProject>[] => {
  const key = "projectList";
  const savedProjects = localStorage.getItem(key);

  if (savedProjects) {
    try {
      const projectsData = JSON.parse(savedProjects);
      console.log("从缓存中读取的项目列表:", projectsData);
      return projectsData;
    } catch (error) {
      console.error("解析缓存数据时出错:", error);
      localStorage.setItem(key, JSON.stringify(projectList.value));
      console.log("缓存数据无效，已重新写入默认项目列表:", projectList.value);
      return projectList.value;
    }
  } else {
    localStorage.setItem(key, JSON.stringify(projectList.value));
    console.log("缓存中没有找到项目列表，已写入默认项目列表:", projectList.value);
    return projectList.value;
  }
};

/**将传入的项目列表信息写入缓存 */
const setProjectData = (projects: Partial<Project.ResProject>[]): void => {
  const projectKey = "projectList";
  try {
    localStorage.setItem(projectKey, JSON.stringify(projects));
    projectList.value = projects;
    console.log("项目列表已成功写入缓存:", projects);
  } catch (error) {
    console.error("写入缓存时出错:", error);
  }
};

/**从缓存或mock中获取PCF请求列表信息 */
const getPCFrequestListData = (): Partial<PCFrequest.ResPCFrequest>[] => {
  const key = "PCFrequestList";
  const savedPCFrequests = localStorage.getItem(key);

  if (savedPCFrequests) {
    try {
      const pcfRequestsData = JSON.parse(savedPCFrequests);
      console.log("从缓存中读取的PCF请求列表:", pcfRequestsData);
      return pcfRequestsData;
    } catch (error) {
      console.error("解析缓存数据时出错:", error);
      localStorage.setItem(key, JSON.stringify(PCFrequestList.value));
      console.log("缓存数据无效，已重新写入默认PCF请求列表:", PCFrequestList.value);
      return PCFrequestList.value;
    }
  } else {
    localStorage.setItem(key, JSON.stringify(PCFrequestList.value));
    console.log("缓存中没有找到PCF请求列表，已写入默认PCF请求列表:", PCFrequestList.value);
    return PCFrequestList.value;
  }
};
/**将传入的PCF请求列表信息写入缓存 */
const setPCFrequestListData = (pcfRequests: Partial<PCFrequest.ResPCFrequest>[]): void => {
  const key = "PCFrequestList";
  try {
    localStorage.setItem(key, JSON.stringify(pcfRequests));
    PCFrequestList.value = pcfRequests;
    console.log("PCF请求列表已成功写入缓存:", pcfRequests);
  } catch (error) {
    console.error("写入缓存时出错:", error);
  }
};

/**从缓存或mock中获取物料列表信息 */
const getMaterialListData = (): Partial<Material.ResMaterial>[] => {
  const key = "materialList";
  const savedMaterials = localStorage.getItem(key);

  if (savedMaterials) {
    try {
      const materialsData = JSON.parse(savedMaterials);
      console.log("从缓存中读取的物料列表:", materialsData);
      return materialsData;
    } catch (error) {
      console.error("解析缓存数据时出错:", error);
      localStorage.setItem(key, JSON.stringify(materialList.value));
      console.log("缓存数据无效，已重新写入默认物料列表:", materialList.value);
      return materialList.value;
    }
  } else {
    localStorage.setItem(key, JSON.stringify(materialList.value));
    console.log("缓存中没有找到物料列表，已写入默认物料列表:", materialList.value);
    return materialList.value;
  }
};

/**将传入的物料列表信息写入缓存 */
const setMaterialListData = (materials: Partial<Material.ResMaterial>[]): void => {
  const key = "materialList";
  try {
    localStorage.setItem(key, JSON.stringify(materials));
    materialList.value = materials;
    console.log("物料列表已成功写入缓存:", materials);
  } catch (error) {
    console.error("写入缓存时出错:", error);
  }
};

/**从缓存或mock中获取自制物料碳排放源分析数据 */
const getSelfMadeEmissionData = (projectId: string): Partial<SelfMadeEmission.ResSelfMadeEmission>[] => {
  const key = `selfMadeData_${projectId}`;
  const savedData = localStorage.getItem(key);

  if (savedData) {
    try {
      const emissionData = JSON.parse(savedData);
      console.log("从缓存中读取的自制物料碳排放源分析数据:", emissionData);
      return emissionData;
    } catch (error) {
      console.error("解析缓存数据时出错:", error);
    }
  }

  // 从 list 中找到对应项目的数据
  const projectData = selfMadeEmissionList.value.filter(item => item.projectId === projectId);
  if (projectData.length > 0) {
    localStorage.setItem(key, JSON.stringify(projectData));
    console.log("从列表中获取数据并写入缓存:", projectData);
    return projectData;
  }

  // 如果缓存和列表都没有数据，返回空数组
  return [];
};

/**将传入的自制物料碳排放源分析数据写入缓存 */
const setSelfMadeEmissionData = (projectId: string, data: Partial<SelfMadeEmission.ResSelfMadeEmission>[]): void => {
  const key = `selfMadeData_${projectId}`;
  try {
    localStorage.setItem(key, JSON.stringify(data));
    // 更新对应项目的数据
    const filteredList = selfMadeEmissionList.value.filter(item => item.projectId !== projectId);
    selfMadeEmissionList.value = [...filteredList, ...data];
    console.log("自制物料碳排放源分析数据已成功写入缓存:", data);
  } catch (error) {
    console.error("写入缓存时出错:", error);
  }
};

/**从缓存或mock中获取目标与范围数据 */
const getPurposeScopeData = (projectId: string): Partial<PurposeScope.PurposeScopeData> | undefined => {
  const key = `purposeScopeData_${projectId}`;
  const savedData = localStorage.getItem(key);

  if (savedData) {
    try {
      const purposeScopeData = JSON.parse(savedData);
      console.log("从缓存中读取的目标与范围数据:", purposeScopeData);
      return purposeScopeData;
    } catch (error) {
      console.error("解析缓存数据时出错:", error);
      // 从 list 中找到对应项目的数据
      const projectData = purposeScopeList.value.find(item => item.projectId === projectId);
      if (projectData) {
        localStorage.setItem(key, JSON.stringify(projectData));
        console.log("缓存数据无效，已重新写入项目数据:", projectData);
      }
      return projectData;
    }
  }

  // 如果没有缓存数据，从 purposeScopeList 获取
  const purposeScopeData = purposeScopeList.value.find(item => item.projectId === projectId);
  if (purposeScopeData) {
    localStorage.setItem(key, JSON.stringify(purposeScopeData));
    console.log("缓存中没有找到数据，已写入项目数据:", purposeScopeData);
  }
  return purposeScopeData;
};

/**从缓存中获取项目范围，如果没有则调用后端并缓存 */
const getProjectRange = async (projectId: string | number): Promise<string> => {
  const key = `projectRange_${projectId}`;
  const savedData = localStorage.getItem(key);

  if (savedData) {
    try {
      const projectRange = JSON.parse(savedData) as string;
      console.log("从缓存中读取的项目范围:", projectRange);
      return projectRange;
    } catch (error) {
      console.error("解析项目范围缓存数据时出错:", error);
      localStorage.removeItem(key);
    }
  }

  // 如果没有缓存，从后端获取
  try {
    const response = await getProjectRangeApi({ projectId });
    const projectRange = response.data?.systemBoundary || "";
    // 保存到缓存
    localStorage.setItem(key, JSON.stringify(projectRange));
    console.log("项目范围已成功写入缓存:", projectRange);
    return projectRange;
  } catch (error) {
    console.error("获取项目范围失败:", error);
    return "";
  }
};

/**从缓存中获取是否有外协工艺，如果没有则调用后端并缓存 */
const getHasMultiProcess = async (projectId: string | number): Promise<boolean> => {
  const key = `hasMultiProcess_${projectId}`;
  const savedData = localStorage.getItem(key);

  if (savedData !== null) {
    try {
      const hasMultiProcess = JSON.parse(savedData) as boolean;
      console.log("从缓存中读取的是否有外协工艺:", hasMultiProcess);
      return hasMultiProcess;
    } catch (error) {
      console.error("解析外协工艺缓存数据时出错:", error);
      localStorage.removeItem(key);
    }
  }

  // 如果没有缓存，从后端获取
  try {
    const multiProcessRes = await getProjectMultiProcessDetailsApi({ projectId });
    const data = multiProcessRes.data;
    const hasMultiProcess = Array.isArray(data) && data.length > 0;
    
    // 保存到缓存
    localStorage.setItem(key, JSON.stringify(hasMultiProcess));
    console.log("是否有外协工艺已成功写入缓存:", hasMultiProcess);
    return hasMultiProcess;
  } catch (error) {
    console.error("获取外协工艺信息失败:", error);
    // 如果 API 调用失败，返回 false 但不缓存错误结果
    return false;
  }
};

/**从缓存中获取是否有分配节点，如果没有则调用后端并缓存 */
const getHasAllocation = async (projectId: string | number): Promise<boolean> => {
  const key = `hasAllocation_${projectId}`;
  const savedData = localStorage.getItem(key);

  if (savedData !== null) {
    try {
      const hasAllocation = JSON.parse(savedData) as boolean;
      console.log("从缓存中读取的是否有分配节点:", hasAllocation);
      return hasAllocation;
    } catch (error) {
      console.error("解析分配节点缓存数据时出错:", error);
      localStorage.removeItem(key);
    }
  }

  // 如果没有缓存，从后端获取
  try {
    const flowChartRes = await getAllFlowchartsApi({ projectId });
    const flowChartData = flowChartRes.data || [];
    const hasAllocation = checkHasAllocation(flowChartData, projectId);
    
    // 保存到缓存
    localStorage.setItem(key, JSON.stringify(hasAllocation));
    console.log("是否有分配节点已成功写入缓存:", hasAllocation);
    return hasAllocation;
  } catch (error) {
    console.error("获取分配节点信息失败:", error);
    // 如果 API 调用失败，返回 false 但不缓存错误结果
    return false;
  }
};

/**
 * 检查流程图数据中是否有分配节点并更新缓存
 * @param flowChartData 流程图数据（可以是单个流程图对象或流程图数组）
 * @param projectId 项目ID
 */
const updateHasAllocationCache = (flowChartData: any, projectId: string | number): void => {
  try {
    if (!flowChartData) {
      console.warn("流程图数据为空，无法更新分配节点缓存");
      return;
    }

    // 将单个对象转换为数组格式，以便使用 checkHasAllocation
    // checkHasAllocation 期望的是流程图数组，每个元素包含 nodes 数组
    const dataArray = Array.isArray(flowChartData) ? flowChartData : [flowChartData];
    
    // 检查是否有分配节点
    const hasAllocation = checkHasAllocation(dataArray, projectId);
    
    // 更新缓存
    const key = `hasAllocation_${projectId}`;
    localStorage.setItem(key, JSON.stringify(hasAllocation));
    console.log("分配节点缓存已更新:", hasAllocation, "项目ID:", projectId);
  } catch (error) {
    console.error("更新分配节点缓存失败:", error);
  }
};

/**从缓存中获取一级节点是否有外购材料，如果没有则调用后端并缓存 */
const getHasFirstLevelOutMaterials = async (projectId: string | number): Promise<boolean> => {
  const key = `hasFirstLevelOutMaterials_${projectId}`;
  const savedData = localStorage.getItem(key);

  if (savedData !== null) {
    try {
      const hasFirstLevelOutMaterials = JSON.parse(savedData) as boolean;
      console.log("从缓存中读取的是否有外购材料:", hasFirstLevelOutMaterials);
      return hasFirstLevelOutMaterials;
    } catch (error) {
      console.error("解析一级节点外购材料缓存数据时出错:", error);
      localStorage.removeItem(key);
    }
  }

  // 如果没有缓存，从后端获取
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;
    
    // 获取产品信息
    const productRes = await getProductByProjectByIdApi({ projectId, userId });
    const productId = productRes.data?.id;
    
    if (!productId) {
      return false;
    }
    
    // 获取产品树结构
    const treeResponse = await getTreeByProductIdApi({ productId: Number(productId), userId });
    
    // http 封装已经处理了错误，能到这里说明响应成功
    const productTree = treeResponse.data as ProductTree.ResProduct_Tree;
    // 使用新的检查函数：检查所有层级是否有外购材料
    const hasFirstLevelOutMaterials = checkHasOutMaterials(productTree);
    
    // 保存到缓存
    localStorage.setItem(key, JSON.stringify(hasFirstLevelOutMaterials));
    console.log("是否有外购材料已成功写入缓存:", hasFirstLevelOutMaterials);
    return hasFirstLevelOutMaterials;
  } catch (error) {
    console.error("获取一级节点外购材料信息失败:", error);
    // 如果 API 调用失败，返回 false 但不缓存错误结果
    return false;
  }
};

/**清除指定项目的所有导航相关缓存 */
const clearNavigationRelatedCache = (projectId: string | number): void => {
  const keys = [
    `projectRange_${projectId}`,
    `hasMultiProcess_${projectId}`,
    `hasAllocation_${projectId}`,
    `hasFirstLevelOutMaterials_${projectId}`
  ];
  
  keys.forEach(key => {
    try {
      localStorage.removeItem(key);
      console.log("已清除缓存:", key);
    } catch (error) {
      console.error("清除缓存时出错:", key, error);
    }
  });
};

export {
  getProductListData,
  setProductListData,
  getProductTreeData,
  setProductTreeData,
  getProjectData,
  setProjectData,
  getPCFrequestListData,
  setPCFrequestListData,
  getMaterialListData,
  setMaterialListData,
  getSelfMadeEmissionData,
  setSelfMadeEmissionData,
  getPurposeScopeData,
  getProjectRange,
  getHasMultiProcess,
  getHasAllocation,
  getHasFirstLevelOutMaterials,
  updateHasAllocationCache,
  clearNavigationRelatedCache
};
