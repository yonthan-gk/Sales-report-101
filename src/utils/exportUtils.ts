import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface ReportExportColumn {
  header: string;
  key: string;
}

export const exportToExcel = (
  filename: string,
  sheetName: string,
  data: Record<string, unknown>[]
) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName || 'Report');
  
  // Auto width calculation
  const maxLen = data.reduce((acc, row) => {
    Object.keys(row).forEach((key, colIndex) => {
      const val = String(row[key] ?? '');
      acc[colIndex] = Math.max(acc[colIndex] || 10, val.length + 2);
    });
    return acc;
  }, [] as number[]);

  worksheet['!cols'] = maxLen.map(w => ({ wch: Math.min(w, 40) }));

  XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`);
};

export const exportToPDF = (
  title: string,
  subtitle: string,
  columns: { header: string; dataKey: string }[],
  data: Record<string, unknown>[]
) => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  // Header Title
  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59);
  doc.text(title, 14, 16);

  // Subtitle
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`${subtitle} • Generated on ${new Date().toLocaleDateString()}`, 14, 22);

  const tableBody = data.map(row => 
    columns.map(col => String(row[col.dataKey] ?? '-'))
  );

  autoTable(doc, {
    startY: 28,
    head: [columns.map(c => c.header)],
    body: tableBody,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
  });

  doc.save(`${title.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`);
};
