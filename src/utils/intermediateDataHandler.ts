export interface IntermediateNodeIO {
  ioNodeId?: string; // 输入输出节点的 nodeId
  inputType?: number;
  inputCategory?: number | null;
  inputConsumption?: number | null;
  inputUnit?: number | null;
  consumableName?: string | null;
  materialId?: number | null;
  dataSource?: string | null;
  equipmentId?: number | null;
  samplingNote?: string | null;
  outputType?: number;
  outputConsumption?: number | null;
  outputName?: string;
  outputUnit?: number | null;
}

export interface IntermediateNode {
  nodeId: string;
  process: any;
  equipments: any[];
  inputNodes: IntermediateNodeIO[];
  outputNodes: IntermediateNodeIO[];
}

export interface IntermediateData {
  projectId: number;
  objectId: string;
  objectType: string;
  objectName?: string;
  nodes: IntermediateNode[];
}

const cloneData = <T>(data: T): T => {
  return data ? JSON.parse(JSON.stringify(data)) : ({} as T);
};

export const cloneFlowChartData = (data: any): IntermediateData => {
  return cloneData<IntermediateData>(data || {});
};

/** 通过 ioNodeId 查找节点 */
export const findNodeByIoNodeId = (
  data: IntermediateData | null | undefined,
  ioNodeId: string
): { node: IntermediateNode; type: "input" | "output"; index: number } | null => {
  if (!data?.nodes?.length || !ioNodeId) return null;
  for (const node of data.nodes) {
    if (node.inputNodes?.length) {
      const index = node.inputNodes.findIndex(input => input.ioNodeId === ioNodeId);
      if (index !== -1) {
        return { node, type: "input", index };
      }
    }
    if (node.outputNodes?.length) {
      const index = node.outputNodes.findIndex(output => output.ioNodeId === ioNodeId);
      if (index !== -1) {
        return { node, type: "output", index };
      }
    }
  }
  return null;
};

export const convertIntermediateToBackend = (data: IntermediateData | null | undefined) => {
  if (!data) return null;
  const cloned = cloneFlowChartData(data);
  cloned?.nodes?.forEach(node => {
    node.inputNodes?.forEach(input => {
      if ("ioNodeId" in input) {
        delete input.ioNodeId;
      }
    });
    node.outputNodes?.forEach(output => {
      if ("ioNodeId" in output) {
        delete output.ioNodeId;
      }
    });
  });
  return cloned;
};

