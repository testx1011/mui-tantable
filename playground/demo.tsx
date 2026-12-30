import Button from '@mui/material/Button';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import type { TanTableColumnDef } from '../src/types/columns';
import type {
  TanTableEmptyStateSlotProps,
  TanTablePaginationSlotProps,
  TanTableToolbarSlotProps,
} from '../src/types/core';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: boolean;
}

export const columns: TanTableColumnDef<User>[] = [
  { accessorKey: 'id', header: 'ID', size: 64 },
  { accessorKey: 'name', header: 'Nombre', cellType: 'text' },
  { accessorKey: 'email', header: 'Correo', cellType: 'email' },
  { accessorKey: 'role', header: 'Rol', cellType: 'text' },
  { accessorKey: 'status', header: 'Activo', cellType: 'boolean' },
];

export const filterColumns: TanTableColumnDef<User>[] = [
  { ...columns[0], filterType: 'number' },
  ...columns.slice(1),
];

export const sampleData: User[] = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: true },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: true },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User', status: false },
  { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'Manager', status: true },
  { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', role: 'User', status: true },
  { id: 6, name: 'David Lee', email: 'david@example.com', role: 'Admin', status: false },
  { id: 7, name: 'Eva Martinez', email: 'eva@example.com', role: 'User', status: true },
  { id: 8, name: 'Frank Garcia', email: 'frank@example.com', role: 'Manager', status: true },
];

export const accentedData: User[] = [
  ...sampleData,
  { id: 9, name: 'José Pérez', email: 'jp@example.com', role: 'User', status: true },
];

export const largeData: User[] = [
  ...sampleData,
  ...Array.from({ length: 992 }, (_, index) => {
    const id = index + 9;
    return {
      id,
      name: `Usuario ${id}`,
      email: `usuario${id}@example.com`,
      role: 'User',
      status: index % 2 === 0,
    };
  }),
];

export const columnGroupingModel = [
  { groupId: 'personal', headerName: 'Datos personales', children: ['name', 'email'] },
  { groupId: 'work', headerName: 'Trabajo', children: ['role', 'status'] },
];

export const CustomToolbar = ({ table }: TanTableToolbarSlotProps<User>): React.ReactElement => {
  const selected = table.getSelectedRowModel().rows.length;

  return (
    <div className="custom-slot-bar">
      <span className="custom-slot-title">Toolbar personalizada</span>
      <span>Seleccionadas: {selected}</span>
    </div>
  );
};

export const CustomPagination = ({
  table,
}: TanTablePaginationSlotProps<User>): React.ReactElement => {
  const pageIndex = table.getState().pagination.pageIndex;
  const pageCount = table.getPageCount();

  return (
    <div className="custom-slot-bar custom-slot-pagination">
      <Button
        size="small"
        variant="outlined"
        onClick={() => table.previousPage()}
        disabled={!table.getCanPreviousPage()}
      >
        Anterior
      </Button>
      <Typography variant="caption">
        Página {pageIndex + 1} / {Math.max(pageCount, 1)}
      </Typography>
      <Button
        size="small"
        variant="outlined"
        onClick={() => table.nextPage()}
        disabled={!table.getCanNextPage()}
      >
        Siguiente
      </Button>
    </div>
  );
};

export const CustomEmptyState = ({
  colSpan,
}: TanTableEmptyStateSlotProps<User>): React.ReactElement => (
  <TableRow>
    <TableCell colSpan={colSpan} sx={{ p: 5, textAlign: 'center' }}>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        Estado vacío personalizado
      </Typography>
      <Typography variant="caption" color="text.secondary">
        No hay usuarios para mostrar
      </Typography>
    </TableCell>
  </TableRow>
);
