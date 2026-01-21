import type { Node, Edge } from "@vue-flow/core";

/**
 * 获取与默认节点直接连接的所有 IO 节点
 */
export function getIONodesOfDefault(
  defaultNodeId: string,
  nodes: Node[],
  edges: Edge[]
): { inputNodes: Node[]; outputNodes: Node[]; all: Node[] } {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const inputNodeIds = new Set<string>();
  const outputNodeIds = new Set<string>();

  for (const edge of edges) {
    if (edge.target === defaultNodeId) {
      const node = nodeMap.get(edge.source);
      if (node?.type === "output") inputNodeIds.add(node.id);
    }
    if (edge.source === defaultNodeId) {
      const node = nodeMap.get(edge.target);
      if (node?.type === "input") outputNodeIds.add(node.id);
    }
  }

  const inputNodes = Array.from(inputNodeIds).map(id => nodeMap.get(id)!).filter(Boolean);
  const outputNodes = Array.from(outputNodeIds).map(id => nodeMap.get(id)!).filter(Boolean);
  const all = Array.from(new Set([...inputNodeIds, ...outputNodeIds])).map(id => nodeMap.get(id)!).filter(Boolean);

  return { inputNodes, outputNodes, all };
}

// 获取默认节点组的所有节点 ID
export function getDefaultGroupNodeIds(defaultNodeId: string, nodes: Node[], edges: Edge[]): string[] {
  const ioNodes = getIONodesOfDefault(defaultNodeId, nodes, edges);
  return Array.from(new Set([defaultNodeId, ...ioNodes.all.map(n => n.id)]));
}

// 批量移动指定节点的 Y 坐标
export function moveNodesYByIds(nodes: Node[], ids: string[], dy: number): Node[] {
  const idSet = new Set(ids);
  return nodes.map(node =>
    idSet.has(node.id)
      ? { ...node, position: { ...node.position, y: node.position.y + dy } }
      : node
  );
}

// 移动默认节点组的所有节点 Y 坐标
export function moveGroupY(defaultNodeId: string, nodes: Node[], edges: Edge[], dy: number): Node[] {
  return moveNodesYByIds(nodes, getDefaultGroupNodeIds(defaultNodeId, nodes, edges), dy);
}

// 获取指定行的所有默认节点 ID
export function getDefaultIdsInRow(nodes: Node[], row: number): string[] {
  return nodes.filter(n => n.type === "default" && n.data?.layoutRow === row).map(n => n.id);
}

/**
 * 移动整行的所有节点（该行所有 default + 各自 IO 节点）
 */
export function moveRowY(row: number, nodes: Node[], edges: Edge[], dy: number): Node[] {
  if (dy === 0) return nodes;
  const defaultIds = getDefaultIdsInRow(nodes, row);
  if (defaultIds.length === 0) return nodes;
  const allIds = new Set<string>();
  for (const defId of defaultIds) {
    getDefaultGroupNodeIds(defId, nodes, edges).forEach(id => allIds.add(id));
  }
  return moveNodesYByIds(nodes, Array.from(allIds), dy);
}

