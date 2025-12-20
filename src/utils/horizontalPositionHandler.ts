import { Node, Edge, Position, MarkerType } from "@vue-flow/core";
import { inputType } from "./serviceDict";
import axios from "axios";

interface NodePosition {
  x: number;
  y: number;
}

/**
 * 创建默认节点（横向布局）
 */
const createDefaultNode = (
  id: string,
  processData: any,
  position: NodePosition = { x: 0, y: 0 },
  options: {
    isEmission?: number;
  } = {}
): Node => {
  const { isEmission = 1 } = options;

  return {
    id,
    type: "default",
    data: {
      id: processData?.id || "",
      label: processData?.processName || "未知工序",
      processId: processData?.processId || "",
      description: processData?.description || "",
      createTime: processData?.createTime || "",
      isEmission,
      isTransport: processData?.isTransport ?? 0,
      isMulti: processData?.isMulti ?? 0,
      equipments: processData?.equipments || [],
      toolbarPosition: Position.Bottom
    },
    position,
    sourcePosition: Position.Bottom, // 允许从下方连接到输出节点
    targetPosition: Position.Top // 允许从上方接收输入节点连接
  };
};

/**
 * 创建新边（横向布局）
 */
const createNewEdge = (source: string, target: string, isDefaultFlow: boolean = false): Edge => {
  return {
    id: `e${source}-${target}`,
    source,
    target,
    // 横向流程使用左右handler
    sourceHandle: isDefaultFlow ? "right" : "right",
    targetHandle: isDefaultFlow ? "left" : "left",
    type: "",
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: "#999999"
    },
    style: {
      stroke: "#999999",
      strokeWidth: 1
    }
  };
};

/**
 * 创建输入节点的边（从输入节点的 bottom 连接到 default 节点的 top）
 * @param source 输入节点ID（type="output"）
 * @param target 目标节点ID（default节点）
 */
export const createInputNodeEdge = (source: string, target: string): Edge => {
  return {
    id: `e${source}-${target}`,
    source,
    target,
    // 输入节点从 bottom handle 连接到 default 节点的 top handle
    sourceHandle: "bottom",
    targetHandle: "top",
    type: "",
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: "#999999"
    },
    style: {
      stroke: "#999999",
      strokeWidth: 1
    }
  };
};

/**
 * 创建输出节点的边（从 default 节点的 bottom 连接到输出节点的 top）
 * @param source 源节点ID（default节点）
 * @param target 目标节点ID（输出节点，type="input"）
 */
export const createOutputNodeEdge = (source: string, target: string): Edge => {
  return {
    id: `e${source}-${target}`,
    source,
    target,
    // default 节点从 bottom handle 连接到输出节点的 top handle
    sourceHandle: "bottom",
    targetHandle: "top",
    type: "",
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: "#999999"
    },
    style: {
      stroke: "#999999",
      strokeWidth: 1
    }
  };
};

/**
 * 初始化横向流程图（节点水平排列）
 */
export const initializeFlowChartHorizontal = (
  processes: {
    id: string;
    processId: string;
    processName: string;
    description: string;
    createTime: string;
    equipmentName?: string;
    equipments?: { equipmentId: number }[];
  }[],
  options: {
    spacing?: number;
    isEmission?: number;
    startX?: number;
    startY?: number;
  } = {}
): { nodes: Node[]; edges: Edge[] } => {
  const { spacing = 250, isEmission = 1, startX = 100, startY = 300 } = options;
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  // 创建节点（横向排列）
  processes.forEach((process, index) => {
    const nodePosition = {
      x: startX + index * spacing,
      y: startY
    };
    const node = createDefaultNode((index + 1).toString(), process, nodePosition, { isEmission });
    nodes.push(node);

    // 创建与前一个节点的连接
    if (index > 0) {
      const edge = createNewEdge(index.toString(), (index + 1).toString(), true);
      edges.push(edge);
    }
  });

  return { nodes, edges };
};

/**
 * 重新排列输入节点
 * @param nodes 所有节点数组
 * @param edges 所有边数组
 * @param parentNodeId 单元过程的ID
 */
export const realignInputNodes = (nodes: Node[], edges: Edge[], parentNodeId: string) => {
  const parentNode = nodes.find(node => node.id === parentNodeId);
  if (!parentNode) return;
  // 找到所有连接到节点的输入节点
  const inputNodes = edges
    .filter(edge => edge.target === parentNodeId)
    .map(edge => nodes.find(node => node.id === edge.source && node.type === "output"))
    .filter((node): node is Node => node !== undefined);

  if (inputNodes.length === 0) return;
  const spacingY = 45; // 节点之间的垂直间距
  const startY = parentNode.position.y - spacingY - 25;
  // 从下往上排列
  inputNodes.forEach((node, index) => {
    node.position = {
      x: parentNode.position.x, 
      y: startY - index * spacingY 
    };
  });
};

/**
 * 重新排列输出节点（输出节点放在单元过程的正下方，依次向下排列）
 * @param nodes 所有节点数组
 * @param edges 所有边数组
 * @param parentNodeId 父节点（单元过程）的ID
 */
export const realignOutputNodes = (nodes: Node[], edges: Edge[], parentNodeId: string) => {
  const parentNode = nodes.find(node => node.id === parentNodeId);
  if (!parentNode) return;
  // 找到所有连接到父节点的输出节点（type="input"）
  const outputNodes = edges
    .filter(edge => edge.source === parentNodeId)
    .map(edge => nodes.find(node => node.id === edge.target && node.type === "input"))
    .filter((node): node is Node => node !== undefined);
  if (outputNodes.length === 0) return;
  const spacingY = 45; // 节点之间的垂直间距
  const nodeHeight = 100; // 输出节点的高度
  const startY = parentNode.position.y + spacingY + nodeHeight / 2;
  // 从上往下排列
  outputNodes.forEach((node, index) => {
    node.position = {
      x: parentNode.position.x, 
      y: startY + index * spacingY 
    };
  });
};

/**
 * 创建新节点（输入/输出节点）
 */
export const createNewNode = (id: string, type: "input" | "output", data: any, position: NodePosition = { x: 0, y: 0 }): Node => {
  return {
    id,
    type,
    data: {
      ...data,
      toolbarPosition: type === "input" ? Position.Right : Position.Left
    },
    position
  };
};

/**
 * 从已保存的流程图数据初始化输入输出节点（横向布局）
 */
export const initializeIONodes = (
  projectId: string,
  typeId: string,
  id: string,
  currentNodes: Node[],
  currentEdges: Edge[],
  flowChartList: any[]
): { nodes: Node[]; edges: Edge[] } => {
  const newNodes = [...currentNodes];
  const newEdges = [...currentEdges];

  let existingFlowChart;

  // 直接使用传入的 flowChartList
  existingFlowChart = { nodes: flowChartList };

  if (!existingFlowChart?.nodes) return { nodes: newNodes, edges: newEdges };

  // 初始化输入输出节点
  existingFlowChart.nodes.forEach((flowNode: { nodeId: string; inputNodes: any[]; outputNodes: any[] }) => {
    const defaultNode = newNodes.find(node => node.id === flowNode.nodeId);
    if (!defaultNode) return;

    // 添加输入节点（type="output"，位置在上方）
    flowNode.inputNodes.forEach((input: any) => {
      const newNodeId = (Math.max(...newNodes.map(node => parseInt(node.id) || 0), 0) + 1).toString();

      const inputNode: Node = {
        id: newNodeId,
        type: "output",
        data: {
          label: input.consumableName || input.inputType,
          inputType: input.inputType,
          inputCategory: input.inputCategory,
          consumableName: input.consumableName,
          materialId: input.materialId,
          dataSource: input.dataSource,
          equipmentId: input.equipmentId,
          samplingNote: input.samplingNote,
          toolbarPosition: Position.Left
        },
        position: {
          x: 0,
          y: 0
        }
      };

      newNodes.push(inputNode);
      newEdges.push(createInputNodeEdge(inputNode.id, defaultNode.id));
    });

    // 添加输出节点（type="input"，位置在下方）
    flowNode.outputNodes.forEach((output: any) => {
      const newNodeId = (Math.max(...newNodes.map(node => parseInt(node.id) || 0), 0) + 1).toString();

      const outputNode: Node = {
        id: newNodeId,
        type: "input",
        data: {
          label: output.outputName,
          output: output.outputType,
          samplingNote: output.samplingNote,
          toolbarPosition: Position.Right
        },
        position: {
          x: 0,
          y: 0
        }
      };

      newNodes.push(outputNode);
      newEdges.push(createOutputNodeEdge(defaultNode.id, outputNode.id));
    });

    // 为当前默认节点重新计算所有输入输出节点的位置（使用横向布局的排列函数）
    realignInputNodes(newNodes, newEdges, flowNode.nodeId);
    realignOutputNodes(newNodes, newEdges, flowNode.nodeId);
  });
  console.log("初始化输入输出节点完成", newNodes, newEdges);
  return { nodes: newNodes, edges: newEdges };
};

/**
 * 获取节点的连接节点
 */
export const getConnectedNodes = (defaultNode: Node, nodes: Node[], edges: Edge[], type?: "input" | "output"): Node[] => {
  const connectedNodes = edges
    .filter(edge => edge.source === defaultNode.id || edge.target === defaultNode.id)
    .map(edge => {
      const nodeId = edge.source === defaultNode.id ? edge.target : edge.source;
      return nodes.find(node => node.id === nodeId);
    })
    .filter((node): node is Node => node !== undefined);

  return type ? connectedNodes.filter(node => node.type === type) : connectedNodes;
};

/**
 * 收集节点的输入输出标签
 */
const collectNodeLabels = (defaultNode: Node, nodes: Node[], edges: Edge[]): string[] => {
  const inputLabels = getConnectedNodes(defaultNode, nodes, edges, "output")
    .map(node => {
      const inputValue = node.data?.label;
      return inputType.find(type => type.value === inputValue)?.label || node.data?.label || "";
    })
    .filter(Boolean);

  const outputLabels = getConnectedNodes(defaultNode, nodes, edges, "input")
    .map(node => node.data?.label || "")
    .filter(Boolean);

  return [...inputLabels, ...outputLabels];
};

/**
 * 更新碳排源清单[碳排源名称]
 */
export const updateEmissionList = async (projectId: number, materialId: string, labels: string[]): Promise<void> => {
  const combinedLabels = labels.join("、");
  console.log("materialIdsave", materialId);
  const baseUrl = import.meta.env.VITE_BASE_URL;

  try {
    if (materialId === "0") {
      // 装配排放更新
      const assemblyPayload = {
        projectId,
        emissionList: [{ emissions: combinedLabels }]
      };
      console.log("装配排放更新:", assemblyPayload);
      await axios.post(`${baseUrl}/api/carbon/updateAssemblyEmission`, assemblyPayload);
    } else {
      // 自制物料排放更新
      const materialPayload = {
        projectId,
        emissionList: [{ materialId: Number(materialId), emissions: combinedLabels }]
      };
      console.log("自制物料排放更新:", materialPayload);
      await axios.post(`${baseUrl}/api/carbon/updateEmissions`, materialPayload);
    }
  } catch (error) {
    console.error("更新排放源失败:", error);
  }
};

/**
 * 构建流程图数据
 */
export const buildFlowChartData = (
  defaultNodes: Node[],
  nodes: Node[],
  edges: Edge[],
  projectId: number,
  typeId: string,
  id: string
) => {
  return {
    projectId,
    objectId: id,
    objectType: typeId,
    nodes: defaultNodes.map(defaultNode => ({
      nodeId: defaultNode.id,
      process: {
        id: defaultNode.data.id,
        processId: defaultNode.data.processId,
        processName: defaultNode.data.label,
        description: defaultNode.data.description,
        createTime: defaultNode.data.createTime
      },
      equipments: defaultNode.data.equipments || [],
      inputNodes: getConnectedNodes(defaultNode, nodes, edges, "output").map(node => ({
        ioNodeId: node.id,
        inputType: Number(node.data?.inputType) || Number(node.data?.label) || 0,
        inputCategory: node.data?.inputCategory || null,
        inputConsumption: null,
        inputUnit: node.data?.inputUnit || null,
        consumableName: node.data?.consumableName || null,
        materialId: node.data?.materialId || null,
        dataSource: node.data?.dataSource || "",
        equipmentId: Number(node.data?.equipmentId) || 0,
        samplingNote: node.data?.samplingNote || null,
      })),
      outputNodes: getConnectedNodes(defaultNode, nodes, edges, "input").map(node => ({
        ioNodeId: node.id,
        outputType: Number(node.data?.output) || 0,
        outputConsumption: null,
        outputName: node.data?.label || "",
        outputUnit: node.data?.outputUnit || null,
        samplingNote: node.data?.samplingNote || ""
      }))
    }))
  };
};

/**
 * 保存流程图数据
 */
export const saveFlowChart = async (
  nodes: Node[],
  edges: Edge[],
  projectId: number,
  typeId: string,
  id: string,
  flowChartList: any[],
  options: {
    isProcessFlow?: boolean; // 是否是工艺流程界面
  } = {}
): Promise<void> => {
  try {
    const defaultNodes = nodes.filter(node => node.type === "default");
    console.log("开始保存流程图handlerrrr...");

    // 只在 selfMadeEmission 界面执行收集标签和更新排放清单
    if (!options.isProcessFlow) {
      const allNodeLabels = defaultNodes
        .map(defaultNode => collectNodeLabels(defaultNode, nodes, edges))
        .flat()
        .filter((value, index, self) => self.indexOf(value) === index);
      // 更新排放清单
      await updateEmissionList(projectId, id, allNodeLabels);
    }

    // 构建流程图数据
    const flowChartData = buildFlowChartData(defaultNodes, nodes, edges, projectId, typeId, id);
    console.log("flowChartDatasave", flowChartData);

    // 调试：检查输入节点的数据类型
    flowChartData.nodes.forEach((node, nodeIndex) => {
      console.log(`节点 ${nodeIndex} 的输入节点:`, node.inputNodes);
      node.inputNodes.forEach((input, inputIndex) => {
        console.log(`  输入节点 ${inputIndex}:`, {
          inputType: input.inputType,
          inputTypeType: typeof input.inputType,
          inputCategory: input.inputCategory,
          consumableName: input.consumableName
        });
      });
    });

    // 调用后端接口保存数据
    const baseUrl = import.meta.env.VITE_BASE_URL;
    const res = await axios.post(`${baseUrl}/api/carbon/saveFlowchart`, flowChartData);
    if (res.status !== 200 || res.data?.code !== 200) {
      console.error("后端返回错误:", res.data);
      throw new Error(res.data?.msg || "保存失败");
    }

    console.log("保存成功");
  } catch (error) {
    console.error("保存流程图数据时出错:", error);
    throw new Error("保存失败");
  }
};