-- Legal Pages Tables

-- Privacy Policy Table
CREATE TABLE IF NOT EXISTS privacy_policy (
  id INT PRIMARY KEY AUTO_INCREMENT,
  introduction TEXT,
  information_collection TEXT,
  information_usage TEXT,
  information_sharing TEXT,
  data_security TEXT,
  user_rights TEXT,
  cookies TEXT,
  children_privacy TEXT,
  international_transfers TEXT,
  policy_changes TEXT,
  contact_email VARCHAR(255),
  contact_phone VARCHAR(50),
  contact_address VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Terms of Use Table
CREATE TABLE IF NOT EXISTS terms_of_use (
  id INT PRIMARY KEY AUTO_INCREMENT,
  agreement TEXT,
  use_license TEXT,
  account_registration TEXT,
  products_services TEXT,
  pricing_availability TEXT,
  orders_payment TEXT,
  shipping_delivery TEXT,
  returns_refunds TEXT,
  user_conduct TEXT,
  intellectual_property TEXT,
  disclaimer TEXT,
  liability_limitation TEXT,
  indemnification TEXT,
  third_party_links TEXT,
  termination TEXT,
  governing_law TEXT,
  changes_to_terms TEXT,
  contact_email VARCHAR(255),
  contact_phone VARCHAR(50),
  contact_address VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Cookie Settings Table
CREATE TABLE IF NOT EXISTS cookie_settings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  introduction TEXT,
  necessary_desc TEXT,
  functional_desc TEXT,
  analytics_desc TEXT,
  marketing_desc TEXT,
  browser_control TEXT,
  third_party TEXT,
  policy_updates TEXT,
  contact_email VARCHAR(255),
  contact_phone VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default data
INSERT INTO privacy_policy (
  introduction,
  information_collection,
  information_usage,
  data_security,
  contact_email,
  contact_phone
) VALUES (
  'Welcome to our Privacy Policy. Your privacy is critically important to us.',
  'We collect personal information that you voluntarily provide when you register, make purchases, or contact us.',
  'We use your information to process orders, communicate with you, and improve our services.',
  'We implement appropriate security measures to protect your personal information.',
  'privacy@yourstore.com',
  '+1 (555) 123-4567'
);

INSERT INTO terms_of_use (
  agreement,
  use_license,
  account_registration,
  contact_email,
  contact_phone
) VALUES (
  'By using this website, you accept and agree to be bound by these terms.',
  'Permission is granted to temporarily download materials for personal use only.',
  'You agree to provide accurate information and keep your password secure.',
  'legal@yourstore.com',
  '+1 (555) 123-4567'
);

INSERT INTO cookie_settings (
  introduction,
  necessary_desc,
  functional_desc,
  analytics_desc,
  marketing_desc,
  contact_email,
  contact_phone
) VALUES (
  'Cookies are small text files that help us provide you with a better experience.',
  'These cookies are essential for the website to function properly.',
  'These cookies enable enhanced functionality and personalization.',
  'These cookies help us understand how visitors interact with our website.',
  'These cookies are used to track visitors across websites for advertising.',
  'privacy@yourstore.com',
  '+1 (555) 123-4567'
);
