import { selfMadeEmissionList, equipmentList } from "@/assets/mock/mockData";
import { Node, Edge, Position, MarkerType } from "@vue-flow/core";
import { inputType } from "./serviceDict";

interface NodePosition {
  x: number;
  y: number;
}

//创建新节点

const createNewNode = (id: string, type: "input" | "output", data: any, position: NodePosition = { x: 0, y: 0 }): Node => {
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

// 创建新边

const createNewEdge = (source: string, target: string, isDefaultFlow: boolean = false): Edge => {
  return {
    id: `e${source}-${target}`,
    source,
    target,
    // 如果是默认流程（工序之间的连接），使用上下handler；否则使用左右handler
    sourceHandle: isDefaultFlow ? "bottom" : "right",
    targetHandle: isDefaultFlow ? "top" : "left",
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

//重新排列所有输入/输出节点
const realignIONodes = (nodes: Node[], edges: Edge[], parentNodeId: string) => {
  const parentNode = nodes.find(node => node.id === parentNodeId);
  if (!parentNode) return;

  const connectedNodes = edges
    .filter(edge => edge.source === parentNodeId || edge.target === parentNodeId)
    .map(edge => {
      const nodeId = edge.source === parentNodeId ? edge.target : edge.source;
      return nodes.find(node => node.id === nodeId);
    })
    .filter((node): node is Node => node !== undefined);

  const inputNodes = connectedNodes.filter(node => node.type === "input");
  const outputNodes = connectedNodes.filter(node => node.type === "output");

  const spacingY = 43; // 节点之间的垂直间距
  const spacingX = 300; // 水平间距
  const centerOffsetY = 12; // 调整Y轴位置使节点中心对齐
  const inputOffsetX = 250; // 减小输入节点的水平偏移

  // 计算输入节点位置
  if (inputNodes.length > 0) {
    const totalHeight = (inputNodes.length - 1) * spacingY;
    const startY = parentNode.position.y - totalHeight / 2 + centerOffsetY;

    inputNodes.forEach((node, index) => {
      node.position = {
        x: parentNode.position.x + inputOffsetX, // 使用较小的水平偏移
        y: startY + index * spacingY
      };
    });
  }

  // 计算输出节点位置
  if (outputNodes.length > 0) {
    const totalHeight = (outputNodes.length - 1) * spacingY;
    const startY = parentNode.position.y - totalHeight / 2 + centerOffsetY; // 添加偏移量

    outputNodes.forEach((node, index) => {
      node.position = {
        x: parentNode.position.x - spacingX,
        y: startY + index * spacingY
      };
    });
  }
};

/**
 * 创建默认节点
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

  // 从 equipmentList 中查找对应的设备名称
  const equipment = equipmentList.value.find(eq => eq.id === processData?.equipmentId);
  const equipmentName = equipment?.equipmentName || "";

  return {
    id,
    type: "default",
    data: {
      id: processData?.id || "",
      label: processData?.processName || "未知工序",
      processId: processData?.processId || "",
      equipmentId: processData?.equipmentId || "",
      equipmentName: equipmentName,
      description: processData?.description || "",
      isEmission, // 使用传入的 isEmission
      toolbarPosition: Position.Bottom
    },
    position,
    sourcePosition: Position.Bottom,
    targetPosition: Position.Top
  };
};

// 初始化流程图的节点和边

const initializeFlowChart = (
  processIds: string[],
  processList: any[],
  options: {
    spacing?: number;
    isEmission?: number;
  } = {}
): { nodes: Node[]; edges: Edge[] } => {
  const { spacing = 170, isEmission = 1 } = options;
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  // 创建节点
  processIds.forEach((processId, index) => {
    const process = processList.find(p => p.id === processId);
    if (!process) return;

    const nodePosition = {
      x: 300,
      y: index * spacing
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

//检查工艺顺序是否匹配，如果不匹配则删除保存的数据
const checkAndCleanProcessSequence = (
  currentNodes: Node[],
  existingFlowChart: any,
  key: string,
  projectId: string,
  typeId: string,
  id: string,
  flowChartList: any[]
): boolean => {
  console.log("=== 开始检查工艺顺序匹配 ===");

  // 获取当前节点的工艺ID数组
  const currentProcessIds = currentNodes.map(node => node.data.id);
  // 获取保存的节点的工艺ID数组
  const savedProcessIds = existingFlowChart.nodes.map((node: { process: { id: string } }) => node.process.id);

  console.log("当前工艺顺序:", currentProcessIds);
  console.log("保存的工序顺序:", savedProcessIds);

  // 检查数组是否完全相等
  const isSequenceMatch =
    currentProcessIds.length === savedProcessIds.length && currentProcessIds.every((id, index) => id === savedProcessIds[index]);

  if (!isSequenceMatch) {
    console.log("工艺顺序不匹配，删除保存的数据");
    // 删除 localStorage 中的数据
    localStorage.removeItem(key);
    // 从 flowChartList 中删除数据
    const index = flowChartList.findIndex(
      item => item.projectId === projectId && item.objectId === id && item.objectType === typeId
    );
    if (index !== -1) {
      flowChartList.splice(index, 1);
    }
  }

  return isSequenceMatch;
};

//  从已保存的流程图数据初始化输入输出节点
const initializeIONodes = (
  projectId: string,
  typeId: string,
  id: string,
  currentNodes: Node[],
  currentEdges: Edge[],
  flowChartList: any[],
  options: {
    isProcessFlow?: boolean; // 是否是工艺流程界面
  } = {}
): { nodes: Node[]; edges: Edge[] } => {
  const { isProcessFlow = false } = options;
  const newNodes = [...currentNodes];
  const newEdges = [...currentEdges];

  let existingFlowChart;

  if (isProcessFlow) {
    // processFlow界面直接从flowChartList查找
    existingFlowChart = flowChartList.find(
      item => item.projectId === projectId && item.objectId === id && item.objectType === typeId
    );
  } else {
    // selfMadeEmission界面先从localStorage查找
    const selfKey = typeId === "0" ? `selfMadeEmission_${projectId}_${typeId}` : `selfMadeEmission_${projectId}_${typeId}_${id}`;
    const savedFlowChart = localStorage.getItem(selfKey);

    existingFlowChart = savedFlowChart
      ? JSON.parse(savedFlowChart)
      : flowChartList.find(item => item.projectId === projectId && item.objectId === id && item.objectType === typeId);
  }

  if (!existingFlowChart?.nodes) return { nodes: newNodes, edges: newEdges };

  // 使用现有的checkAndCleanProcessSequence方法检查工艺顺序
  const isSequenceMatch = checkAndCleanProcessSequence(
    currentNodes,
    existingFlowChart,
    isProcessFlow ? "" : `selfMadeEmission_${projectId}_${typeId}_${id}`, // processFlow不需要存储键
    projectId,
    typeId,
    id,
    flowChartList
  );

  if (!isSequenceMatch) {
    return { nodes: newNodes, edges: newEdges };
  }

  // 初始化输入输出节点
  existingFlowChart.nodes.forEach((flowNode: { nodeId: string; inputNodes: any[]; outputNodes: any[] }) => {
    const defaultNode = newNodes.find(node => node.id === flowNode.nodeId);
    if (!defaultNode) return;

    // 添加输入节点
    flowNode.inputNodes.forEach((input: any) => {
      const newNodeId = (Math.max(...newNodes.map(node => parseInt(node.id))) + 1).toString();

      const inputNode: Node = {
        id: newNodeId,
        type: "output",
        data: {
          label: input.inputType,
          ...(isProcessFlow && {
            consumption: input.inputConsumption,
            unit: input.inputUnit
          }),
          toolbarPosition: Position.Left,
          isEmission: isProcessFlow ? 0 : 1
        },
        position: {
          x: input.XLocation,
          y: input.YLocation
        }
      };

      newNodes.push(inputNode);
      newEdges.push(createNewEdge(inputNode.id, defaultNode.id));
    });

    // 添加输出节点
    flowNode.outputNodes.forEach((output: any) => {
      const newNodeId = (Math.max(...newNodes.map(node => parseInt(node.id))) + 1).toString();

      const outputNode: Node = {
        id: newNodeId,
        type: "input",
        data: {
          label: output.outputName,
          output: output.outputType,
          ...(isProcessFlow && {
            consumption: output.outputConsumption,
            unit: output.outputUnit
          }),
          toolbarPosition: Position.Right,
          isEmission: isProcessFlow ? 0 : 1
        },
        position: {
          x: output.XLocation,
          y: output.YLocation
        }
      };

      newNodes.push(outputNode);
      newEdges.push(createNewEdge(defaultNode.id, outputNode.id));
    });
  });
  console.log("初始化输入输出节点完成！handler", newNodes, newEdges);
  return { nodes: newNodes, edges: newEdges };
};

// 获取节点的连接节点
const getConnectedNodes = (defaultNode: Node, nodes: Node[], edges: Edge[], type?: "input" | "output"): Node[] => {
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
const updateEmissionList = (projectId: string, id: string, labels: string[]): void => {
  const combinedLabels = labels.join("、");
  const emissionIndex = selfMadeEmissionList.value.findIndex(item => item.projectId === projectId && item.processId === id);
  selfMadeEmissionList.value[emissionIndex].emissions = combinedLabels;
};

/**
 * 构建流程图数据
 */
const buildFlowChartData = (
  defaultNodes: Node[],
  nodes: Node[],
  edges: Edge[],
  projectId: string,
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
      equipmentName: defaultNode.data.equipmentName || "",
      inputNodes: getConnectedNodes(defaultNode, nodes, edges, "output").map(node => ({
        inputType: node.data?.label || "",
        inputConsumption: node.data?.consumption || "",
        inputUnit: node.data?.unit || "",
        XLocation: node.position.x,
        YLocation: node.position.y
      })),
      outputNodes: getConnectedNodes(defaultNode, nodes, edges, "input").map(node => ({
        outputType: node.data?.output || "",
        outputConsumption: node.data?.consumption || "",
        outputName: node.data?.label || "",
        outputUnit: node.data?.unit || "",
        XLocation: node.position.x,
        YLocation: node.position.y
      }))
    }))
  };
};

/**
 * 更新 flowChartList 数据
 */
const updateFlowChartList = (flowChartData: any, projectId: string, typeId: string, id: string, flowChartList: any[]): void => {
  const existingIndex = flowChartList.findIndex(
    item => item.projectId === projectId && item.objectId === id && item.objectType === typeId
  );

  if (existingIndex !== -1) {
    flowChartList[existingIndex] = flowChartData;
  } else {
    flowChartList.push(flowChartData);
  }
};

/**
 * 保存流程图数据
 */
const saveFlowChart = (
  nodes: Node[],
  edges: Edge[],
  projectId: string,
  typeId: string,
  id: string,
  flowChartList: any[],
  options: {
    isProcessFlow?: boolean;
  } = {}
): void => {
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
      updateEmissionList(projectId, id, allNodeLabels);
    }

    // 构建流程图数据
    const flowChartData = buildFlowChartData(defaultNodes, nodes, edges, projectId, typeId, id);

    // 更新 flowChartList
    updateFlowChartList(flowChartData, projectId, typeId, id, flowChartList);

    // 只在 selfMadeEmission 界面保存到 localStorage
    if (!options.isProcessFlow) {
      const key = typeId === "0" ? `selfMadeEmission_${projectId}_${typeId}` : `selfMadeEmission_${projectId}_${typeId}_${id}`;
      localStorage.setItem(key, JSON.stringify(flowChartData));
    }

    console.log("保存成功");
  } catch (error) {
    console.error("保存流程图数据时出错:", error);
    throw new Error("保存失败");
  }
};

// 更新导出
export {
  createNewNode,
  createNewEdge,
  createDefaultNode,
  initializeFlowChart,
  initializeIONodes,
  realignIONodes,
  saveFlowChart,
  getConnectedNodes,
  updateFlowChartList
};
