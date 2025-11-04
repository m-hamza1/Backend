-- Site Settings Table
CREATE TABLE IF NOT EXISTS site_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value TEXT,
  setting_type ENUM('text', 'textarea', 'image', 'json') DEFAULT 'text',
  setting_group VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Banners Table
CREATE TABLE IF NOT EXISTS banners (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  subtitle VARCHAR(255),
  description TEXT,
  image VARCHAR(500),
  cta_text VARCHAR(100),
  cta_link VARCHAR(255),
  position VARCHAR(50) DEFAULT 'home_hero',
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default site settings
INSERT INTO site_settings (setting_key, setting_value, setting_type, setting_group) VALUES
('site_name', 'ADIDAS', 'text', 'general'),
('site_logo', 'https://www.adidas.co.in/glass/react/4e99273/assets/img/adidas-logo.svg', 'image', 'general'),
('site_favicon', '', 'image', 'general'),
('site_description', 'Shop the latest Adidas shoes, clothing and accessories', 'textarea', 'general'),
('contact_email', 'support@adidas.com', 'text', 'contact'),
('contact_phone', '+1-800-ADIDAS', 'text', 'contact'),
('contact_address', '123 Adidas Street, Portland, OR 97035', 'textarea', 'contact'),
('footer_text', '© 2024 Adidas. All rights reserved.', 'text', 'footer'),
('social_facebook', 'https://facebook.com/adidas', 'text', 'social'),
('social_instagram', 'https://instagram.com/adidas', 'text', 'social'),
('social_twitter', 'https://twitter.com/adidas', 'text', 'social'),
('social_youtube', 'https://youtube.com/adidas', 'text', 'social'),
('navbar_color', '#000000', 'text', 'design'),
('primary_color', '#000000', 'text', 'design'),
('secondary_color', '#FFFFFF', 'text', 'design')
ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value);

-- Insert default banners
INSERT INTO banners (title, subtitle, description, image, cta_text, cta_link, position, display_order, is_active) VALUES
('IMPOSSIBLE IS NOTHING', 'New Collection 2024', 'Discover the latest styles and innovations', 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1400', 'Shop Now', '/men', 'home_hero', 1, true),
('RUN YOUR WAY', 'Ultraboost 23', 'Experience ultimate comfort and performance', 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1400', 'Explore', '/sports', 'home_banner', 2, true),
('NEW ARRIVALS', 'Spring Collection', 'Fresh styles for the new season', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1400', 'Shop Women', '/women', 'women_hero', 1, true),
('KIDS COLLECTION', 'Play Hard, Dream Big', 'Comfortable and stylish for active kids', 'https://images.unsplash.com/photo-1514090458221-65bb69cf63e4?w=1400', 'Shop Kids', '/kids', 'kids_hero', 1, true)
ON DUPLICATE KEY UPDATE title=VALUES(title);
