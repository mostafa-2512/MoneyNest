const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
const prisma = new PrismaClient();

// Get budget for a specific month
router.get('/:month', authMiddleware, async (req, res) => {
  const { month } = req.params; // Format 'YYYY-MM'
  try {
    const budget = await prisma.budget.findUnique({
      where: {
        userId_month: {
          userId: req.user.userId,
          month: month
        }
      }
    });
    res.json(budget || { amount: 0 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching budget' });
  }
});

// Set or update budget for a month
router.post('/', authMiddleware, async (req, res) => {
  const { month, amount } = req.body;
  if (!month || amount === undefined) {
    return res.status(400).json({ error: 'Month and amount are required' });
  }

  try {
    const budget = await prisma.budget.upsert({
      where: {
        userId_month: {
          userId: req.user.userId,
          month: month
        }
      },
      update: {
        amount: parseFloat(amount)
      },
      create: {
        userId: req.user.userId,
        month,
        amount: parseFloat(amount)
      }
    });

    // Real-time sync
    if (req.io) {
      req.io.to(`user_${req.user.userId}`).emit('data_updated');
    }

    res.json(budget);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error saving budget' });
  }
});

module.exports = router;
