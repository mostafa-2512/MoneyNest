import { useState, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { CurrencyContext } from '../context/CurrencyContext';
import { Calendar, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function DailySpending({ dailyTrends, spendingToday, spendingYesterday }) {
    const { t } = useTranslation();
    const { currency, formatAmount } = useContext(CurrencyContext);
    const [filter, setFilter] = useState('7'); // '7' or '30'

    if (!dailyTrends || dailyTrends.length === 0) return null;

    // Process data for the chart based on the filter
    const daysToInclude = parseInt(filter, 10);
    const chartData = dailyTrends.slice(-daysToInclude).map((day) => {
        // Format date for display (e.g., "12 Mar")
        const dateObj = new Date(day.date);
        const formattedDate = dateObj.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
        return {
            name: formattedDate,
            amount: day.amount,
        };
    });

    // Calculate difference
    const difference = spendingToday - spendingYesterday;
    const isUp = difference > 0;
    const isDown = difference < 0;
    const absDifference = Math.abs(difference).toFixed(2);

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6">
            <div className="flex justify-between items-start mb-6">
                <div className="flex flex-col">
                    <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                        <Calendar size={20} className="text-blue-600 dark:text-blue-500" />
                        {t('dailySpending')}
                    </h2>
                </div>
                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="bg-zinc-50 dark:bg-zinc-800 border-none outline-none text-sm font-medium text-zinc-700 dark:text-zinc-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer"
                >
                    <option value="7">{t('last7Days')}</option>
                    <option value="30">{t('last30Days')}</option>
                </select>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-100 dark:border-zinc-800">
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                        {t('today')}
                    </p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-2xl font-black text-zinc-900 dark:text-white">
                            {formatAmount(spendingToday)} {currency}
                        </h3>
                    </div>

                    <div className="mt-2 flex items-center gap-1.5 text-xs font-medium">
                        {isUp ? (
                            <span className="flex items-center text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 px-1.5 py-0.5 rounded text-[10px]">
                                <ArrowUpRight size={12} className="mr-0.5" /> +{formatAmount(absDifference)}
                            </span>
                        ) : isDown ? (
                            <span className="flex items-center text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded text-[10px]">
                                <ArrowDownRight size={12} className="mr-0.5" /> -{formatAmount(absDifference)}
                            </span>
                        ) : (
                            <span className="flex items-center text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-[10px]">
                                <Minus size={12} className="mr-0.5" /> 0.00
                            </span>
                        )}
                        <span className="text-zinc-500 dark:text-zinc-400">
                            {isUp ? t('spentMore') : isDown ? t('spentLess') : t('noSpending')}
                        </span>
                    </div>
                </div>

                <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-100 dark:border-zinc-800">
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                        {t('yesterday')}
                    </p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-2xl font-black text-zinc-900 dark:text-white">
                            {formatAmount(spendingYesterday)} {currency}
                        </h3>
                    </div>
                </div>
            </div>

            <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#52525b" opacity={0.2} />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: '#71717a' }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: '#71717a' }}
                            tickFormatter={(value) => `${formatAmount(value)}`}
                        />
                        <Tooltip
                            cursor={{ fill: '#3f3f46', opacity: 0.1 }}
                            contentStyle={{
                                backgroundColor: '#18181b',
                                border: 'none',
                                borderRadius: '8px',
                                color: '#fff',
                                fontSize: '12px',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                            }}
                            itemStyle={{ color: '#fff' }}
                            formatter={(value) => [`${formatAmount(value)} ${currency}`, t('dailySpending')]}
                        />
                        <Bar
                            dataKey="amount"
                            fill="#2563eb"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={40}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
