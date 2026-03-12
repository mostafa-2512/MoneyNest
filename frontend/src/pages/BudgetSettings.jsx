import { useState, useEffect, useContext, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { SocketContext } from '../context/SocketContext';
import { CurrencyContext } from '../context/CurrencyContext';
import { Target, Save } from 'lucide-react';

export default function BudgetSettings() {
  const { t } = useTranslation();
  const [mounts, setMonths] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const socket = useContext(SocketContext);
  const { currency, formatAmount } = useContext(CurrencyContext);

  useEffect(() => {
    // Generate next 6 months for dropdown
    const dates = [];
    const now = new Date();
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('default', { month: 'long', year: 'numeric' });
      dates.push({ val, label });
    }
    setMonths(dates);
    setSelectedMonth(dates[0].val);
  }, []);

  const fetchBudget = useCallback(async (month) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/budgets/${month}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      setAmount(data.amount ? data.amount.toString() : '');
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    if (selectedMonth) {
      fetchBudget(selectedMonth);
    }
  }, [selectedMonth, fetchBudget]);

  useEffect(() => {
    if (socket && selectedMonth) {
      const handleUpdate = () => fetchBudget(selectedMonth);
      socket.on('data_updated', handleUpdate);
      return () => socket.off('data_updated', handleUpdate);
    }
  }, [socket, selectedMonth, fetchBudget]);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/budgets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ month: selectedMonth, amount })
      });

      if (res.ok) {
        setMessage('Budget saved successfully!');
      } else {
        setMessage('Error saving budget.');
      }
    } catch (err) {
      console.error(err);
      setMessage('Error saving budget.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight mb-1">{t('budgetSettingsDesc', 'Budget Settings')}</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('budgetSettingsDesc')}</p>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 md:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Target size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold">{t('monthlyTarget')}</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('targetDesc')}</p>
          </div>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-xl text-sm font-medium ${message.includes('success') ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400 border border-green-200 dark:border-green-500/20' : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400 border border-red-200 dark:border-red-500/20'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">{t('selectMonth')}</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full sm:max-w-xs px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
            >
              {mounts.map(m => (
                <option key={m.val} value={m.val}>{m.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">{t('budgetLimit')} ({t(`currencies.${currency}`, currency)})</label>
            <div className="relative max-w-xs">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 dark:text-zinc-400 font-medium"></span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-8 pr-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold text-lg"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-sm font-medium transition-all active:scale-95 disabled:opacity-70"
            >
              <Save size={18} />
              {loading ? t('saving') : t('saveTargetLimit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
