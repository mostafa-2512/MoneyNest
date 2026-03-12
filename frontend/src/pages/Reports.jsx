import { useState, useEffect, useRef, useContext, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { SocketContext } from '../context/SocketContext';
import { Download, FileDown, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function Reports() {
  const { t } = useTranslation();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const reportRef = useRef();
  const socket = useContext(SocketContext);

  const fetchReports = useCallback(async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reports`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      setReports(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      if (loading) setLoading(false);
    }
  }, [loading]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  useEffect(() => {
    if (socket) {
      socket.on('data_updated', fetchReports);
      return () => socket.off('data_updated', fetchReports);
    }
  }, [socket, fetchReports]);

  const downloadPDF = async () => {
    const element = reportRef.current;
    if (!element) return;

    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save('Monthly_Finance_Report.pdf');
  };

  const downloadCSV = () => {
    const headers = ['Month', 'Total Spent', 'Top Category', 'Top Category Amount'];
    const csvContent = [
      headers.join(','),
      ...reports.map(r => `${r.month},${r.totalSpent},${t(`categories.${r.topCategory}`, r.topCategory)},${r.topCategoryAmount}`)
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Monthly_Finance_Report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight mb-1">{t('monthlyReports')}</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('reportsDesc')}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={downloadCSV} className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 px-4 py-2 rounded-xl text-sm font-medium hover:bg-zinc-200 dark:hover:bg-zinc-700 transition">
            <FileDown size={18} /> CSV
          </button>
          <button onClick={downloadPDF} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-md shadow-blue-500/20 transition">
            <Download size={18} /> {t('exportPdf')}
          </button>
        </div>
      </div>

      <div ref={reportRef} className="bg-white dark:bg-zinc-900 rounded-2xl p-6 md:p-8 shadow-sm border border-zinc-200 dark:border-zinc-800">
        <div className="mb-8 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white">
              <FileText size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-zinc-900 dark:text-white uppercase">{t('financeReport')}</h2>
              <p className="text-sm text-zinc-500">{t('autoSummary')}</p>
            </div>
          </div>
          <div className="text-right text-sm text-zinc-500">
            <p>{t('generated')}: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-zinc-500 uppercase bg-zinc-50 dark:bg-zinc-950 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="px-6 py-4 font-bold tracking-wider">{t('month')}</th>
                <th className="px-6 py-4 font-bold tracking-wider">{t('totalOutput')}</th>
                <th className="px-6 py-4 font-bold tracking-wider">{t('primaryCategory')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {reports.map((report) => (
                <tr key={report.month} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-zinc-900 dark:text-zinc-100">
                    {report.month}
                  </td>
                  <td className="px-6 py-4 font-bold text-blue-600 dark:text-blue-400">
                    ${report.totalSpent.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-zinc-900 dark:text-zinc-100">
                    <span className="font-medium">{report.topCategory ? t(`categories.${report.topCategory}`, report.topCategory) : t('na')}</span>
                    <span className="text-zinc-500 ml-2">(${report.topCategoryAmount.toFixed(2)})</span>
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr><td colSpan="3" className="px-6 py-8 text-center text-zinc-500">{t('noReports')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
