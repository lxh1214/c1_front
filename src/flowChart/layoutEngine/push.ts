import type { Node, Edge } from "@vue-flow/core";
import { getRowOccupiedBox, type Box, isOverlapX, isOverlapY } from "./geometry";
import { moveRowY } from "./transform";

export type PushMode = "pushSelfDownOnAbove" | "pushAboveUpOnAbove";

export type PushDownOptions = {
  gap: number; // 垂直间距
  xOverlapPadding: number; // 横向重叠容错
  maxIterations: number; // 最大迭代次数
  mode?: PushMode; // 上方碰撞处理策略
};

const DEFAULT_OPTIONS: PushDownOptions = {
  gap: 30,
  xOverlapPadding: 30,
  maxIterations: 20
};

// 获取默认节点的行号
function getRowOfDefault(nodes: Node[], defaultId: string): number {
  const n = nodes.find(x => x.type === "default" && x.id === defaultId);
  return typeof n?.data?.layoutRow === "number" ? n.data.layoutRow : 0;
}

/**
 * 垂直推挤算法：检测并解决节点行之间的碰撞
 * 采用链式推挤策略，优先处理上方碰撞，然后处理下方碰撞
 */
export function applyVerticalPushDown(
  nodes: Node[],
  edges: Edge[],
  anchorDefaultId: string,
  options?: Partial<PushDownOptions>
): Node[] {
  const opts = { ...DEFAULT_OPTIONS, mode: "pushSelfDownOnAbove", ...options };
  let currentNodes = nodes;
  let currentAnchorRow = getRowOfDefault(nodes, anchorDefaultId);

  for (let iter = 0; iter < opts.maxIterations; iter++) {
    const anchorRowBox = getRowOccupiedBox(currentAnchorRow, currentNodes, edges);
    const allRows = Array.from(
      new Set(
        currentNodes
          .filter(n => n.type === "default" && typeof n.data?.layoutRow === "number")
          .map(n => n.data.layoutRow as number)
      )
    ).sort((a, b) => a - b);

    const aboveRows = allRows.filter(r => r < currentAnchorRow);
    const belowRows = allRows.filter(r => r > currentAnchorRow);

    // 检测上方行碰撞
    const collidingAbove: Array<{ row: number; box: Box; dySelfDown: number; dyAboveUp: number }> = [];
    for (const row of aboveRows) {
      const box = getRowOccupiedBox(row, currentNodes, edges);
      if (isOverlapX(anchorRowBox, box, opts.xOverlapPadding) && isOverlapY(anchorRowBox, box, opts.gap)) {
        collidingAbove.push({
          row,
          box,
          dySelfDown: box.bottom + opts.gap - anchorRowBox.top,
          dyAboveUp: anchorRowBox.top - opts.gap - box.bottom
        });
      }
    }

    // 检测下方行碰撞
    const collidingBelow: Array<{ row: number; box: Box; dyDown: number }> = [];
    for (const row of belowRows) {
      const box = getRowOccupiedBox(row, currentNodes, edges);
      if (isOverlapX(anchorRowBox, box, opts.xOverlapPadding) && isOverlapY(anchorRowBox, box, opts.gap)) {
        collidingBelow.push({
          row,
          box,
          dyDown: anchorRowBox.bottom + opts.gap - box.top
        });
      }
    }

    // 处理上方碰撞：优先推本行下移或推上方行上移
    if (collidingAbove.length > 0) {
      const nearest = collidingAbove.reduce((a, b) => (b.box.bottom > a.box.bottom ? b : a));
      if (opts.mode === "pushSelfDownOnAbove") {
        const dy = nearest.dySelfDown;
        if (dy > 0) {
          currentNodes = moveRowY(currentAnchorRow, currentNodes, edges, dy);
          continue;
        }
      } else if (opts.mode === "pushAboveUpOnAbove") {
        const dy = nearest.dyAboveUp;
        if (dy < 0) {
          currentNodes = moveRowY(nearest.row, currentNodes, edges, dy);
          currentAnchorRow = nearest.row;
          continue;
        }
      }
    }

    // 处理下方碰撞：推下方行下移
    if (collidingBelow.length > 0) {
      const nearest = collidingBelow.reduce((a, b) => (b.box.top < a.box.top ? b : a));
      const dy = nearest.dyDown;
      if (dy > 0) {
        currentNodes = moveRowY(nearest.row, currentNodes, edges, dy);
        currentAnchorRow = nearest.row;
        continue;
      }
    }

    break;
  }

  return currentNodes;
}

