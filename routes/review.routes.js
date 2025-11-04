import express from 'express';
import pool from '../config/database.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// @route   POST /api/reviews
// @desc    Create a review
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { product_id, customer_name, rating, comment } = req.body;
    const user_id = req.user ? req.user.id : null;

    if (!product_id || !customer_name || !rating) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    await pool.query(
      'INSERT INTO reviews (product_id, user_id, customer_name, rating, comment) VALUES (?, ?, ?, ?, ?)',
      [product_id, user_id, customer_name, rating, comment || null]
    );

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully. It will be visible after approval.'
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reviews/product/:productId
// @desc    Get reviews for a product
// @access  Public
router.get('/product/:productId', async (req, res) => {
  try {
    const { productId } = req.params;

    const [reviews] = await pool.query(
      'SELECT * FROM reviews WHERE product_id = ? AND is_approved = true ORDER BY created_at DESC',
      [productId]
    );

    res.json({
      success: true,
      reviews
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
