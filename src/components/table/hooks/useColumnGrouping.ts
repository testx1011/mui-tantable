import type {
  ColumnGroup,
  ColumnGroupNode,
  ColumnGroupingState,
  ColumnGroupHeaderCell,
} from '../../../types/columnGrouping';

export interface ParseColumnGroupingOptions {
  model: ColumnGroup[];
  columnIds: string[];
}

export function parseColumnGrouping({
  model,
  columnIds,
}: ParseColumnGroupingOptions): ColumnGroupingState {
  const lookup: Record<string, Omit<ColumnGroup, 'children'>> = {};
  const maxDepth = getMaxDepth(model);

  function buildLookup(groups: ColumnGroup[], parentPath: string[] = []) {
    for (const group of groups) {
      lookup[group.groupId] = {
        groupId: group.groupId,
        headerName: group.headerName,
        description: group.description,
        headerAlign: group.headerAlign,
        renderHeaderGroup: group.renderHeaderGroup,
        headerClassName: group.headerClassName,
      };

      if (group.children) {
        buildLookup(
          group.children.filter((c: ColumnGroupNode): c is ColumnGroup => typeof c === 'object'),
          [...parentPath, group.groupId],
        );
      }
    }
  }

  buildLookup(model);

  return {
    lookup,
    headerStructure: buildHeaderStructure(model, columnIds),
    maxDepth,
  };
}

function getMaxDepth(groups: ColumnGroup[]): number {
  let max = 0;
  for (const group of groups) {
    const childDepth = getChildDepth(group.children);
    max = Math.max(max, childDepth + 1);
  }
  return max;
}

function getChildDepth(children: ColumnGroupNode[]): number {
  let max = 0;
  for (const child of children) {
    if (typeof child === 'object') {
      const childDepth = getChildDepth(child.children);
      max = Math.max(max, childDepth + 1);
    }
  }
  return max;
}

function buildHeaderStructure(
  groups: ColumnGroup[],
  columnIds: string[],
): { groups: ColumnGroupHeaderCell[] }[] {
  if (groups.length === 0) return [];

  const maxDepth = getMaxDepth(groups);
  const rowCount = maxDepth + 1;

  // Layout: rows = maxDepth group rows + 1 shared leaf row. A group cell occupies
  // only its own depth row (rowSpan 1); its leaf children render in the row below
  // with a rowSpan that reaches the leaf row, so every row stays column-aligned.
  type PositionedCell = ColumnGroupHeaderCell & { position: number };
  const rows: PositionedCell[][] = Array.from({ length: rowCount }, () => []);
  const leafPlacement = new Map<string, { row: number; rowSpan: number }>();

  function collectGroup(group: ColumnGroup, depth: number): string[] {
    const covered: string[] = [];
    for (const child of group.children) {
      if (typeof child === 'string') {
        if (columnIds.includes(child)) {
          covered.push(child);
          leafPlacement.set(child, { row: depth + 1, rowSpan: maxDepth - depth });
        }
      } else {
        covered.push(...collectGroup(child, depth + 1));
      }
    }
    if (covered.length === 0) return [];
    rows[depth].push({
      groupId: group.groupId,
      headerName: group.headerName,
      headerAlign: group.headerAlign,
      colSpan: covered.length,
      rowSpan: 1,
      isLeaf: false,
      position: Math.min(...covered.map((id) => columnIds.indexOf(id))),
    });
    return covered;
  }

  for (const group of groups) {
    collectGroup(group, 0);
  }

  // Leaf columns: grouped ones under their parent group, ungrouped ones in row 0
  // spanning every row so no slot is left empty.
  for (const colId of columnIds) {
    const placement = leafPlacement.get(colId);
    rows[placement ? placement.row : 0].push({
      groupId: null,
      colSpan: 1,
      rowSpan: placement ? placement.rowSpan : rowCount,
      isLeaf: true,
      columnId: colId,
      position: columnIds.indexOf(colId),
    });
  }

  return rows.map((row) => ({
    groups: row
      .sort((a, b) => a.position - b.position)
      .map(({ position: _position, ...cell }) => cell),
  }));
}
