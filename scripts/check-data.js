import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const checkData = async () => {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

    console.log('✅ Connected to database\n');

    // Check categories
    const [categories] = await connection.query('SELECT * FROM categories');
    console.log('📂 Categories:', categories.length);
    categories.forEach(cat => {
      console.log(`   - ${cat.name} (${cat.slug}) - Active: ${cat.is_active}`);
    });

    // Check banners
    const [banners] = await connection.query('SELECT * FROM banners');
    console.log('\n🖼️  Banners:', banners.length);
    banners.forEach(banner => {
      console.log(`   - ${banner.title} (${banner.position}) - Active: ${banner.is_active}`);
    });

    // Check products
    const [products] = await connection.query('SELECT * FROM products');
    console.log('\n📦 Products:', products.length);
    products.forEach(product => {
      console.log(`   - ${product.name} ($${product.price})`);
    });

    await connection.end();
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

checkData();
