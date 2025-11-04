import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// @route   GET /api/categories
// @desc    Get all categories
// @access  Public
router.get('/', async (req, res) => {
  try {
    const [categories] = await pool.query(
      'SELECT * FROM categories ORDER BY name'
    );

    // Get product count for each category
    for (let category of categories) {
      const [count] = await pool.query(
        'SELECT COUNT(*) as total FROM products WHERE category_id = ? AND is_active = true',
        [category.id]
      );
      category.productCount = count[0].total;
    }

    res.json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/categories/:slug
// @desc    Get single category by slug
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const { slug } = req.params;

    const [categories] = await pool.query(
      'SELECT * FROM categories WHERE slug = ?',
      [slug]
    );

    if (categories.length === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const category = categories[0];

    // Get products in this category
    const [products] = await pool.query(
      'SELECT * FROM products WHERE category_id = ? AND is_active = true ORDER BY created_at DESC',
      [category.id]
    );

    category.products = products;

    res.json({
      success: true,
      category
    });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
