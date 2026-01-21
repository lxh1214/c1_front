import { Node, Edge, Position, MarkerType } from "@vue-flow/core";
import { inputType } from "@/utils/serviceDict";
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
    layoutRow?: number;
    layoutCol?: number;
  } = {}
): Node => {
  const { isEmission = 1, layoutRow, layoutCol } = options;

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
      toolbarPosition: Position.Bottom,
      layoutRow,
      layoutCol
    },
    position,
    sourcePosition: Position.Bottom, // 允许从下方连接到输出节点
    targetPosition: Position.Top // 允许从上方接收输入节点连接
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
 * 初始化横向流程图（蛇形布局）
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
    gapY?: number;
  } = {}
): { nodes: Node[]; edges: Edge[] } => {
  const { spacing = 250, isEmission = 1, startX = 100, startY = 300, gapY } = options;
  const nodesPerRow = 4; // 每行固定4个节点
  const verticalSpacing = gapY !== undefined ? gapY : spacing; // gapY默认等于spacing
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // 创建节点（蛇形布局）
  processes.forEach((process, index) => {
    const row = Math.floor(index / nodesPerRow); // 行号（从0开始）
    const col = index % nodesPerRow; // 列号（0-3）
    const isEvenRow = row % 2 === 0; // 是否为偶数行

    // 计算x坐标（蛇形规则）
    let x: number;
    if (isEvenRow) {
      // 偶数行：从左到右
      x = startX + col * spacing;
    } else {
      // 奇数行：从右到左
      x = startX + (nodesPerRow - 1 - col) * spacing;
    }

    // 计算y坐标（按行递增）
    const y = startY + row * verticalSpacing;

    const nodePosition = { x, y };
    const node = createDefaultNode((index + 1).toString(), process, nodePosition, { 
      isEmission,
      layoutRow: row,
      layoutCol: col
    });
    nodes.push(node);

    // 创建同一行内的边的连接（跨行折返边单独处理）
    if (index > 0) {
      const prevIndex = index - 1;
      const prevRow = Math.floor(prevIndex / nodesPerRow);
      const isCurrentRowEven = isEvenRow;

      // 判断是否是行与行之间的折返边
      const isRowTransition = prevRow !== row;

      // 只处理同一行内的连接，跨行折返边单独处理
      if (!isRowTransition) {
        // 同一行内的连接：方向随行方向变化
        const sourceHandle = isCurrentRowEven ? "right" : "left";
        const targetHandle = isCurrentRowEven ? "left" : "right";
        const edge: Edge = {
          id: `e${prevIndex + 1}-${index + 1}`,
          source: (prevIndex + 1).toString(),
          target: (index + 1).toString(),
          sourceHandle,
          targetHandle,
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
        edges.push(edge);
      }
    }
  });

  // 单独处理行与行之间的折返边：本行末端 → 下一行起点
  const totalRows = Math.ceil(processes.length / nodesPerRow);

  const rowStartIndex = (r: number) => r * nodesPerRow;
  const rowEndIndex = (r: number) => Math.min((r + 1) * nodesPerRow - 1, processes.length - 1);

  for (let row = 0; row < totalRows - 1; row++) {
    const prevIndex = rowEndIndex(row);         // 本行最后一个索引（路径末端）
    const nextIndex = rowStartIndex(row + 1);   // 下一行第一个索引（路径起点）

    // 防御：避免越界
    if (prevIndex < 0 || nextIndex < 0 || prevIndex >= processes.length || nextIndex >= processes.length) continue;

    // sourceHandle：偶数行末端在右侧 → "right"；奇数行末端在左侧 → "left"
    const sourceHandle = row % 2 === 0 ? "right" : "left";
    // targetHandle：下一行起点：偶数行起点在左侧 → "left"；奇数行起点在右侧 → "right"
    const targetHandle = (row + 1) % 2 === 0 ? "left" : "right";
    // 方向：偶数行折返在右侧（1），奇数行折返在左侧（-1）
    const side = row % 2 === 0 ? 1 : -1;

    edges.push({
      id: `e${prevIndex + 1}-${nextIndex + 1}`,
      source: (prevIndex + 1).toString(),
      target: (nextIndex + 1).toString(),
      sourceHandle,
      targetHandle,
      type: "offsetDown",
      data: { side }, // 关键：把方向写进去，不依赖 handle 字符串
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: "#999999"
      },
      style: {
        stroke: "#999999",
        strokeWidth: 1
      }
    });
  }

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

