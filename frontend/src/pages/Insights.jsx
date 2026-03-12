import { useState, useEffect, useContext, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { SocketContext } from '../context/SocketContext';
import { CurrencyContext } from '../context/CurrencyContext';
import { DollarSign, TrendingUp, TrendingDown, Target, BrainCircuit } from 'lucide-react';

export default function Insights() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const socket = useContext(SocketContext);
  const { currency, formatAmount } = useContext(CurrencyContext);

  const fetchInsights = useCallback(async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/insights`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
    } finally {
      if (loading) setLoading(false);
    }
  }, [loading]);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  useEffect(() => {
    if (socket) {
      socket.on('data_updated', fetchInsights);
      return () => socket.off('data_updated', fetchInsights);
    }
  }, [socket, fetchInsights]);

  if (loading) return <div>Loading...</div>;
  if (!data) return <div>Failed to load insights.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight mb-1">{t('smartInsights')}</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('insightsDesc')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 bg-gradient-to-bl from-blue-500 to-transparent w-full h-full pointer-events-none"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-500">
              <TrendingUp size={24} />
            </div>
            <div className="text-right">
              <span className={`inline-flex items-center gap-1 text-sm font-bold px-2 py-1 rounded-full ${data.percentChange > 0 ? 'bg-red-50 text-red-600 dark:bg-red-500/20' : 'bg-green-50 text-green-600 dark:bg-green-500/20'}`}>
                {data.percentChange > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {Math.abs(data.percentChange).toFixed(1)}%
              </span>
            </div>
          </div>
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('monthVsLast')}</p>
          <h3 className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">
            {formatAmount(data.currentMonthSpent)} {currency}
          </h3>
          <p className="text-xs text-zinc-500 mt-2 border-t border-zinc-100 dark:border-zinc-800 pt-3">
            {t('lastMonthSpent')} {formatAmount(data.prevMonthSpent)} {currency}.
            {data.percentChange > 0 ? ` ${t('cutBack')}` : ` ${t('greatJob')}`}
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800">
          <div className="w-12 h-12 bg-amber-50 dark:bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-500 mb-4">
            <Target size={24} />
          </div>
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('avgDailyBurn')}</p>
          <h3 className="text-2xl font-bold mt-1 text-zinc-900 dark:text-white">
            {formatAmount(data.averageDaily)} {currency} <span className="text-sm font-normal text-zinc-400">{t('perDay')}</span>
          </h3>
          <p className="text-xs text-zinc-500 mt-2 border-t border-zinc-100 dark:border-zinc-800 pt-3">
            {t('historyBased')}
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800 relative shadow-indigo-500/10 shadow-xl border-indigo-100 dark:border-indigo-900/50">
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4 animate-pulse">
            <BrainCircuit size={24} />
          </div>
          <p className="text-sm font-medium text-indigo-900 dark:text-indigo-200">{t('predictedNextMonthTitle')}</p>
          <h3 className="text-2xl font-bold mt-1 text-indigo-700 dark:text-indigo-400">
            {formatAmount(data.predictedNextMonth)} {currency}
          </h3>
          <p className="text-xs text-zinc-500 mt-2 border-t border-indigo-100 dark:border-indigo-900/50 pt-3">
            {t('calcBased')}
          </p>
        </div>
      </div>
    </div>
  );
}
