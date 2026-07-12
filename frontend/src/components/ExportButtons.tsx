import React from 'react';
import { FileText, Table } from 'lucide-react';
import { exportToPDF, exportToExcel } from '../services/exportService';

interface ExportButtonsProps {
    title: string;
    pdfHeaders: string[][];
    pdfData: any[][];
    excelData: any[];
    fileNamePrefix: string;
}

const ExportButtons: React.FC<ExportButtonsProps> = ({
    title,
    pdfHeaders,
    pdfData,
    excelData,
    fileNamePrefix
}) => {
    const handlePDF = () => {
        exportToPDF(title, pdfHeaders, pdfData, `${fileNamePrefix}_${new Date().getTime()}.pdf`);
    };

    const handleExcel = () => {
        exportToExcel(excelData, `${fileNamePrefix}_${new Date().getTime()}.xlsx`);
    };

    return (
        <div className="flex gap-3">
            <button
                onClick={handlePDF}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all text-sm font-medium"
            >
                <FileTypeIcon type="pdf" />
                Export PDF
            </button>
            <button
                onClick={handleExcel}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all text-sm font-medium"
            >
                <FileTypeIcon type="excel" />
                Export Excel
            </button>
        </div>
    );
};

const FileTypeIcon = ({ type }: { type: 'pdf' | 'excel' }) => {
    if (type === 'pdf') {
        return <FileText size={16} className="text-red-400" />;
    }
    return <Table size={16} className="text-emerald-400" />;
};

export default ExportButtons;
