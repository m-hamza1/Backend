import express from 'express';
import pool from '../config/database.js';
import { protect, admin } from '../middleware/auth.middleware.js';

const router = express.Router();

// ============= SITE SETTINGS =============

// Get all settings (Public - for frontend)
router.get('/settings', async (req, res) => {
  try {
    const [settings] = await pool.query('SELECT * FROM site_settings');
    
    // Convert to key-value object
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.setting_key] = setting.setting_value;
    });
    
    res.json(settingsObj);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching settings',
      error: error.message 
    });
  }
});

// Get settings by group (Admin)
router.get('/settings/group/:group', protect, admin, async (req, res) => {
  try {
    const [settings] = await pool.query(
      'SELECT * FROM site_settings WHERE setting_group = ?',
      [req.params.group]
    );
    
    res.json({
      success: true,
      settings
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching settings',
      error: error.message 
    });
  }
});

// Update settings (Admin only)
router.put('/settings', protect, admin, async (req, res) => {
  try {
    const settings = req.body; // { site_name: 'New Name', site_logo: 'url', ... }
    
    for (const [key, value] of Object.entries(settings)) {
      await pool.query(
        `INSERT INTO site_settings (setting_key, setting_value) 
         VALUES (?, ?) 
         ON DUPLICATE KEY UPDATE setting_value = ?`,
        [key, value, value]
      );
    }
    
    res.json({
      success: true,
      message: 'Settings updated successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error updating settings',
      error: error.message 
    });
  }
});

// ============= BANNERS =============

// Get all banners (Public)
router.get('/banners', async (req, res) => {
  try {
    const { position } = req.query;
    
    let query = 'SELECT * FROM banners WHERE is_active = true ORDER BY display_order, id';
    let params = [];
    
    if (position) {
      query = 'SELECT * FROM banners WHERE is_active = true AND position = ? ORDER BY display_order, id';
      params = [position];
    }
    
    const [banners] = await pool.query(query, params);
    
    // Transform column names for frontend compatibility
    const transformedBanners = banners.map(banner => ({
      ...banner,
      image_url: banner.image,
      button_text: banner.cta_text,
      button_link: banner.cta_link
    }));
    
    res.json({
      success: true,
      banners: transformedBanners
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching banners',
      error: error.message 
    });
  }
});

// Get all banners (Admin - including inactive)
router.get('/banners/all', protect, admin, async (req, res) => {
  try {
    const [banners] = await pool.query(
      'SELECT * FROM banners ORDER BY position, display_order, id'
    );
    
    // Transform column names for frontend compatibility
    const transformedBanners = banners.map(banner => ({
      ...banner,
      image_url: banner.image,
      button_text: banner.cta_text,
      button_link: banner.cta_link
    }));
    
    res.json({
      success: true,
      banners: transformedBanners
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching banners',
      error: error.message 
    });
  }
});

// Create banner (Admin only)
router.post('/banners', protect, admin, async (req, res) => {
  try {
    const { title, subtitle, description, image, cta_text, cta_link, position, display_order, is_active } = req.body;
    
    const [result] = await pool.query(
      `INSERT INTO banners (title, subtitle, description, image, cta_text, cta_link, position, display_order, is_active) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, subtitle || '', description || '', image || '', cta_text || '', cta_link || '', position || 'home_hero', display_order || 0, is_active !== false]
    );
    
    res.status(201).json({
      success: true,
      message: 'Banner created successfully',
      banner: {
        id: result.insertId,
        ...req.body
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error creating banner',
      error: error.message 
    });
  }
});

// Update banner (Admin only)
router.put('/banners/:id', protect, admin, async (req, res) => {
  try {
    const { title, subtitle, description, image, cta_text, cta_link, position, display_order, is_active } = req.body;
    
    const [result] = await pool.query(
      `UPDATE banners 
       SET title = COALESCE(?, title),
           subtitle = COALESCE(?, subtitle),
           description = COALESCE(?, description),
           image = COALESCE(?, image),
           cta_text = COALESCE(?, cta_text),
           cta_link = COALESCE(?, cta_link),
           position = COALESCE(?, position),
           display_order = COALESCE(?, display_order),
           is_active = COALESCE(?, is_active),
           updated_at = NOW()
       WHERE id = ?`,
      [title, subtitle, description, image, cta_text, cta_link, position, display_order, is_active, req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Banner updated successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error updating banner',
      error: error.message 
    });
  }
});

// Delete banner (Admin only)
router.delete('/banners/:id', protect, admin, async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM banners WHERE id = ?',
      [req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Banner deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting banner',
      error: error.message 
    });
  }
});

// ============= CATEGORIES MANAGEMENT =============

// Get all categories (Admin - with product count)
router.get('/categories', protect, admin, async (req, res) => {
  try {
    console.log('GET /categories called by user:', req.user);
    
    const [categories] = await pool.query(
      'SELECT * FROM categories ORDER BY name'
    );
    
    console.log('Found categories:', categories.length);
    
    // Get product count for each category
    for (let category of categories) {
      const [count] = await pool.query(
        'SELECT COUNT(*) as total FROM products WHERE category_id = ?',
        [category.id]
      );
      category.product_count = count[0].total;
      // Add default values for missing columns
      category.display_order = 0;
      category.is_active = 1;
    }
    
    console.log('Sending response with categories');
    res.json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('Categories fetch error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching categories',
      error: error.message 
    });
  }
});

// Create category (Admin only)
router.post('/categories', protect, admin, async (req, res) => {
  try {
    const { name, slug, description, image } = req.body;
    
    // Check if slug already exists
    const [existing] = await pool.query(
      'SELECT id FROM categories WHERE slug = ?',
      [slug]
    );
    
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Category slug already exists'
      });
    }
    
    const [result] = await pool.query(
      `INSERT INTO categories (name, slug, description, image) 
       VALUES (?, ?, ?, ?)`,
      [name, slug, description || '', image || '']
    );
    
    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category: {
        id: result.insertId,
        name,
        slug,
        description,
        image,
        display_order: 0,
        is_active: true
      }
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error creating category',
      error: error.message 
    });
  }
});

// Update category (Admin only)
router.put('/categories/:id', protect, admin, async (req, res) => {
  try {
    const { name, slug, description, image } = req.body;
    
    // Check if new slug conflicts with another category
    if (slug) {
      const [slugCheck] = await pool.query(
        'SELECT id FROM categories WHERE slug = ? AND id != ?',
        [slug, req.params.id]
      );
      
      if (slugCheck.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Category slug already exists'
        });
      }
    }
    
    const [result] = await pool.query(
      `UPDATE categories 
       SET name = COALESCE(?, name),
           slug = COALESCE(?, slug),
           description = COALESCE(?, description),
           image = COALESCE(?, image),
           updated_at = NOW()
       WHERE id = ?`,
      [name, slug, description, image, req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Category updated successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error updating category',
      error: error.message 
    });
  }
});

// Delete category (Admin only)
router.delete('/categories/:id', protect, admin, async (req, res) => {
  try {
    // First, delete all products in this category
    await pool.query(
      'DELETE FROM products WHERE category_id = ?',
      [req.params.id]
    );
    
    // Then delete the category
    const [result] = await pool.query(
      'DELETE FROM categories WHERE id = ?',
      [req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Category and all its products deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting category',
      error: error.message 
    });
  }
});

export default router;
