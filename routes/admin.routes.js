import express from 'express';
import pool from '../config/database.js';
import { protect, admin } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes are protected and require admin role
router.use(protect);
router.use(admin);

// ============ DASHBOARD STATS ============

// @route   GET /api/admin/stats
// @desc    Get dashboard statistics
// @access  Private/Admin
router.get('/stats', async (req, res) => {
  try {
    // Total products
    const [productCount] = await pool.query('SELECT COUNT(*) as total FROM products');
    
    // Total orders
    const [orderCount] = await pool.query('SELECT COUNT(*) as total FROM orders');
    
    // Total revenue
    const [revenue] = await pool.query('SELECT SUM(total_amount) as total FROM orders WHERE payment_status = "paid"');
    
    // Total users
    const [userCount] = await pool.query('SELECT COUNT(*) as total FROM users WHERE role = "user"');
    
    // Pending orders
    const [pendingOrders] = await pool.query('SELECT COUNT(*) as total FROM orders WHERE status = "pending"');
    
    // Low stock products
    const [lowStock] = await pool.query('SELECT COUNT(*) as total FROM products WHERE stock < 10');
    
    // Recent orders
    const [recentOrders] = await pool.query(
      'SELECT * FROM orders ORDER BY created_at DESC LIMIT 5'
    );

    // Sales by category
    const [salesByCategory] = await pool.query(`
      SELECT c.name, COUNT(oi.id) as items_sold, SUM(oi.price * oi.quantity) as revenue
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      GROUP BY c.id, c.name
    `);

    res.json({
      success: true,
      stats: {
        totalProducts: productCount[0].total,
        totalOrders: orderCount[0].total,
        totalRevenue: revenue[0].total || 0,
        totalUsers: userCount[0].total,
        pendingOrders: pendingOrders[0].total,
        lowStockProducts: lowStock[0].total,
        recentOrders,
        salesByCategory
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ PRODUCT MANAGEMENT ============

// @route   GET /api/admin/products
// @desc    Get all products (including inactive)
// @access  Private/Admin
router.get('/products', async (req, res) => {
  try {
    const { page = 1, limit = 20, search, category } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM products p WHERE 1=1';
    const params = [];
    const countParams = [];

    if (search) {
      query += ' AND (p.name LIKE ? OR p.product_id LIKE ?)';
      countQuery += ' AND (p.name LIKE ? OR p.product_id LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
      countParams.push(`%${search}%`, `%${search}%`);
    }

    if (category) {
      query += ' AND p.category_id = ?';
      countQuery += ' AND p.category_id = ?';
      params.push(category);
      countParams.push(category);
    }

    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [products] = await pool.query(query, params);
    const [totalCount] = await pool.query(countQuery, countParams);

    res.json({
      success: true,
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount[0].total,
        pages: Math.ceil(totalCount[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Get admin products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/products
// @desc    Create new product
// @access  Private/Admin
router.post('/products', async (req, res) => {
  try {
    const {
      product_id,
      name,
      category_id,
      price,
      original_price,
      description,
      image,
      hover_image,
      badge,
      stock,
      images,
      colors,
      sizes,
      features
    } = req.body;

    // Validation
    if (!product_id || !name || !category_id || !price || !description) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Check if product_id already exists
    const [existing] = await pool.query('SELECT id FROM products WHERE product_id = ?', [product_id]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Product ID already exists' });
    }

    // Insert product
    const [result] = await pool.query(
      `INSERT INTO products (product_id, name, category_id, price, original_price, description, image, hover_image, badge, stock, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, true)`,
      [product_id, name, category_id, price, original_price || null, description, image, hover_image || null, badge || null, stock || 0]
    );

    const productId = result.insertId;

    // Insert images
    if (images && images.length > 0) {
      for (let i = 0; i < images.length; i++) {
        await pool.query(
          'INSERT INTO product_images (product_id, image_url, display_order) VALUES (?, ?, ?)',
          [productId, images[i], i]
        );
      }
    }

    // Insert colors
    if (colors && colors.length > 0) {
      for (let i = 0; i < colors.length; i++) {
        await pool.query(
          'INSERT INTO product_colors (product_id, color_name, color_hex, display_order) VALUES (?, ?, ?, ?)',
          [productId, colors[i].name || null, colors[i].hex, i]
        );
      }
    }

    // Insert sizes
    if (sizes && sizes.length > 0) {
      for (let i = 0; i < sizes.length; i++) {
        await pool.query(
          'INSERT INTO product_sizes (product_id, size, stock, display_order) VALUES (?, ?, ?, ?)',
          [productId, sizes[i], Math.floor((stock || 0) / sizes.length), i]
        );
      }
    }

    // Insert features
    if (features && features.length > 0) {
      for (let i = 0; i < features.length; i++) {
        await pool.query(
          'INSERT INTO product_features (product_id, feature_text, display_order) VALUES (?, ?, ?)',
          [productId, features[i], i]
        );
      }
    }

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      productId
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/products/:id
// @desc    Update product
// @access  Private/Admin
router.put('/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      category_id,
      price,
      original_price,
      description,
      image,
      hover_image,
      badge,
      stock,
      is_active
    } = req.body;

    const [result] = await pool.query(
      `UPDATE products 
       SET name = ?, category_id = ?, price = ?, original_price = ?, description = ?, 
           image = ?, hover_image = ?, badge = ?, stock = ?, is_active = ?
       WHERE id = ?`,
      [name, category_id, price, original_price || null, description, image, hover_image || null, badge || null, stock, is_active, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({
      success: true,
      message: 'Product updated successfully'
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/products/:id
// @desc    Delete product
// @access  Private/Admin
router.delete('/products/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ ORDER MANAGEMENT ============

// @route   GET /api/admin/orders
// @desc    Get all orders
// @access  Private/Admin
router.get('/orders', async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM orders WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM orders WHERE 1=1';
    const params = [];
    const countParams = [];

    if (status) {
      query += ' AND status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [orders] = await pool.query(query, params);
    const [totalCount] = await pool.query(countQuery, countParams);

    // Get items for each order
    for (let order of orders) {
      const [items] = await pool.query(
        'SELECT * FROM order_items WHERE order_id = ?',
        [order.id]
      );
      order.items = items;
    }

    res.json({
      success: true,
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount[0].total,
        pages: Math.ceil(totalCount[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Get admin orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/orders/:id/status
// @desc    Update order status
// @access  Private/Admin
router.put('/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, payment_status } = req.body;

    const updates = [];
    const params = [];

    if (status) {
      updates.push('status = ?');
      params.push(status);
    }

    if (payment_status) {
      updates.push('payment_status = ?');
      params.push(payment_status);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: 'No updates provided' });
    }

    params.push(id);

    const [result] = await pool.query(
      `UPDATE orders SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({
      success: true,
      message: 'Order updated successfully'
    });
  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ CATEGORY MANAGEMENT ============

// @route   POST /api/admin/categories
// @desc    Create new category
// @access  Private/Admin
router.post('/categories', async (req, res) => {
  try {
    const { name, slug, description, image } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ message: 'Name and slug are required' });
    }

    const [result] = await pool.query(
      'INSERT INTO categories (name, slug, description, image) VALUES (?, ?, ?, ?)',
      [name, slug, description || null, image || null]
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      categoryId: result.insertId
    });
  } catch (error) {
    console.error('Create category error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Category with this slug already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/categories/:id
// @desc    Update category
// @access  Private/Admin
router.put('/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, description, image } = req.body;

    const [result] = await pool.query(
      'UPDATE categories SET name = ?, slug = ?, description = ?, image = ? WHERE id = ?',
      [name, slug, description, image, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({
      success: true,
      message: 'Category updated successfully'
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/categories/:id
// @desc    Delete category
// @access  Private/Admin
router.delete('/categories/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category has products
    const [products] = await pool.query('SELECT COUNT(*) as total FROM products WHERE category_id = ?', [id]);
    
    if (products[0].total > 0) {
      return res.status(400).json({ message: 'Cannot delete category with products' });
    }

    const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ USER MANAGEMENT ============

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const [users] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [parseInt(limit), parseInt(offset)]
    );

    const [totalCount] = await pool.query('SELECT COUNT(*) as total FROM users');

    res.json({
      success: true,
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount[0].total,
        pages: Math.ceil(totalCount[0].total / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user
// @access  Private/Admin
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent deleting own account
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const [result] = await pool.query('DELETE FROM users WHERE id = ? AND role != "admin"', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found or is an admin' });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ============ REVIEWS MANAGEMENT ============

// @route   GET /api/admin/reviews
// @desc    Get all reviews
// @access  Private/Admin
router.get('/reviews', async (req, res) => {
  try {
    const [reviews] = await pool.query(`
      SELECT r.*, p.name as product_name 
      FROM reviews r
      LEFT JOIN products p ON r.product_id = p.id
      ORDER BY r.created_at DESC
    `);

    res.json({
      success: true,
      reviews
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/reviews/:id/approve
// @desc    Approve/reject review
// @access  Private/Admin
router.put('/reviews/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { is_approved } = req.body;

    const [result] = await pool.query(
      'UPDATE reviews SET is_approved = ? WHERE id = ?',
      [is_approved, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Review not found' });
    }

    res.json({
      success: true,
      message: `Review ${is_approved ? 'approved' : 'rejected'} successfully`
    });
  } catch (error) {
    console.error('Approve review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/reviews/:id
// @desc    Delete review
// @access  Private/Admin
router.delete('/reviews/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query('DELETE FROM reviews WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Review not found' });
    }

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
