import { useTranslation } from 'react-i18next';
import { ShieldAlert, TrendingDown, TrendingUp, Info } from 'lucide-react';

const icons = {
    ShieldAlert: ShieldAlert,
    TrendingDown: TrendingDown,
    TrendingUp: TrendingUp,
    Info: Info
};

export default function SmartSpendingAlerts({ alerts }) {
    const { t } = useTranslation();

    if (!alerts || alerts.length === 0) return null;

    return (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6 flex flex-col h-full">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-4 flex items-center gap-2">
                <Info size={20} className="text-blue-600 dark:text-blue-500" />
                {t('smartSpendingAlerts')}
            </h2>

            <div className="flex-1 space-y-3 overflow-y-auto max-h-[300px] pr-1 custom-scrollbar">
                {alerts.map((alert, index) => {
                    const IconComponent = icons[alert.icon] || Info;
                    const isWarning = alert.type === 'warning' || alert.type === 'danger';
                    const isSuccess = alert.type === 'success';

                    let bgClass = 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700';
                    let textClass = 'text-zinc-800 dark:text-zinc-200';
                    let iconClass = 'text-zinc-500';

                    if (isWarning) {
                        bgClass = alert.type === 'danger' ? 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30' : 'bg-orange-50 dark:bg-orange-500/10 border-orange-200 dark:border-orange-500/30';
                        textClass = alert.type === 'danger' ? 'text-red-800 dark:text-red-300' : 'text-orange-800 dark:text-orange-300';
                        iconClass = alert.type === 'danger' ? 'text-red-500' : 'text-orange-500';
                    } else if (isSuccess) {
                        bgClass = 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30';
                        textClass = 'text-emerald-800 dark:text-emerald-300';
                        iconClass = 'text-emerald-500';
                    }

                    return (
                        <div key={index} className={`flex gap-3 p-3 rounded-xl border ${bgClass}`}>
                            <div className={`mt-0.5 ${iconClass}`}>
                                <IconComponent size={18} />
                            </div>
                            <div>
                                <h4 className={`text-sm font-bold ${textClass}`}>
                                    {t(`alerts.${alert.title}`)}
                                </h4>
                                <p className="text-xs mt-1 text-zinc-600 dark:text-zinc-400">
                                    {t(`alerts.${alert.messageKey}`, { value: alert.value, category: alert.category ? t(`categories.${alert.category}`) : '' })}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
