import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, search, limit = 50 } = req.query;
    
    let query = `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = true
    `;
    const params = [];

    if (category) {
      query += ' AND c.slug = ?';
      params.push(category);
    }

    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY p.created_at DESC LIMIT ?';
    params.push(parseInt(limit));

    const [products] = await pool.query(query, params);

    // Get additional data for each product
    for (let product of products) {
      const [images] = await pool.query(
        'SELECT image_url FROM product_images WHERE product_id = ? ORDER BY display_order',
        [product.id]
      );
      
      const [colors] = await pool.query(
        'SELECT color_name, color_hex FROM product_colors WHERE product_id = ? ORDER BY display_order',
        [product.id]
      );
      
      const [sizes] = await pool.query(
        'SELECT size, stock FROM product_sizes WHERE product_id = ? ORDER BY display_order',
        [product.id]
      );

      product.images = images.map(img => img.image_url);
      product.colors = colors;
      product.sizes = sizes.map(s => s.size);
    }

    res.json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product by ID or product_id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Try to find by product_id first, then by id
    const [products] = await pool.query(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.product_id = ? OR p.id = ?
       LIMIT 1`,
      [id, id]
    );

    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = products[0];

    // Get images
    const [images] = await pool.query(
      'SELECT image_url FROM product_images WHERE product_id = ? ORDER BY display_order',
      [product.id]
    );

    // Get colors
    const [colors] = await pool.query(
      'SELECT color_name, color_hex FROM product_colors WHERE product_id = ? ORDER BY display_order',
      [product.id]
    );

    // Get sizes
    const [sizes] = await pool.query(
      'SELECT size, stock FROM product_sizes WHERE product_id = ? ORDER BY display_order',
      [product.id]
    );

    // Get features
    const [features] = await pool.query(
      'SELECT feature_text FROM product_features WHERE product_id = ? ORDER BY display_order',
      [product.id]
    );

    // Get reviews
    const [reviews] = await pool.query(
      'SELECT * FROM reviews WHERE product_id = ? AND is_approved = true ORDER BY created_at DESC',
      [product.id]
    );

    product.images = images.map(img => img.image_url);
    product.colors = colors;
    product.sizes = sizes.map(s => s.size);
    product.features = features.map(f => f.feature_text);
    product.reviews = reviews;
    product.averageRating = reviews.length > 0 
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

    res.json({
      success: true,
      product
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
