import { describe, it, expect } from 'vitest';
import { parseColumnGrouping } from '../components/table/hooks/useColumnGrouping';
import type { ColumnGroup } from '../types/columnGrouping';

const columnIds = ['id', 'name', 'email', 'role', 'active'];

describe('parseColumnGrouping', () => {
  it('returns empty structure for empty model', () => {
    const state = parseColumnGrouping({ model: [], columnIds });
    expect(state.headerStructure).toEqual([]);
    expect(state.maxDepth).toBe(0);
  });

  it('lays out single-level groups with all leaf columns visible', () => {
    const model: ColumnGroup[] = [
      {
        groupId: 'personal',
        headerName: 'Datos personales',
        headerAlign: 'center',
        children: ['name', 'email'],
      },
      { groupId: 'trabajo', headerName: 'Trabajo', children: ['role', 'active'] },
    ];
    const state = parseColumnGrouping({ model, columnIds });
    expect(state.maxDepth).toBe(1);
    expect(state.headerStructure).toHaveLength(2);

    const row0 = state.headerStructure[0].groups;
    expect(row0.map((c) => c.groupId)).toEqual([null, 'personal', 'trabajo']);
    expect(row0[0]).toMatchObject({
      isLeaf: true,
      columnId: 'id',
      colSpan: 1,
      rowSpan: 2,
    });
    expect(row0[1]).toMatchObject({
      groupId: 'personal',
      headerName: 'Datos personales',
      headerAlign: 'center',
      colSpan: 2,
      rowSpan: 1,
      isLeaf: false,
    });
    expect(row0[2]).toMatchObject({ groupId: 'trabajo', colSpan: 2, rowSpan: 1 });

    const row1 = state.headerStructure[1].groups;
    expect(row1.map((c) => c.columnId)).toEqual(['name', 'email', 'role', 'active']);
    for (const cell of row1) {
      expect(cell.isLeaf).toBe(true);
      expect(cell.colSpan).toBe(1);
      expect(cell.rowSpan).toBe(1);
      expect(cell.groupId).toBeNull();
    }

    // every column appears exactly once as a leaf cell
    const allCells = state.headerStructure.flatMap((r) => r.groups);
    const leafIds = allCells
      .filter((c) => c.isLeaf)
      .map((c) => c.columnId)
      .sort();
    expect(leafIds).toEqual([...columnIds].sort());
  });

  it('lays out nested two-level groups in 3 rows without holes', () => {
    const model: ColumnGroup[] = [
      {
        groupId: 'a',
        headerName: 'A',
        children: [{ groupId: 'a1', headerName: 'A1', children: ['name', 'email'] }, 'role'],
      },
    ];
    const state = parseColumnGrouping({ model, columnIds: ['id', 'name', 'email', 'role'] });
    expect(state.maxDepth).toBe(2);
    expect(state.headerStructure).toHaveLength(3);

    const [row0, row1, row2] = state.headerStructure.map((r) => r.groups);
    expect(row0.map((c) => c.groupId)).toEqual([null, 'a']);
    expect(row0[0]).toMatchObject({ columnId: 'id', rowSpan: 3, isLeaf: true });
    expect(row0[1]).toMatchObject({ groupId: 'a', colSpan: 3, rowSpan: 1, isLeaf: false });

    expect(row1.map((c) => c.groupId)).toEqual(['a1', null]);
    expect(row1[0]).toMatchObject({ groupId: 'a1', colSpan: 2, rowSpan: 1 });
    expect(row1[1]).toMatchObject({ columnId: 'role', colSpan: 1, rowSpan: 2, isLeaf: true });

    expect(row2.map((c) => c.columnId)).toEqual(['name', 'email']);
  });

  it('skips groups whose children are all hidden and keeps columns ungrouped', () => {
    const model: ColumnGroup[] = [
      { groupId: 'hidden', headerName: 'Hidden', children: ['ghost1', 'ghost2'] },
      { groupId: 'real', headerName: 'Real', children: ['name'] },
    ];
    const state = parseColumnGrouping({ model, columnIds: ['id', 'name'] });
    expect(state.maxDepth).toBe(1);
    expect(state.headerStructure).toHaveLength(2);

    expect(state.headerStructure[0].groups.map((c) => c.groupId)).toEqual([null, 'real']);
    expect(state.headerStructure[0].groups[0]).toMatchObject({ columnId: 'id', rowSpan: 2 });
    expect(state.headerStructure[1].groups.map((c) => c.columnId)).toEqual(['name']);
    expect(state.lookup.hidden).toBeDefined();
  });
});
