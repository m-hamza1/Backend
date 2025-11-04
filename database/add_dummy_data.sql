-- ============================================
-- ADD WORKING BANNERS WITH REAL IMAGES
-- ============================================

-- Clear existing banners first
DELETE FROM banners;

-- Insert Working Banners
INSERT INTO banners (title, subtitle, image_url, button_text, button_link, position, display_order, is_active) VALUES
-- Home Hero Banners
('IMPOSSIBLE IS NOTHING', 'New Collection 2024', 'https://images.unsplash.com/photo-1556906781-9cba4a62b7ec?w=1400&q=80', 'Shop Now', '/men', 'home_hero', 1, 1),
('WINTER SALE', 'Up to 60% Off Selected Items', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1400&q=80', 'Shop Sale', '/men', 'home_hero', 2, 1),

-- Home Secondary Banner
('LIMITED EDITION', 'Exclusive Styles Available Now', 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=1400&q=80', 'Discover More', '/women', 'home_secondary', 1, 1),

-- Men Hero Banner
('MEN''S COLLECTION', 'Performance Meets Style', 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1400&q=80', 'Shop Men', '/men', 'men_hero', 1, 1),

-- Women Hero Banner
('WOMEN''S COLLECTION', 'Elevate Your Game', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1400&q=80', 'Shop Women', '/women', 'women_hero', 1, 1),

-- Kids Hero Banner
('KIDS ZONE', 'Fun Styles for Little Champions', 'https://images.unsplash.com/photo-1514590699383-045d19d25ae6?w=1400&q=80', 'Shop Kids', '/kids', 'kids_hero', 1, 1),

-- Sports Hero Banner
('UNLEASH YOUR POTENTIAL', 'Premium Sports Gear', 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1400&q=80', 'Shop Sports', '/sports', 'sports_hero', 1, 1);


-- ============================================
-- ADD 10 DUMMY PRODUCTS
-- ============================================

-- Get category IDs first
SET @men_id = (SELECT id FROM categories WHERE slug = 'men' LIMIT 1);
SET @women_id = (SELECT id FROM categories WHERE slug = 'women' LIMIT 1);
SET @kids_id = (SELECT id FROM categories WHERE slug = 'kids' LIMIT 1);
SET @sports_id = (SELECT id FROM categories WHERE slug = 'sports' LIMIT 1);

-- Insert 10 Products
INSERT INTO products (name, description, price, original_price, category_id, stock, is_featured, badge) VALUES
-- Men's Products (3)
('Ultraboost 23 Running Shoes', 'Premium cushioning and energy return for your best run yet. Engineered mesh upper with supportive heel counter.', 180.00, 220.00, @men_id, 50, 1, 'New'),
('Tiro 23 Training Pants', 'Comfortable soccer-inspired pants with moisture-wicking AEROREADY technology. Tapered fit with zippered pockets.', 55.00, 70.00, @men_id, 100, 1, 'Sale'),
('Essentials 3-Stripes Hoodie', 'Classic pullover hoodie made with soft fleece fabric. Features iconic 3-Stripes on sleeves and kangaroo pocket.', 65.00, NULL, @men_id, 75, 0, NULL),

-- Women's Products (3)
('Pureboost 22 Sneakers', 'Versatile training shoes with Boost cushioning. Stretchy knit upper adapts to your foot for a custom fit.', 150.00, 180.00, @women_id, 60, 1, 'Trending'),
('Techfit Training Leggings', 'High-rise compression tights with AEROREADY moisture management. Perfect for gym or yoga sessions.', 70.00, NULL, @women_id, 80, 1, NULL),
('Sport Essentials Crop Top', 'Breathable crop top with mesh panels and built-in support. Ideal for high-intensity workouts.', 45.00, 55.00, @women_id, 90, 0, 'Sale'),

-- Kids Products (2)
('Superstar Kids Sneakers', 'Iconic shell-toe design in kid-friendly sizes. Durable leather upper with rubber cupsole.', 60.00, NULL, @kids_id, 40, 1, 'Popular'),
('Tiro Track Suit - Youth', 'Complete track suit set with jacket and pants. Moisture-wicking fabric keeps kids comfortable.', 75.00, 90.00, @kids_id, 35, 0, 'New'),

-- Sports Products (2)
('Predator Elite Soccer Cleats', 'Professional-grade cleats with CONTROLFRAME outsole. Textured upper for enhanced ball control.', 220.00, 280.00, @sports_id, 25, 1, 'Pro'),
('Basketball Training Jersey', 'Lightweight mesh jersey designed for the court. AEROREADY technology keeps you dry during play.', 50.00, NULL, @sports_id, 55, 0, NULL);

-- Get the last 10 inserted product IDs
SET @product1 = (SELECT id FROM products WHERE name = 'Ultraboost 23 Running Shoes' LIMIT 1);
SET @product2 = (SELECT id FROM products WHERE name = 'Tiro 23 Training Pants' LIMIT 1);
SET @product3 = (SELECT id FROM products WHERE name = 'Essentials 3-Stripes Hoodie' LIMIT 1);
SET @product4 = (SELECT id FROM products WHERE name = 'Pureboost 22 Sneakers' LIMIT 1);
SET @product5 = (SELECT id FROM products WHERE name = 'Techfit Training Leggings' LIMIT 1);
SET @product6 = (SELECT id FROM products WHERE name = 'Sport Essentials Crop Top' LIMIT 1);
SET @product7 = (SELECT id FROM products WHERE name = 'Superstar Kids Sneakers' LIMIT 1);
SET @product8 = (SELECT id FROM products WHERE name = 'Tiro Track Suit - Youth' LIMIT 1);
SET @product9 = (SELECT id FROM products WHERE name = 'Predator Elite Soccer Cleats' LIMIT 1);
SET @product10 = (SELECT id FROM products WHERE name = 'Basketball Training Jersey' LIMIT 1);

-- Add Product Images
INSERT INTO product_images (product_id, image_url, is_primary, display_order) VALUES
-- Product 1 Images
(@product1, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80', 1, 1),
(@product1, 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&q=80', 0, 2),

-- Product 2 Images
(@product2, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80', 1, 1),
(@product2, 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=800&q=80', 0, 2),

-- Product 3 Images
(@product3, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80', 1, 1),

-- Product 4 Images
(@product4, 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80', 1, 1),
(@product4, 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=800&q=80', 0, 2),

-- Product 5 Images
(@product5, 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=800&q=80', 1, 1),

-- Product 6 Images
(@product6, 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80', 1, 1),

-- Product 7 Images
(@product7, 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&q=80', 1, 1),
(@product7, 'https://images.unsplash.com/photo-1514590699383-045d19d25ae6?w=800&q=80', 0, 2),

-- Product 8 Images
(@product8, 'https://images.unsplash.com/photo-1560769680-ba4b7d5c55be?w=800&q=80', 1, 1),

-- Product 9 Images
(@product9, 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80', 1, 1),
(@product9, 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80', 0, 2),

-- Product 10 Images
(@product10, 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80', 1, 1);

-- Add Product Colors
INSERT INTO product_colors (product_id, color_name, color_code) VALUES
-- Product 1 Colors
(@product1, 'Core Black', '#000000'),
(@product1, 'Cloud White', '#FFFFFF'),
(@product1, 'Solar Red', '#FF0000'),

-- Product 2 Colors
(@product2, 'Black', '#000000'),
(@product2, 'Navy', '#001F3F'),

-- Product 3 Colors
(@product3, 'Black', '#000000'),
(@product3, 'Grey', '#808080'),
(@product3, 'Navy', '#001F3F'),

-- Product 4 Colors
(@product4, 'White/Silver', '#F8F8F8'),
(@product4, 'Black/Pink', '#FF1493'),
(@product4, 'Blue/Teal', '#008B8B'),

-- Product 5 Colors
(@product5, 'Black', '#000000'),
(@product5, 'Purple', '#800080'),

-- Product 6 Colors
(@product6, 'White', '#FFFFFF'),
(@product6, 'Pink', '#FFC0CB'),
(@product6, 'Mint', '#98FF98'),

-- Product 7 Colors
(@product7, 'White/Black', '#000000'),
(@product7, 'All Black', '#000000'),

-- Product 8 Colors
(@product8, 'Black/White', '#000000'),
(@product8, 'Navy/Orange', '#FF4500'),

-- Product 9 Colors
(@product9, 'Core Black', '#000000'),
(@product9, 'Solar Yellow', '#FFFF00'),

-- Product 10 Colors
(@product10, 'Black/White', '#000000'),
(@product10, 'Red/White', '#FF0000');

-- Add Product Sizes
INSERT INTO product_sizes (product_id, size, stock) VALUES
-- Shoes Sizes (Products 1, 4, 7, 9)
(@product1, '7', 10), (@product1, '8', 15), (@product1, '9', 12), (@product1, '10', 8), (@product1, '11', 5),
(@product4, '6', 8), (@product4, '7', 12), (@product4, '8', 10), (@product4, '9', 7),
(@product7, '1Y', 10), (@product7, '2Y', 8), (@product7, '3Y', 6), (@product7, '4Y', 9), (@product7, '5Y', 7),
(@product9, '8', 5), (@product9, '9', 8), (@product9, '10', 7), (@product9, '11', 5),

-- Clothing Sizes (Products 2, 3, 5, 6, 8, 10)
(@product2, 'S', 20), (@product2, 'M', 30), (@product2, 'L', 25), (@product2, 'XL', 25),
(@product3, 'S', 15), (@product3, 'M', 25), (@product3, 'L', 20), (@product3, 'XL', 15),
(@product5, 'XS', 15), (@product5, 'S', 20), (@product5, 'M', 25), (@product5, 'L', 20),
(@product6, 'XS', 20), (@product6, 'S', 25), (@product6, 'M', 25), (@product6, 'L', 20),
(@product8, '6-7Y', 10), (@product8, '8-9Y', 12), (@product8, '10-11Y', 8), (@product8, '12-13Y', 5),
(@product10, 'S', 10), (@product10, 'M', 20), (@product10, 'L', 15), (@product10, 'XL', 10);

-- Add Product Features
INSERT INTO product_features (product_id, feature_name, feature_value) VALUES
-- Product 1 Features
(@product1, 'Technology', 'Boost Cushioning'),
(@product1, 'Upper Material', 'Primeknit'),
(@product1, 'Outsole', 'Continental Rubber'),
(@product1, 'Weight', '310g (size 9)'),

-- Product 2 Features
(@product2, 'Material', '100% Recycled Polyester'),
(@product2, 'Fit', 'Tapered'),
(@product2, 'Pockets', 'Zippered Side Pockets'),

-- Product 3 Features
(@product3, 'Material', 'Cotton Blend Fleece'),
(@product3, 'Fit', 'Regular'),
(@product3, 'Hood', 'Adjustable Drawcord'),

-- Product 4 Features
(@product4, 'Technology', 'Boost Midsole'),
(@product4, 'Upper', 'Adaptive Knit'),
(@product4, 'Support', 'Heel Counter'),

-- Product 5 Features
(@product5, 'Technology', 'AEROREADY'),
(@product5, 'Rise', 'High Rise'),
(@product5, 'Fit', 'Compression'),

-- Product 6 Features
(@product6, 'Support', 'Built-in Bra'),
(@product6, 'Material', 'Recycled Polyester'),
(@product6, 'Design', 'Mesh Panels'),

-- Product 7 Features
(@product7, 'Upper', 'Leather'),
(@product7, 'Sole', 'Rubber Cupsole'),
(@product7, 'Closure', 'Lace-up'),

-- Product 8 Features
(@product8, 'Material', 'Polyester Tricot'),
(@product8, 'Features', 'Elastic Waist'),
(@product8, 'Pockets', 'Front Zip Pockets'),

-- Product 9 Features
(@product9, 'Technology', 'CONTROLFRAME'),
(@product9, 'Upper', 'FUZIONFIT+'),
(@product9, 'Studs', 'Hybrid Stud Configuration'),
(@product9, 'Surface', 'Firm Ground'),

-- Product 10 Features
(@product10, 'Material', 'Recycled Polyester Mesh'),
(@product10, 'Technology', 'AEROREADY'),
(@product10, 'Fit', 'Loose');

-- Success Message
SELECT '✅ Successfully added 7 banners and 10 products with images, colors, sizes, and features!' as message;
