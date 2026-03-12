import { useState, useEffect, useContext, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { CurrencyContext } from '../context/CurrencyContext';
import { Plus, Trash2, Edit2, Calendar, Tag, DollarSign, PieChart } from 'lucide-react';

export default function Expenses() {
  const { t } = useTranslation();
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const socket = useContext(SocketContext);
  const { currency, formatAmount } = useContext(CurrencyContext);

  // Form state
  const [formData, setFormData] = useState({ title: '', amount: '', date: new Date().toISOString().split('T')[0], categoryId: '', note: '' });
  const [receiptFile, setReceiptFile] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const headers = { 'Authorization': `Bearer ${localStorage.getItem('token')}` };
      const [expRes, catRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/expenses`, { headers }),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/categories`, { headers })
      ]);
      setExpenses(await expRes.json());
      setCategories(await catRes.json());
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


  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('amount', formData.amount);
      data.append('date', formData.date);
      data.append('categoryId', formData.categoryId);
      if (formData.note) data.append('note', formData.note);
      if (receiptFile) data.append('receipt', receiptFile);

      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/expenses`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: data
      });
      if (res.ok) {
        setShowForm(false);
        setFormData({ title: '', amount: '', date: new Date().toISOString().split('T')[0], categoryId: '', note: '' });
        setReceiptFile(null);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteExpense = async (id) => {
    if (!confirm('Are you sure you want to delete this expense?')) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/expenses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('expenses')}</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">{t('manageExpensesDesc')}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
        >
          {showForm ? t('cancel') : <><Plus size={18} /> {t('addExpense')}</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">{t('title')}</label>
              <input required type="text" className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 outline-none focus:ring-2 focus:ring-blue-500" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="Groceries" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">{t('amount')}</label>
              <input required type="number" step="0.01" className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 outline-none focus:ring-2 focus:ring-blue-500" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} placeholder="0.00" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">{t('date')}</label>
              <input required type="date" className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 outline-none focus:ring-2 focus:ring-blue-500" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">{t('category')}</label>
              <select required className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 outline-none focus:ring-2 focus:ring-blue-500" value={formData.categoryId} onChange={e => setFormData({ ...formData, categoryId: e.target.value })}>
                <option value="">{t('selectCategory')}</option>
                {categories.map(c => <option key={c.id} value={c.id}>{t(`categories.${c.name}`, c.name)}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">{t('receiptOptional')}</label>
              <input type="file" accept="image/*" className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900 dark:file:text-blue-200" onChange={e => setReceiptFile(e.target.files[0])} />
            </div>
          </div>
          <button type="submit" className="w-full sm:w-auto bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-6 py-2 rounded-xl text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors">{t('saveExpense')}</button>
        </form>
      )}

      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-zinc-500 uppercase bg-zinc-50 dark:bg-zinc-950 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="px-6 py-4 font-medium">{t('date')}</th>
                <th className="px-6 py-4 font-medium">{t('expense')}</th>
                <th className="px-6 py-4 font-medium">{t('category')}</th>
                <th className="px-6 py-4 font-medium">{t('amount')} ({t(`currencies.${currency}`, currency)})</th>
                <th className="px-6 py-4 font-medium text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-zinc-500">{t('noExpenses')}</td>
                </tr>
              ) : expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400">
                    {new Date(exp.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100">
                    {exp.title}
                    {exp.receiptImageUrl && (
                      <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${exp.receiptImageUrl}`} target="_blank" rel="noreferrer" className="ml-3 text-xs text-blue-500 hover:text-blue-700 underline">
                        {t('viewReceipt')}
                      </a>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300">
                      {exp.category?.name ? t(`categories.${exp.category.name}`, exp.category.name) : t('other')}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-zinc-900 dark:text-zinc-100">
                    {formatAmount(exp.amount)} {currency}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => deleteExpense(exp.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-500/10 p-2 rounded-lg transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
