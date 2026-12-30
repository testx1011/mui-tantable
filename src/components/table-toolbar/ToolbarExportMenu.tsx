import {
  exportToCSV,
  exportToExcel,
  exportToJSON,
  exportToPDF,
  printTable,
} from '../../utils/exporters';
import { ExportMenu, type Props } from './ExportMenu';

export default function ToolbarExportMenu<TData>(
  props: Omit<Props<TData>, 'handleExport'>,
): React.ReactElement {
  const handleExport = (format: string) => {
    props.onClose();
    // PDF and print must open their window during the click.
    try {
      switch (format) {
        case 'csv':
          return exportToCSV(props.table);
        case 'excel':
          return exportToExcel(props.table);
        case 'json':
          return exportToJSON(props.table);
        case 'pdf':
          return exportToPDF(props.table);
        case 'print':
          return printTable(props.table);
      }
    } catch (error) {
      console.error(`Failed to export table (${format})`, error);
    }
  };

  return <ExportMenu {...props} handleExport={handleExport} />;
}
