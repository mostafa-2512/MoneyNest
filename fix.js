const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'frontend/src/pages/Dashboard.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Remove ```javascript that was accidentally inserted.
content = content.replace('```javascript\n', '');

// 2. Fix the template literals that got spaces inside ${ ... } and outside.
content = content.replace(/`Bearer \${ localStorage\.getItem\('token'\) } `/g, "`Bearer ${localStorage.getItem('token')}`");
content = content.replace(/fetch\(`\${ import\.meta\.env\.VITE_API_URL \|\| 'http:\/\/localhost:5000' } \/api\/expenses \/ analytics`, \{ headers \}\)/g, "fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/expenses/analytics`, { headers })");
content = content.replace(/fetch\(`\${ import\.meta\.env\.VITE_API_URL \|\| 'http:\/\/localhost:5000' } \/api\/insights`, \{ headers \}\)/g, "fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/insights`, { headers })");
content = content.replace(/`${ now\.getFullYear\(\) } -\${ String\(now\.getMonth\(\) \+ 1\)\.padStart\(2, '0'\) } `/g, "`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`");
content = content.replace(/fetch\(`\${ import\.meta\.env\.VITE_API_URL \|\| 'http:\/\/localhost:5000' } \/api\/budgets \/ \${ currentMonth } `, \{ headers \}\)/g, "fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/budgets/${currentMonth}`, { headers })");

// 3. Fix the budget block section.
// It seems we lost the opening part of the Budget section around line 98.
const budgetHeader = `      {/* Budget & Predictions Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">{t('monthlyBudget')}</h3>
            <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('target')}: {budget > 0 ? \`$\${budget.toFixed(2)}\` : t('notSet')}</span>
          </div>
          {budget > 0 ? (
            <div>`;

// Currently at that spot we have:
//       </div>
// 
//               <div className="flex justify-between text-sm mb-2 font-medium">

content = content.replace(/      <\/div>\r?\n\r?\n              <div className="flex justify-between text-sm mb-2 font-medium">/g, `      </div>\n\n${budgetHeader}\n              <div className="flex justify-between text-sm mb-2 font-medium">`);


// 4. Fix className and style template literal spacing
content = content.replace(/className={`h - 3 rounded - full \${ insights\.currentMonthSpent > budget \? 'bg-red-500' : insights\.currentMonthSpent > budget \* 0\.8 \? 'bg-amber-500' : 'bg-blue-600' } `}/g, "className={`h-3 rounded-full ${insights.currentMonthSpent > budget ? 'bg-red-500' : insights.currentMonthSpent > budget * 0.8 ? 'bg-amber-500' : 'bg-blue-600'}`}");
content = content.replace(/style=\{\{ width: `\${ Math\.min\(100, \(insights\.currentMonthSpent \/ budget\) \* 100\) }% ` \}\}/g, "style={{ width: `${Math.min(100, (insights.currentMonthSpent / budget) * 100)}%` }}");

// 5. Fix Recharts keys and formatters
content = content.replace(/key={`cell - \${ index } `}/g, "key={`cell-${index}`}");
content = content.replace(/formatter=\{\(value\) => `\$\${ Number\(value\)\.toFixed\(2\) } `\}/g, "formatter={(value) => `$${Number(value).toFixed(2)}`}");
content = content.replace(/tickFormatter=\{\(value\) => `\$\${ value } `\}/g, "tickFormatter={(value) => `$${value}`}");

// 6. Plumb DailySpending Component correctly!
const targetLayoutSpot = `      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">`;

const dailySpendingBlock = `
      {/* Daily Spending Comparison Widget */}
      {insights && insights.dailyTrends && (
        <DailySpending 
          dailyTrends={insights.dailyTrends} 
          spendingToday={insights.spendingToday} 
          spendingYesterday={insights.spendingYesterday} 
        />
      )}
`;

content = content.replace(targetLayoutSpot, `${dailySpendingBlock}\n${targetLayoutSpot}`);


fs.writeFileSync(filePath, content, 'utf8');
console.log("Fixed Dashboard.jsx!");
