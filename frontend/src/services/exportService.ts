import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// Les nombres au format français contiennent des espaces insécables, que les polices du PDF ne savent pas afficher.
const pdfText = (value: any) => typeof value === 'string' ? value.replace(/[\u202F\u00A0]/g, ' ') : value;

export const exportToPDF = (
    title: string,
    headers: string[][],
    data: any[][],
    fileName: string = 'rapport.pdf'
) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(26, 29, 35); // Dark theme matching app
    doc.rect(0, 0, pageWidth, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('RIVULIS COST OPTIMIZER', 15, 20);

    doc.setFontSize(10);
    doc.text(`Généré le: ${format(new Date(), 'dd MMMM yyyy HH:mm', { locale: fr })}`, 15, 30);

    // Title
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.text(title, 15, 55);

    autoTable(doc, {
        startY: 65,
        head: headers,
        body: data.map(row => row.map(pdfText)),
        theme: 'striped',
        headStyles: {
            fillColor: [0, 218, 170], // Rivulis Green/Cyan
            textColor: [255, 255, 255],
            fontStyle: 'bold'
        },
        alternateRowStyles: {
            fillColor: [245, 247, 250]
        },
        margin: { left: 15, right: 15 },
        styles: { fontSize: 9 }
    });

    doc.save(fileName);
};

export const exportToExcel = (
    data: any[],
    fileName: string = 'rapport.xlsx'
) => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rapport');
    XLSX.writeFile(wb, fileName);
};
