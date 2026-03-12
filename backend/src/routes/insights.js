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

    // Also fetch user's active budget for calculations
    const now = new Date();
    const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const budgetRecord = await prisma.budget.findFirst({
      where: { userId: req.user.userId, month: currentMonthPrefix }
    });
    const budget = budgetRecord ? budgetRecord.amount : 0;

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

    // --- NEW: Daily Spending Comparison ---
    // Get last 30 days boundaries
    const todayEnd = new Date(now);
    todayEnd.setHours(23, 59, 59, 999);

    // Create an array of the last 30 days initialized to 0
    const last30Days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      last30Days.push({ date: dateStr, amount: 0 });
    }

    // Map by date string
    const dailyMap = {};
    last30Days.forEach(day => {
      dailyMap[day.date] = 0;
    });

    // Populate daily totals for the last 30 days
    expenses.forEach(exp => {
      const d = exp.date;
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (dailyMap[dateStr] !== undefined) {
        dailyMap[dateStr] += exp.amount;
      }
    });

    // Re-assign back to array
    const dailyTrends = last30Days.map(day => ({
      date: day.date,
      amount: dailyMap[day.date]
    }));

    // Calculate Today vs Yesterday
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const yesterdayDate = new Date(now);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayStr = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;

    const spendingToday = dailyMap[todayStr] || 0;
    const spendingYesterday = dailyMap[yesterdayStr] || 0;

    // --- NEW: Smart Spending Alerts ---
    // Analyze this week vs last week
    const oneWeekAgo = new Date(now);
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const twoWeeksAgo = new Date(now);
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const thisWeekSpent = expenses
      .filter(e => e.date >= oneWeekAgo && e.date <= now)
      .reduce((sum, e) => sum + e.amount, 0);

    const lastWeekSpent = expenses
      .filter(e => e.date >= twoWeeksAgo && e.date < oneWeekAgo)
      .reduce((sum, e) => sum + e.amount, 0);

    const smartAlerts = [];

    // 1. Weekly comparison alert
    if (lastWeekSpent > 0) {
      const weeklyChange = ((thisWeekSpent - lastWeekSpent) / lastWeekSpent) * 100;
      if (weeklyChange > 20) {
        smartAlerts.push({
          type: 'warning',
          title: 'highSpending',
          icon: 'TrendingUp',
          messageKey: 'spentMoreThisWeek',
          value: Math.round(weeklyChange)
        });
      } else if (weeklyChange < -10) {
        smartAlerts.push({
          type: 'success',
          title: 'greatJob',
          icon: 'TrendingDown',
          messageKey: 'spentLessThisWeek',
          value: Math.abs(Math.round(weeklyChange))
        });
      }
    }

    // 2. Budget proximity
    if (budget > 0) {
      const budgetPercentage = (currentMonthSpent / budget) * 100;
      if (budgetPercentage >= 90 && budgetPercentage < 100) {
        smartAlerts.push({
          type: 'warning',
          title: 'budgetWarning',
          icon: 'ShieldAlert',
          messageKey: 'reached90Percent',
          value: Math.round(budgetPercentage)
        });
      } else if (budgetPercentage >= 100) {
        smartAlerts.push({
          type: 'danger',
          title: 'budgetExceeded',
          icon: 'ShieldAlert',
          messageKey: 'exceededBudget',
          value: Math.round(budgetPercentage)
        });
      }
    }

    // 3. Category spike calculation
    const thisWeekByCategory = expenses
      .filter(e => e.date >= oneWeekAgo && e.date <= now)
      .reduce((acc, e) => {
        acc[e.category.name] = (acc[e.category.name] || 0) + e.amount;
        return acc;
      }, {});

    const lastWeekByCategory = expenses
      .filter(e => e.date >= twoWeeksAgo && e.date < oneWeekAgo)
      .reduce((acc, e) => {
        acc[e.category.name] = (acc[e.category.name] || 0) + e.amount;
        return acc;
      }, {});

    for (const cat in thisWeekByCategory) {
      const lastWeekCat = lastWeekByCategory[cat] || 0;
      if (lastWeekCat > 0) {
        const spike = ((thisWeekByCategory[cat] - lastWeekCat) / lastWeekCat) * 100;
        if (spike > 40 && thisWeekByCategory[cat] > 50) { // arbitrary threshold of $50 base
          smartAlerts.push({
            type: 'warning',
            title: 'unusualSpike',
            icon: 'TrendingUp',
            messageKey: 'spikeInCategory',
            value: Math.round(spike),
            category: cat
          });
          break; // Only show one top spike
        }
      }
    }

    // --- NEW: Financial Health Score ---
    // Max Score: 100
    let healthScore = 50; // Base score out of 100

    // Component 1: Budget Adherence (max 30 pts)
    if (budget > 0) {
      const elapsedMonthPercentage = (now.getDate() / new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate());
      const budgetUsedPercentage = currentMonthSpent / budget;

      // If used percentage is less than elapsed time percentage = good
      const variance = elapsedMonthPercentage - budgetUsedPercentage;

      if (budgetUsedPercentage > 1) {
        healthScore -= 20; // major penalty for blowing budget
      } else if (variance > 0.1) {
        healthScore += 30; // excellent pacing
      } else if (variance > 0) {
        healthScore += 15; // good pacing
      } else if (variance > -0.1) {
        healthScore -= 5; // slightly behind pacing
      } else {
        healthScore -= 15; // well behind pacing
      }
    } else {
      healthScore -= 10; // Penalty for not setting a budget
    }

    // Component 2: Day over Day consistency (max 10 points)
    let underAvgCount = dailyTrends.filter(d => d.amount <= averageDaily).length;
    let ratioUnderAvg = underAvgCount / dailyTrends.length; // 0 to 1
    if (ratioUnderAvg > 0.6) healthScore += 10;
    else if (ratioUnderAvg > 0.4) healthScore += 5;

    // Component 3: Week over week trajectory (max 10 points)
    if (lastWeekSpent > 0 && thisWeekSpent < lastWeekSpent) {
      healthScore += 10;
    } else if (lastWeekSpent > 0 && thisWeekSpent > lastWeekSpent * 1.2) {
      healthScore -= 10;
    }

    // Component 4: Overall Savings marker vs Total volume
    if (budget > 0 && currentMonthSpent < budget) {
      let savingsRatio = (budget - currentMonthSpent) / budget;
      if (savingsRatio > 0.2) healthScore += Math.min(20, savingsRatio * 100);
    }

    // Clamp score
    healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));


    res.json({
      highestCategory,
      currentMonthSpent,
      prevMonthSpent,
      percentChange,
      averageDaily,
      predictedNextMonth,
      dailyTrends,
      spendingToday,
      spendingYesterday,
      smartAlerts,
      healthScore
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching insights' });
  }
});

module.exports = router;
