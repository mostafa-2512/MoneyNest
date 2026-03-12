import { useState, useEffect, useContext, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { SocketContext } from '../context/SocketContext';
import { CurrencyContext } from '../context/CurrencyContext';
import { DollarSign, Wallet, TrendingUp, History, Download, CreditCard, BrainCircuit, ShieldAlert, CheckCircle2, Eye, Activity, Bell } from 'lucide-react';
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend, BarChart, Bar } from 'recharts';
import DailySpending from '../components/DailySpending';
import FinancialHealthScore from '../components/FinancialHealthScore';
import SmartSpendingAlerts from '../components/SmartSpendingAlerts';

const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#8b5cf6', '#ec4899', '#0ea5e9', '#14b8a6', '#f43f5e'];

export default function Dashboard() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [insights, setInsights] = useState(null);
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const socket = useContext(SocketContext);
  const { currency, formatAmount } = useContext(CurrencyContext);

  const fetchData = useCallback(async () => {
    try {
      const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };

      const [statsRes, insightsRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/expenses/analytics`, { headers }),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/insights`, { headers })
      ]);

      const statsData = await statsRes.json();
      const insightsData = await insightsRes.json();

      setStats(statsData);
      setInsights(insightsData);

      // Fetch budget for current month
      const now = new Date();
      const currentMonth = `${now.getFullYear()} -${String(now.getMonth() + 1).padStart(2, '0')} `;
      const budgetRes = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/budgets/${currentMonth}`, { headers });
      const budgetData = await budgetRes.json();
      setBudget(budgetData.amount || 0);

    } catch (err) {
      console.error(err);
    } finally {
      if (loading) setLoading(false);
    }
  }, [loading]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (socket) {
      socket.on('data_updated', fetchData);
      return () => socket.off('data_updated', fetchData);
    }
  }, [socket, fetchData]);


  if (loading) return <div>Loading dashboard...</div>;
  if (!stats) return <div>Failed to load stats</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('dashboardOverview')}</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">{t('dashboardOverviewDesc')}</p>
        </div>
      </div>


      {/* Daily Spending Comparison Widget */}
      {insights && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <FinancialHealthScore score={insights?.healthScore} />
            <SmartSpendingAlerts alerts={insights?.smartAlerts} />
          </div>

          <div className="mt-6">
            <DailySpending
              dailyTrends={insights?.dailyTrends}
              spendingToday={insights?.spendingToday}
              spendingYesterday={insights?.spendingYesterday}
            />
          </div>
        </>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-500">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('totalSpent')} ({t(`currencies.${currency}`, currency)})</p>
              <h3 className="text-2xl font-bold mt-1">{formatAmount(stats.totalSpent)}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-500/10 flex items-center justify-center text-orange-600 dark:text-orange-500">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('highestCategory')}</p>
              <h3 className="text-2xl text-orange-600 dark:text-orange-500 font-bold mt-1">
                {stats.highestCategory?.name ? t(`categories.${stats.highestCategory.name}`, stats.highestCategory.name) : t('na')}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">{formatAmount(stats.highestCategory?.amount)} {currency}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Budget & Predictions Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">{t('monthlyBudget')}</h3>
            <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('target')}: {budget > 0 ? `${formatAmount(budget)} ${currency}` : t('notSet')}</span>
          </div>
          {budget > 0 ? (
            <div>
              <div className="flex justify-between text-sm mb-2 font-medium">
                <span className={insights.currentMonthSpent > budget ? 'text-red-500' : 'text-blue-600 dark:text-blue-400'}>
                  {formatAmount(insights.currentMonthSpent)} {t('spent')}
                </span>
                <span className="text-zinc-500 dark:text-zinc-400">
                  {formatAmount(Math.max(0, budget - insights.currentMonthSpent))} {t('remaining')}
                </span>
              </div>
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-3 mb-2">
                <div
                  className={`h-3 rounded-full ${insights.currentMonthSpent > budget ? 'bg-red-500' : insights.currentMonthSpent > budget * 0.8 ? 'bg-amber-500' : 'bg-blue-600'}`}
                  style={{ width: `${Math.min(100, (insights.currentMonthSpent / budget) * 100)}%` }}
                ></div>
              </div>
              {insights.currentMonthSpent > budget * 0.8 && insights.currentMonthSpent <= budget && (
                <p className="text-xs text-amber-600 font-medium">{t('budgetWarning80')}</p>
              )}
              {insights.currentMonthSpent > budget && (
                <p className="text-xs text-red-600 font-medium">{t('budgetWarningExceeded')}</p>
              )}
            </div>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('budgetNotSet')}</p>
          )}
        </div>

        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 p-6 rounded-2xl shadow-sm border border-indigo-100 dark:border-indigo-800/50">
          <h3 className="text-lg font-bold text-indigo-900 dark:text-indigo-100 mb-2">{t('spendingPrediction')}</h3>
          <p className="text-sm text-indigo-700/80 dark:text-indigo-300">{t('predictionDesc')}</p>
          <div className="mt-4 flex items-end gap-2">
            <h2 className="text-4xl font-black tracking-tight text-indigo-600 dark:text-indigo-400">
              {formatAmount(insights?.predictedNextMonth)}
            </h2>
            <span className="text-indigo-600/70 dark:text-indigo-400/70 font-medium mb-1">{currency} {t('nextMonth')}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 h-[400px]">
          <h3 className="text-lg font-bold mb-6">{t('spendingByCategory')}</h3>
          <div className="h-full pb-8">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.categoryStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.categoryStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} name={t(`categories.${entry.name}`, entry.name)} />
                  ))}
                </Pie>
                <RechartsTooltip
                  formatter={(value) => `${formatAmount(value)} ${currency}`}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 h-[400px]">
          <h3 className="text-lg font-bold mb-6">{t('monthlySpending')}</h3>
          <div className="h-full pb-8">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3f3f46" opacity={0.2} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#71717a' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#71717a' }} tickFormatter={(value) => `${formatAmount(value)}`} />
                <RechartsTooltip
                  formatter={(value) => `${formatAmount(value)} ${currency}`}
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
