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
      orderBy: { date: 'asc' } // Ascending to group easily by month chronologically
    });

    const reportData = {};

    expenses.forEach(exp => {
      const monthYear = `${exp.date.getFullYear()}-${String(exp.date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!reportData[monthYear]) {
        reportData[monthYear] = {
          month: monthYear,
          totalSpent: 0,
          categories: {}
        };
      }

      reportData[monthYear].totalSpent += exp.amount;
      
      const catName = exp.category.name;
      reportData[monthYear].categories[catName] = (reportData[monthYear].categories[catName] || 0) + exp.amount;
    });

    // Format final array
    const formattedReports = Object.values(reportData).map(report => {
      let topCategory = { name: 'None', amount: 0 };
      
      Object.keys(report.categories).forEach(cat => {
        if (report.categories[cat] > topCategory.amount) {
          topCategory = { name: cat, amount: report.categories[cat] };
        }
      });

      return {
        month: report.month,
        totalSpent: report.totalSpent,
        topCategory: topCategory.name,
        topCategoryAmount: topCategory.amount
      };
    });

    res.json(formattedReports.sort((a, b) => b.month.localeCompare(a.month))); // Descending by month for UI
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error generating reports' });
  }
});

module.exports = router;
