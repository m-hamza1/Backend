import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const runSQL = async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      multipleStatements: true
    });

    console.log('✅ Connected to database');

    // Clear existing banners
    await connection.query('DELETE FROM banners');
    console.log('🗑️  Cleared existing banners');

    // Clear existing products (this will cascade to related tables)
    await connection.query('DELETE FROM products');
    console.log('🗑️  Cleared existing products');

    // Insert Banners
    const banners = [
      ['IMPOSSIBLE IS NOTHING', 'New Collection 2024', 'https://images.unsplash.com/photo-1556906781-9cba4a62b7ec?w=1400&q=80', 'Shop Now', '/men', 'home_hero', 1, 1],
      ['WINTER SALE', 'Up to 60% Off Selected Items', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1400&q=80', 'Shop Sale', '/men', 'home_hero', 2, 1],
      ['LIMITED EDITION', 'Exclusive Styles Available Now', 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=1400&q=80', 'Discover More', '/women', 'home_secondary', 1, 1],
      ['MEN\'S COLLECTION', 'Performance Meets Style', 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1400&q=80', 'Shop Men', '/men', 'men_hero', 1, 1],
      ['WOMEN\'S COLLECTION', 'Elevate Your Game', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1400&q=80', 'Shop Women', '/women', 'women_hero', 1, 1],
      ['KIDS ZONE', 'Fun Styles for Little Champions', 'https://images.unsplash.com/photo-1514590699383-045d19d25ae6?w=1400&q=80', 'Shop Kids', '/kids', 'kids_hero', 1, 1],
      ['UNLEASH YOUR POTENTIAL', 'Premium Sports Gear', 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1400&q=80', 'Shop Sports', '/sports', 'sports_hero', 1, 1]
    ];

    for (const banner of banners) {
      await connection.query(
        'INSERT INTO banners (title, subtitle, image, cta_text, cta_link, position, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        banner
      );
    }
    console.log('✅ Added 7 banners');

    // Get category IDs
    const [categories] = await connection.query('SELECT id, slug FROM categories');
    const categoryMap = {};
    categories.forEach(cat => categoryMap[cat.slug] = cat.id);

    // Insert Products
    const products = [
      ['UB23-BLK-01', 'Ultraboost 23 Running Shoes', 'Premium cushioning and energy return for your best run yet. Engineered mesh upper with supportive heel counter.', 180.00, 220.00, categoryMap['men'], 50, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80', 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&q=80', 'New'],
      ['TR23-BLK-01', 'Tiro 23 Training Pants', 'Comfortable soccer-inspired pants with moisture-wicking AEROREADY technology. Tapered fit with zippered pockets.', 55.00, 70.00, categoryMap['men'], 100, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80', null, 'Sale'],
      ['ESS-HDD-01', 'Essentials 3-Stripes Hoodie', 'Classic pullover hoodie made with soft fleece fabric. Features iconic 3-Stripes on sleeves and kangaroo pocket.', 65.00, null, categoryMap['men'], 75, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80', null, null],
      ['PB22-WHT-01', 'Pureboost 22 Sneakers', 'Versatile training shoes with Boost cushioning. Stretchy knit upper adapts to your foot for a custom fit.', 150.00, 180.00, categoryMap['women'], 60, 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80', null, 'Trending'],
      ['TF-LEG-01', 'Techfit Training Leggings', 'High-rise compression tights with AEROREADY moisture management. Perfect for gym or yoga sessions.', 70.00, null, categoryMap['women'], 80, 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=800&q=80', null, null],
      ['CROP-TOP-01', 'Sport Essentials Crop Top', 'Breathable crop top with mesh panels and built-in support. Ideal for high-intensity workouts.', 45.00, 55.00, categoryMap['women'], 90, 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80', null, 'Sale'],
      ['SS-KDS-01', 'Superstar Kids Sneakers', 'Iconic shell-toe design in kid-friendly sizes. Durable leather upper with rubber cupsole.', 60.00, null, categoryMap['kids'], 40, 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80', null, 'Popular'],
      ['TR-KDS-01', 'Tiro Track Suit - Youth', 'Complete track suit set with jacket and pants. Moisture-wicking fabric keeps kids comfortable.', 75.00, 90.00, categoryMap['kids'], 35, 'https://images.unsplash.com/photo-1560769680-ba4b7d5c55be?w=800&q=80', null, 'New'],
      ['PRD-CLT-01', 'Predator Elite Soccer Cleats', 'Professional-grade cleats with CONTROLFRAME outsole. Textured upper for enhanced ball control.', 220.00, 280.00, categoryMap['sports'], 25, 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80', null, 'Pro'],
      ['BBL-JER-01', 'Basketball Training Jersey', 'Lightweight mesh jersey designed for the court. AEROREADY technology keeps you dry during play.', 50.00, null, categoryMap['sports'], 55, 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80', null, null]
    ];

    const productIds = [];
    for (const product of products) {
      const [result] = await connection.query(
        'INSERT INTO products (product_id, name, description, price, original_price, category_id, stock, image, hover_image, badge) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        product
      );
      productIds.push(result.insertId);
    }
    console.log('✅ Added 10 products');

    await connection.end();
    console.log('\n🎉 Successfully added all dummy data!');
    console.log('📊 Summary:');
    console.log('   - 7 Banners (all positions)');
    console.log('   - 10 Products (Men, Women, Kids, Sports)');
    console.log('   - Ready to use!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

runSQL();
