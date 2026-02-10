
import {
  buildUnitRows,
  getActivityName,
  buildDetailsForNode,
  getUnitLabelMap,
  getInputTypeLabelMap
} from "@/utils/tableUtils";

/**
 * 区块链存证数据构建参数接口
 */
export interface BlockchainRequestParams {
  processData: any[];
  materialList: any[];
  project: any;
  productName: string;
  processTotal: number;
  outMaterialTotal: number;
  purposeScopeData: any;
  pcfOutMaterial: any[];
  equipmentNameMap?: Record<number, string>;
}

/**
 * 构建区块链存证请求参数
 * 将复杂的参数构建逻辑独立出来，方便后续扩展
 * @param params 构建所需的所有数据
 * @returns 构建好的 requestData 对象
 */
export const buildBlockchainRequestData = (params: BlockchainRequestParams) => {
  const {
    processData,
    materialList,
    project,
    productName,
    processTotal,
    outMaterialTotal,
    purposeScopeData,
    pcfOutMaterial,
    equipmentNameMap = {}
  } = params;
  
  // 准备辅助 Map
  const unitLabelMap = getUnitLabelMap();
  const inputTypeLabelMap = getInputTypeLabelMap();

  // 使用 tableUtils 里的 buildUnitRows 生成与前端展示一致的数据结构
  const processResult = buildUnitRows(
    processData || [],
    (objName, objType) => getActivityName(objName, objType, { 
      productInfo: project, 
      materialList 
    }),
    (node) => buildDetailsForNode(
      node, 
      equipmentNameMap, 
      unitLabelMap, 
      inputTypeLabelMap,
      { includeCarbonFootprint: true } // 包含碳足迹数据
    )
  );

  // 构建请求参数
  const requestData = {
    projectId: String(project.id),
    owner: project.companyName,
    productName: productName,
    projectStart: project.projectStart,
    projectEnd: project.projectEnd,
    aggregatedPCF: String((processTotal || 0) + (outMaterialTotal || 0)),
    aggregatedPCFUnit: "kgCO2eq",
    projectName: purposeScopeData?.projectName || "",
    systemBoundary: purposeScopeData?.systemBoundary || "",
    functionalUnit: purposeScopeData?.functionalUnit || "",
    accountingBasis: purposeScopeData?.accountingBasis || "",
    accountingMethod: purposeScopeData?.accountingMethod || "",
    dataPrinciple: purposeScopeData?.dataPrinciple || "",
    dataQuality: purposeScopeData?.dataQuality || "",
    outMaterialData: Array.isArray(pcfOutMaterial)
      ? pcfOutMaterial.map((item: any) => ({
          materialName: item.materialName,
          PCF: item.PCF
        }))
      : [],
    processData: processResult
  };

  return requestData;
};
