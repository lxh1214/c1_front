import type { Node, Edge } from "@vue-flow/core";
import { getIONodesOfDefault, getDefaultIdsInRow } from "./transform";

// 占用盒：表示节点组在画布上的矩形区域
export type Box = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  centerX: number;
  centerY: number;
  width: number;
  height: number;
};

export type OccupiedBoxOptions = {
  defaultWidth: number;
  defaultHeight: number;
  ioWidth: number;
  ioHeight: number;
  ioGap: number;
  ioTopPad: number;
  ioBottomPad: number;
  sidePadX: number;
};

const DEFAULT_OPTIONS: OccupiedBoxOptions = {
  defaultWidth: 160,
  defaultHeight: 80,
  ioWidth: 140,
  ioHeight: 36,
  ioGap: 45,
  ioTopPad: 25,
  ioBottomPad: 25,
  sidePadX: 20
};

const ZERO_BOX: Box = {
  left: 0,
  right: 0,
  top: 0,
  bottom: 0,
  centerX: 0,
  centerY: 0,
  width: 0,
  height: 0
};

/**
 * 计算单个默认节点组的占用盒（包含其所有 IO 节点）
 */
export function getOccupiedBox(
  defaultNodeId: string,
  nodes: Node[],
  edges: Edge[],
  options?: Partial<OccupiedBoxOptions>
): Box {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const defaultNode = nodes.find(n => n.id === defaultNodeId && n.type === "default");
  if (!defaultNode) {
    throw new Error(`Default node with id "${defaultNodeId}" not found or is not of type "default"`);
  }

  const ioNodes = getIONodesOfDefault(defaultNodeId, nodes, edges);
  const inputCount = ioNodes.inputNodes.length;
  const outputCount = ioNodes.outputNodes.length;
  const defaultX = defaultNode.position.x;
  const defaultY = defaultNode.position.y;

  // 计算输入/输出 IO 占用的垂直空间
  const inputsHeight = inputCount === 0 ? 0 : (inputCount - 1) * opts.ioGap + opts.ioHeight + opts.ioTopPad;
  const outputsHeight = outputCount === 0 ? 0 : (outputCount - 1) * opts.ioGap + opts.ioHeight + opts.ioBottomPad;
  const top = defaultY - inputsHeight;
  const bottom = defaultY + opts.defaultHeight + outputsHeight;
  const left = defaultX - opts.sidePadX;
  const right = defaultX + opts.defaultWidth + opts.sidePadX;

  return {
    left,
    right,
    top,
    bottom,
    centerX: left + (right - left) / 2,
    centerY: top + (bottom - top) / 2,
    width: right - left,
    height: bottom - top
  };
}

/**
 * 计算整行的占用盒（该行所有默认节点组的并集）
 */
export function getRowOccupiedBox(
  row: number,
  nodes: Node[],
  edges: Edge[],
  options?: Partial<OccupiedBoxOptions>
): Box {
  const defaultIds = getDefaultIdsInRow(nodes, row);
  if (defaultIds.length === 0) return ZERO_BOX;

  const boxes = defaultIds.map(id => getOccupiedBox(id, nodes, edges, options));
  if (boxes.length === 0) return ZERO_BOX;

  // 计算所有占用盒的并集
  const left = Math.min(...boxes.map(b => b.left));
  const right = Math.max(...boxes.map(b => b.right));
  const top = Math.min(...boxes.map(b => b.top));
  const bottom = Math.max(...boxes.map(b => b.bottom));

  return {
    left,
    right,
    top,
    bottom,
    centerX: left + (right - left) / 2,
    centerY: top + (bottom - top) / 2,
    width: right - left,
    height: bottom - top
  };
}

// 检测两个占用盒在 X 轴是否重叠
export function isOverlapX(boxA: Box, boxB: Box, padding: number): boolean {
  return boxB.left <= boxA.right + padding && boxB.right >= boxA.left - padding;
}

// 检测两个占用盒在 Y 轴是否重叠（考虑间距）
export function isOverlapY(boxA: Box, boxB: Box, gap: number): boolean {
  return boxB.top <= boxA.bottom + gap && boxA.top <= boxB.bottom + gap;
}

