const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
const prisma = new PrismaClient();

// Get all categories for user + defaults
router.get('/', authMiddleware, async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: {
        OR: [
          { userId: req.user.userId },
          { userId: null }, // System defaults
        ]
      }
    });
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching categories' });
  }
});

// Create a custom category
router.post('/', authMiddleware, async (req, res) => {
  const { name } = req.body;
  
  if (!name) return res.status(400).json({ error: 'Category name is required' });
  
  try {
    const category = await prisma.category.create({
      data: {
        name,
        userId: req.user.userId,
      }
    });
    res.status(201).json(category);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error creating category' });
  }
});

module.exports = router;
