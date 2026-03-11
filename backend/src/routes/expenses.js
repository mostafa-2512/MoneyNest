const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
const prisma = new PrismaClient();

// Get all expenses for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const expenses = await prisma.expense.findMany({
      where: { userId: req.user.userId },
      include: { category: true },
      orderBy: { date: 'desc' }
    });
    res.json(expenses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching expenses' });
  }
});

const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'moneynest_receipts',
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp']
  }
});

const upload = multer({ storage: storage });

// Add an expense (with optional receipt)
router.post('/', authMiddleware, upload.single('receipt'), async (req, res) => {
  const { title, amount, date, categoryId, note } = req.body;
  const receiptImageUrl = req.file ? req.file.path : null;
  
  try {
    const expense = await prisma.expense.create({
      data: {
        title,
        amount: parseFloat(amount),
        date: new Date(date),
        categoryId: parseInt(categoryId),
        note,
        receiptImageUrl,
        userId: req.user.userId
      },
      include: { category: true }
    });
    
    // Real-time sync
    if (req.io) {
      req.io.to(`user_${req.user.userId}`).emit('data_updated');
    }

    res.status(201).json(expense);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error creating expense' });
  }
});

// Update an expense
router.put('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { title, amount, date, categoryId, note } = req.body;
  
  try {
    // Verify ownership
    const existing = await prisma.expense.findUnique({ where: { id: parseInt(id) } });
    if (!existing || existing.userId !== req.user.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const expense = await prisma.expense.update({
      where: { id: parseInt(id) },
      data: {
        title,
        amount: parseFloat(amount),
        date: new Date(date),
        categoryId: parseInt(categoryId),
        note
      },
      include: { category: true }
    });

    // Real-time sync
    if (req.io) {
      req.io.to(`user_${req.user.userId}`).emit('data_updated');
    }

    res.json(expense);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error updating expense' });
  }
});

// Delete an expense
router.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  
  try {
    // Verify ownership
    const existing = await prisma.expense.findUnique({ where: { id: parseInt(id) } });
    if (!existing || existing.userId !== req.user.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.expense.delete({
      where: { id: parseInt(id) }
    });

    // Real-time sync
    if (req.io) {
      req.io.to(`user_${req.user.userId}`).emit('data_updated');
    }

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error deleting expense' });
  }
});

// Get Analytics Summary (for dashboard)
router.get('/analytics', authMiddleware, async (req, res) => {
  try {
    const expenses = await prisma.expense.findMany({
      where: { userId: req.user.userId },
      include: { category: true }
    });

    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Group by category for pie chart
    const byCategory = expenses.reduce((acc, exp) => {
      const catName = exp.category.name;
      acc[catName] = (acc[catName] || 0) + exp.amount;
      return acc;
    }, {});
    
    // Format for charts
    const categoryChartData = Object.keys(byCategory).map(cat => ({
      name: cat,
      value: byCategory[cat]
    }));

    // Find highest category
    let highestCategory = { name: 'None', amount: 0 };
    Object.keys(byCategory).forEach(cat => {
      if (byCategory[cat] > highestCategory.amount) {
        highestCategory = { name: cat, amount: byCategory[cat] };
      }
    });

    // Group by month for bar chart
    const byMonth = expenses.reduce((acc, exp) => {
      const monthYear = `${exp.date.getFullYear()}-${String(exp.date.getMonth() + 1).padStart(2, '0')}`;
      acc[monthYear] = (acc[monthYear] || 0) + exp.amount;
      return acc;
    }, {});

    const monthlyChartData = Object.keys(byMonth).sort().map(month => ({
      name: month,
      amount: byMonth[month]
    }));

    res.json({
      totalSpent,
      categoryStats: categoryChartData,
      monthlyStats: monthlyChartData,
      highestCategory
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching analytics' });
  }
});

module.exports = router;
