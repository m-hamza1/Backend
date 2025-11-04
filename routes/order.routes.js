import express from 'express';
import pool from '../config/database.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Generate order number
const generateOrderNumber = () => {
  return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
};

// @route   POST /api/orders
// @desc    Create new order
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { items, customerName, customerEmail, customerPhone, shippingAddress } = req.body;

    // Validation
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No items in order' });
    }

    if (!customerName || !customerEmail || !shippingAddress) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Calculate total
    let totalAmount = 0;
    for (let item of items) {
      const [products] = await pool.query('SELECT price FROM products WHERE id = ?', [item.productId]);
      if (products.length > 0) {
        totalAmount += products[0].price * item.quantity;
      }
    }

    const orderNumber = generateOrderNumber();
    const userId = req.user ? req.user.id : null;

    // Create order
    const [orderResult] = await pool.query(
      `INSERT INTO orders (order_number, user_id, customer_name, customer_email, customer_phone, shipping_address, total_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [orderNumber, userId, customerName, customerEmail, customerPhone, shippingAddress, totalAmount]
    );

    const orderId = orderResult.insertId;

    // Create order items
    for (let item of items) {
      const [products] = await pool.query('SELECT name, image, price FROM products WHERE id = ?', [item.productId]);
      
      if (products.length > 0) {
        await pool.query(
          `INSERT INTO order_items (order_id, product_id, product_name, product_image, size, color, quantity, price)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            item.productId,
            products[0].name,
            products[0].image,
            item.size || null,
            item.color || null,
            item.quantity,
            products[0].price
          ]
        );

        // Update product stock
        await pool.query(
          'UPDATE products SET stock = stock - ? WHERE id = ?',
          [item.quantity, item.productId]
        );
      }
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      orderNumber,
      orderId
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error while creating order' });
  }
});

// @route   GET /api/orders/:orderNumber
// @desc    Get order by order number
// @access  Public
router.get('/:orderNumber', async (req, res) => {
  try {
    const { orderNumber } = req.params;

    const [orders] = await pool.query(
      'SELECT * FROM orders WHERE order_number = ?',
      [orderNumber]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const order = orders[0];

    // Get order items
    const [items] = await pool.query(
      'SELECT * FROM order_items WHERE order_id = ?',
      [order.id]
    );

    order.items = items;

    res.json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/user/me
// @desc    Get logged in user orders
// @access  Private
router.get('/user/me', protect, async (req, res) => {
  try {
    const [orders] = await pool.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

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
      orders
    });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
