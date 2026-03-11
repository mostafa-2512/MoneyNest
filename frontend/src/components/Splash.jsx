import { useEffect } from 'react';
import { Activity } from 'lucide-react';

export default function Splash({ onFinish }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish();
    }, 2500);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-900">
      <div className="animate-bounce mb-8">
        <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/50">
          <Activity size={48} className="text-blue-600" />
        </div>
      </div>
      <h1 className="text-5xl font-extrabold text-white tracking-tight animate-pulse">MoneyNest</h1>
      <p className="text-blue-200 mt-4 text-lg font-medium tracking-wide">Take control of your finances</p>
    </div>
  );
}
