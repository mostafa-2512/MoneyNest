const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const expenses = await prisma.expense.findMany({
      where: { userId: req.user.userId },
      include: { category: true },
      orderBy: { date: 'desc' }
    });

    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Group by category
    const byCategory = expenses.reduce((acc, exp) => {
      const catName = exp.category.name;
      acc[catName] = (acc[catName] || 0) + exp.amount;
      return acc;
    }, {});

    let highestCategory = { name: 'None', amount: 0 };
    Object.keys(byCategory).forEach(cat => {
      if (byCategory[cat] > highestCategory.amount) {
        highestCategory = { name: cat, amount: byCategory[cat] };
      }
    });

    // Current vs Previous Month
    const now = new Date();
    const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthPrefix = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const currentMonthSpent = expenses
      .filter(e => e.date.toISOString().startsWith(currentMonthPrefix))
      .reduce((sum, e) => sum + e.amount, 0);

    const prevMonthSpent = expenses
      .filter(e => e.date.toISOString().startsWith(prevMonthPrefix))
      .reduce((sum, e) => sum + e.amount, 0);

    let percentChange = 0;
    if (prevMonthSpent > 0) {
      percentChange = ((currentMonthSpent - prevMonthSpent) / prevMonthSpent) * 100;
    }

    // Average daily spending (using days since first expense or 30 days)
    let averageDaily = 0;
    if (expenses.length > 0) {
      const firstExpenseDate = new Date(expenses[expenses.length - 1].date);
      const daysDiff = Math.max(1, Math.ceil((now - firstExpenseDate) / (1000 * 60 * 60 * 24)));
      averageDaily = totalSpent / daysDiff;
    }

    // Prediction: Average of all months
    const monthlyTotals = expenses.reduce((acc, exp) => {
      const monthYear = `${exp.date.getFullYear()}-${String(exp.date.getMonth() + 1).padStart(2, '0')}`;
      acc[monthYear] = (acc[monthYear] || 0) + exp.amount;
      return acc;
    }, {});
    
    const monthsCount = Object.keys(monthlyTotals).length;
    const predictedNextMonth = monthsCount > 0 ? totalSpent / monthsCount : 0;

    res.json({
      highestCategory,
      currentMonthSpent,
      prevMonthSpent,
      percentChange,
      averageDaily,
      predictedNextMonth
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching insights' });
  }
});

module.exports = router;
