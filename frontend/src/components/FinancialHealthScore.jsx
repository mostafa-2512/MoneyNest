import { useTranslation } from 'react-i18next';
import { Activity } from 'lucide-react';

export default function FinancialHealthScore({ score }) {
    const { t } = useTranslation();

    if (score === undefined || score === null) return null;

    const validScore = Math.max(0, Math.min(100, Math.round(score)));

    // Calculate SVG stroke properties
    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (validScore / 100) * circumference;

    let colorClass = "text-red-500";
    let bgGradient = "from-red-500/20";
    let statusKey = "needsImprovement";

    if (validScore >= 70) {
        colorClass = "text-emerald-500";
        bgGradient = "from-emerald-500/20";
        statusKey = "excellent";
    } else if (validScore >= 40) {
        colorClass = "text-orange-500";
        bgGradient = "from-orange-500/20";
        statusKey = "moderate";
    }

    return (
        <div className={`bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 relative overflow-hidden flex flex-col items-center justify-center h-full`}>
            <div className={`absolute top-0 right-0 p-8 opacity-20 bg-gradient-to-bl ${bgGradient} to-transparent w-full h-full pointer-events-none`}></div>

            <div className="flex w-full justify-between items-start absolute top-6 px-6">
                <h2 className="text-sm font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                    <Activity size={16} /> {t('financialHealthScore')}
                </h2>
            </div>

            <div className="relative flex items-center justify-center mt-6">
                <svg className="transform -rotate-90 w-40 h-40">
                    <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        className="text-zinc-100 dark:text-zinc-800"
                    />
                    <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="transparent"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        className={`${colorClass} transition-all duration-1000 ease-out`}
                    />
                </svg>
                <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-4xl font-black text-zinc-900 dark:text-white tracking-tighter">{validScore}</span>
                    <span className="text-xs font-semibold text-zinc-400">/ 100</span>
                </div>
            </div>

            <div className="mt-4 text-center z-10 w-full">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${colorClass.replace('text-', 'bg-').replace('500', '50')} ${colorClass.replace('text-', 'dark:bg-').replace('500', '500/20')} mb-2`}>
                    {t(`healthStatus.${statusKey}`)}
                </span>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-[200px] mx-auto leading-tight">
                    {t(`healthMessage.${statusKey}`)}
                </p>
            </div>
        </div>
    );
}
