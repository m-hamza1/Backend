import pool from './database.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

export const seedDatabase = async () => {
  try {
    const connection = await pool.getConnection();

    // Check if admin user exists
    const [users] = await connection.query('SELECT * FROM users WHERE role = "admin"');
    
    if (users.length === 0) {
      // Create admin user
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
      await connection.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Admin', process.env.ADMIN_EMAIL || 'admin@adidas.com', hashedPassword, 'admin']
      );
      console.log('✅ Admin user created');
    }

    // Check if categories exist
    const [categories] = await connection.query('SELECT * FROM categories');
    
    if (categories.length === 0) {
      // Insert categories
      const categoryData = [
        ['Men', 'men', 'Explore the latest men\'s shoes, clothing, and accessories', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600'],
        ['Women', 'women', 'Discover women\'s performance and style collections', 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=600'],
        ['Kids', 'kids', 'Shop comfortable and stylish products for kids', 'https://images.unsplash.com/photo-1514090458221-65bb69cf63e4?w=600'],
        ['Sports', 'sports', 'High-performance gear for athletes', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600']
      ];

      for (const cat of categoryData) {
        await connection.query(
          'INSERT INTO categories (name, slug, description, image) VALUES (?, ?, ?, ?)',
          cat
        );
      }
      console.log('✅ Categories created');
    }

    // Check if products exist
    const [products] = await connection.query('SELECT * FROM products');
    
    if (products.length === 0) {
      // Get category IDs
      const [menCat] = await connection.query('SELECT id FROM categories WHERE slug = "men"');
      const [womenCat] = await connection.query('SELECT id FROM categories WHERE slug = "women"');
      const [kidsCat] = await connection.query('SELECT id FROM categories WHERE slug = "kids"');
      const [sportsCat] = await connection.query('SELECT id FROM categories WHERE slug = "sports"');

      // Insert sample products with 10 comprehensive dummy products
      const productsData = [
        // Men's Products (4 products)
        {
          product_id: 'ADI-M-001',
          name: 'Ultraboost Light Running Shoes',
          category_id: menCat[0].id,
          price: 190.00,
          original_price: 220.00,
          description: 'Experience the ultimate in lightweight cushioning with Ultraboost Light. These running shoes combine responsive BOOST technology with a breathable upper for all-day comfort.',
          image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
          hover_image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600',
          badge: 'SALE',
          stock: 120,
          colors: [{ name: 'Black', hex: '#000000' }, { name: 'White', hex: '#FFFFFF' }, { name: 'Blue', hex: '#1E90FF' }],
          sizes: ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12'],
          images: [
            'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
            'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800',
            'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800',
            'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800'
          ],
          features: [
            'BOOST midsole for superior energy return',
            'Light BOOST cushioning technology',
            'Breathable engineered mesh upper',
            'Continental™ Rubber outsole',
            'Torsion System for stability'
          ]
        },
        {
          product_id: 'ADI-M-002',
          name: 'Stan Smith Classic Shoes',
          category_id: menCat[0].id,
          price: 100.00,
          description: 'A timeless icon. The Stan Smith has been a wardrobe staple since 1965. These shoes stay true to their roots with a smooth leather upper and perforated 3-Stripes.',
          image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600',
          hover_image: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600',
          badge: 'POPULAR',
          stock: 150,
          colors: [{ name: 'White', hex: '#FFFFFF' }, { name: 'Green', hex: '#2E7D32' }, { name: 'Navy', hex: '#000080' }],
          sizes: ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12'],
          images: [
            'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800',
            'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800',
            'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800'
          ],
          features: [
            'Premium leather upper',
            'Perforated 3-Stripes',
            'OrthoLite® sockliner',
            'Rubber cupsole',
            'Classic tennis design'
          ]
        },
        {
          product_id: 'ADI-M-003',
          name: 'NMD_R1 Street Sneakers',
          category_id: menCat[0].id,
          price: 140.00,
          description: 'Inspired by the past, designed for the future. These NMD_R1 shoes blend archival details with modern comfort tech. BOOST cushioning and a sleek knit upper deliver style and performance.',
          image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600',
          hover_image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600',
          badge: 'NEW',
          stock: 90,
          colors: [{ name: 'Black', hex: '#000000' }, { name: 'Red', hex: '#FF0000' }, { name: 'Gray', hex: '#808080' }],
          sizes: ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12'],
          images: [
            'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800',
            'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800'
          ],
          features: [
            'BOOST midsole cushioning',
            'Primeknit textile upper',
            'Iconic NMD plug details',
            'EVA midsole inserts',
            'Rubber outsole'
          ]
        },
        {
          product_id: 'ADI-M-004',
          name: 'Terrex Free Hiker 2.0',
          category_id: menCat[0].id,
          price: 200.00,
          description: 'Adventure-ready hiking shoes built for long distances. Features BOOST cushioning and Continental™ rubber for confident traction on any terrain.',
          image: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=600',
          stock: 75,
          colors: [{ name: 'Black', hex: '#000000' }, { name: 'Olive', hex: '#556B2F' }, { name: 'Brown', hex: '#8B4513' }],
          sizes: ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12'],
          images: [
            'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=800'
          ],
          features: [
            'BOOST midsole for energy return',
            'Waterproof Gore-Tex membrane',
            'Continental™ Rubber outsole',
            'Primeknit collar for comfort',
            'Rock protection plate'
          ]
        },

        // Women's Products (3 products)
        {
          product_id: 'ADI-W-001',
          name: 'Ultraboost 23 Running Shoes',
          category_id: womenCat[0].id,
          price: 190.00,
          description: 'Designed for female runners. These shoes deliver exceptional comfort with BOOST cushioning and a supportive fit that adapts to your stride.',
          image: 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=600',
          hover_image: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600',
          stock: 100,
          colors: [{ name: 'Pink', hex: '#FFC0CB' }, { name: 'White', hex: '#FFFFFF' }, { name: 'Black', hex: '#000000' }, { name: 'Purple', hex: '#800080' }],
          sizes: ['5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10'],
          images: [
            'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=800',
            'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800'
          ],
          features: [
            'BOOST midsole technology',
            'Primeknit+ upper',
            'Women-specific fit',
            'Continental™ Rubber outsole',
            'Energy return in every step'
          ]
        },
        {
          product_id: 'ADI-W-002',
          name: 'Gazelle Bold Women\'s Sneakers',
          category_id: womenCat[0].id,
          price: 110.00,
          original_price: 130.00,
          description: 'Retro style meets modern comfort. These Gazelle Bold shoes feature a platform sole and premium suede upper for a fresh take on the classic.',
          image: 'https://images.unsplash.com/photo-1529339944280-1a37d1dc6aba?w=600',
          badge: 'SALE',
          stock: 85,
          colors: [{ name: 'Pink', hex: '#FFC0CB' }, { name: 'Beige', hex: '#F5F5DC' }, { name: 'Black', hex: '#000000' }],
          sizes: ['5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10'],
          images: [
            'https://images.unsplash.com/photo-1529339944280-1a37d1dc6aba?w=800'
          ],
          features: [
            'Premium suede upper',
            'Platform sole design',
            'Classic 3-Stripes',
            'Comfortable textile lining',
            'Retro-inspired style'
          ]
        },
        {
          product_id: 'ADI-W-003',
          name: 'Yoga Training Leggings',
          category_id: womenCat[0].id,
          price: 65.00,
          description: 'High-rise yoga leggings made with recycled materials. Features moisture-wicking fabric and four-way stretch for unrestricted movement.',
          image: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=600',
          badge: 'ECO',
          stock: 200,
          colors: [{ name: 'Black', hex: '#000000' }, { name: 'Purple', hex: '#800080' }, { name: 'Gray', hex: '#808080' }],
          sizes: ['XS', 'S', 'M', 'L', 'XL'],
          images: [
            'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=800'
          ],
          features: [
            'Made with recycled materials',
            'Moisture-wicking AEROREADY',
            'Four-way stretch fabric',
            'High-rise waist',
            'Yoga-specific design'
          ]
        },

        // Kids Products (2 products)
        {
          product_id: 'ADI-K-001',
          name: 'Kids Superstar Shoes',
          category_id: kidsCat[0].id,
          price: 70.00,
          description: 'The iconic Superstar scaled down for kids. Features the signature shell toe and 3-Stripes for timeless style.',
          image: 'https://images.unsplash.com/photo-1514090458221-65bb69cf63e4?w=600',
          badge: 'POPULAR',
          stock: 110,
          colors: [{ name: 'White', hex: '#FFFFFF' }, { name: 'Black', hex: '#000000' }, { name: 'Blue', hex: '#1E90FF' }],
          sizes: ['10K', '11K', '12K', '13K', '1', '1.5', '2', '2.5', '3', '3.5', '4', '4.5', '5', '5.5', '6'],
          images: [
            'https://images.unsplash.com/photo-1514090458221-65bb69cf63e4?w=800'
          ],
          features: [
            'Classic shell toe design',
            'Synthetic leather upper',
            'Rubber cupsole',
            'Easy hook-and-loop straps',
            'Kids-specific sizing'
          ]
        },
        {
          product_id: 'ADI-K-002',
          name: 'Kids RapidaRun Running Shoes',
          category_id: kidsCat[0].id,
          price: 55.00,
          description: 'Lightweight running shoes designed for active kids. Features Cloudfoam cushioning and a flexible outsole for natural movement.',
          image: 'https://images.unsplash.com/photo-1603787081207-362bcef7f812?w=600',
          stock: 95,
          colors: [{ name: 'Red', hex: '#FF0000' }, { name: 'Blue', hex: '#1E90FF' }, { name: 'Green', hex: '#00FF00' }],
          sizes: ['10K', '11K', '12K', '13K', '1', '1.5', '2', '2.5', '3', '3.5', '4', '4.5', '5', '5.5', '6'],
          images: [
            'https://images.unsplash.com/photo-1603787081207-362bcef7f812?w=800'
          ],
          features: [
            'Cloudfoam cushioning',
            'Lightweight mesh upper',
            'Flexible rubber outsole',
            'Easy-on elastic laces',
            'Supportive heel counter'
          ]
        },

        // Sports Products (1 product)
        {
          product_id: 'ADI-S-001',
          name: 'Adizero Adios Pro 3 Elite',
          category_id: sportsCat[0].id,
          price: 250.00,
          description: 'Elite marathon racing shoe trusted by world-record holders. Features ENERGYRODS 2.0 carbon plate for maximum energy return on race day.',
          image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
          hover_image: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=600',
          badge: 'PRO',
          stock: 50,
          colors: [{ name: 'Gold', hex: '#FFD700' }, { name: 'Black', hex: '#000000' }, { name: 'White', hex: '#FFFFFF' }],
          sizes: ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '11.5', '12'],
          images: [
            'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
            'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=800'
          ],
          features: [
            'ENERGYRODS 2.0 carbon plate',
            'Lightstrike Pro cushioning',
            'Continental™ Rubber outsole',
            'Professional racing design',
            'Used by elite marathon runners'
          ]
        }
      ];

      for (const product of productsData) {
        // Insert product
        const [result] = await connection.query(
          `INSERT INTO products (product_id, name, category_id, price, original_price, description, image, hover_image, badge, stock) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            product.product_id,
            product.name,
            product.category_id,
            product.price,
            product.original_price || null,
            product.description,
            product.image,
            product.hover_image || null,
            product.badge || null,
            product.stock
          ]
        );

        const productId = result.insertId;

        // Insert images
        for (let i = 0; i < product.images.length; i++) {
          await connection.query(
            'INSERT INTO product_images (product_id, image_url, display_order) VALUES (?, ?, ?)',
            [productId, product.images[i], i]
          );
        }

        // Insert colors
        for (let i = 0; i < product.colors.length; i++) {
          await connection.query(
            'INSERT INTO product_colors (product_id, color_name, color_hex, display_order) VALUES (?, ?, ?, ?)',
            [productId, product.colors[i].name, product.colors[i].hex, i]
          );
        }

        // Insert sizes
        for (let i = 0; i < product.sizes.length; i++) {
          await connection.query(
            'INSERT INTO product_sizes (product_id, size, stock, display_order) VALUES (?, ?, ?, ?)',
            [productId, product.sizes[i], Math.floor(product.stock / product.sizes.length), i]
          );
        }

        // Insert features
        for (let i = 0; i < product.features.length; i++) {
          await connection.query(
            'INSERT INTO product_features (product_id, feature_text, display_order) VALUES (?, ?, ?)',
            [productId, product.features[i], i]
          );
        }
      }

      console.log('✅ Sample products created');
    }

    // Check if site settings exist
    const [settings] = await connection.query('SELECT * FROM site_settings LIMIT 1');
    
    if (settings.length === 0) {
      // Insert default site settings
      const defaultSettings = [
        ['site_name', 'ADIDAS', 'text', 'general'],
        ['site_logo', 'https://www.adidas.co.in/glass/react/4e99273/assets/img/adidas-logo.svg', 'image', 'general'],
        ['site_description', 'Shop the latest Adidas shoes, clothing and accessories', 'textarea', 'general'],
        ['contact_email', 'support@adidas.com', 'text', 'contact'],
        ['contact_phone', '+1-800-ADIDAS', 'text', 'contact'],
        ['contact_address', '123 Adidas Street, Portland, OR 97035', 'textarea', 'contact'],
        ['footer_text', '© 2024 Adidas. All rights reserved.', 'text', 'footer'],
        ['social_facebook', 'https://facebook.com/adidas', 'text', 'social'],
        ['social_instagram', 'https://instagram.com/adidas', 'text', 'social'],
        ['social_twitter', 'https://twitter.com/adidas', 'text', 'social'],
        ['social_youtube', 'https://youtube.com/adidas', 'text', 'social']
      ];

      for (const setting of defaultSettings) {
        await connection.query(
          'INSERT INTO site_settings (setting_key, setting_value, setting_type, setting_group) VALUES (?, ?, ?, ?)',
          setting
        );
      }
      console.log('✅ Default site settings created');
    }

    // Check if banners exist
    const [banners] = await connection.query('SELECT * FROM banners LIMIT 1');
    
    if (banners.length === 0) {
      // Insert default banners
      const defaultBanners = [
        ['IMPOSSIBLE IS NOTHING', 'New Collection 2024', 'Discover the latest styles and innovations', 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1400', 'Shop Now', '/men', 'home_hero', 1, true],
        ['RUN YOUR WAY', 'Ultraboost 23', 'Experience ultimate comfort and performance', 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1400', 'Explore', '/sports', 'home_banner', 2, true],
        ['NEW ARRIVALS', 'Spring Collection', 'Fresh styles for the new season', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1400', 'Shop Women', '/women', 'women_hero', 1, true],
        ['KIDS COLLECTION', 'Play Hard, Dream Big', 'Comfortable and stylish for active kids', 'https://images.unsplash.com/photo-1514090458221-65bb69cf63e4?w=1400', 'Shop Kids', '/kids', 'kids_hero', 1, true]
      ];

      for (const banner of defaultBanners) {
        await connection.query(
          'INSERT INTO banners (title, subtitle, description, image, cta_text, cta_link, position, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          banner
        );
      }
      console.log('✅ Default banners created');
    }

    connection.release();
    console.log('✅ Database seeded successfully\n');
  } catch (error) {
    console.error('❌ Seed error:', error.message);
  }
};
