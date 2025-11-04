import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// Get all legal pages content
router.get('/legal-pages', async (req, res) => {
  try {
    const [privacyRows] = await pool.query('SELECT * FROM privacy_policy LIMIT 1');
    const [termsRows] = await pool.query('SELECT * FROM terms_of_use LIMIT 1');
    const [cookieRows] = await pool.query('SELECT * FROM cookie_settings LIMIT 1');

    res.json({
      success: true,
      privacyPolicy: privacyRows[0] || {},
      termsOfUse: termsRows[0] || {},
      cookieSettings: cookieRows[0] || {}
    });
  } catch (error) {
    console.error('Error fetching legal pages:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update Privacy Policy
router.put('/legal-pages/privacy', async (req, res) => {
  try {
    const {
      introduction,
      information_collection,
      information_usage,
      information_sharing,
      data_security,
      user_rights,
      cookies,
      children_privacy,
      international_transfers,
      policy_changes,
      contact_email,
      contact_phone,
      contact_address
    } = req.body;

    const [existing] = await pool.query('SELECT id FROM privacy_policy LIMIT 1');

    if (existing.length > 0) {
      // Update existing
      await pool.query(
        `UPDATE privacy_policy SET 
          introduction = ?, 
          information_collection = ?, 
          information_usage = ?, 
          information_sharing = ?, 
          data_security = ?, 
          user_rights = ?, 
          cookies = ?, 
          children_privacy = ?, 
          international_transfers = ?, 
          policy_changes = ?,
          contact_email = ?,
          contact_phone = ?,
          contact_address = ?,
          updated_at = NOW()
        WHERE id = ?`,
        [
          introduction,
          information_collection,
          information_usage,
          information_sharing,
          data_security,
          user_rights,
          cookies,
          children_privacy,
          international_transfers,
          policy_changes,
          contact_email,
          contact_phone,
          contact_address,
          existing[0].id
        ]
      );
    } else {
      // Insert new
      await pool.query(
        `INSERT INTO privacy_policy (
          introduction, information_collection, information_usage, 
          information_sharing, data_security, user_rights, 
          cookies, children_privacy, international_transfers, 
          policy_changes, contact_email, contact_phone, contact_address
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          introduction,
          information_collection,
          information_usage,
          information_sharing,
          data_security,
          user_rights,
          cookies,
          children_privacy,
          international_transfers,
          policy_changes,
          contact_email,
          contact_phone,
          contact_address
        ]
      );
    }

    res.json({ success: true, message: 'Privacy Policy updated successfully' });
  } catch (error) {
    console.error('Error updating privacy policy:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update Terms of Use
router.put('/legal-pages/terms', async (req, res) => {
  try {
    const {
      agreement,
      use_license,
      account_registration,
      products_services,
      pricing_availability,
      orders_payment,
      shipping_delivery,
      returns_refunds,
      user_conduct,
      intellectual_property,
      disclaimer,
      liability_limitation,
      indemnification,
      third_party_links,
      termination,
      governing_law,
      changes_to_terms,
      contact_email,
      contact_phone,
      contact_address
    } = req.body;

    const [existing] = await pool.query('SELECT id FROM terms_of_use LIMIT 1');

    if (existing.length > 0) {
      // Update existing
      await pool.query(
        `UPDATE terms_of_use SET 
          agreement = ?, 
          use_license = ?, 
          account_registration = ?, 
          products_services = ?, 
          pricing_availability = ?, 
          orders_payment = ?, 
          shipping_delivery = ?, 
          returns_refunds = ?, 
          user_conduct = ?, 
          intellectual_property = ?, 
          disclaimer = ?, 
          liability_limitation = ?, 
          indemnification = ?, 
          third_party_links = ?, 
          termination = ?, 
          governing_law = ?, 
          changes_to_terms = ?,
          contact_email = ?,
          contact_phone = ?,
          contact_address = ?,
          updated_at = NOW()
        WHERE id = ?`,
        [
          agreement,
          use_license,
          account_registration,
          products_services,
          pricing_availability,
          orders_payment,
          shipping_delivery,
          returns_refunds,
          user_conduct,
          intellectual_property,
          disclaimer,
          liability_limitation,
          indemnification,
          third_party_links,
          termination,
          governing_law,
          changes_to_terms,
          contact_email,
          contact_phone,
          contact_address,
          existing[0].id
        ]
      );
    } else {
      // Insert new
      await pool.query(
        `INSERT INTO terms_of_use (
          agreement, use_license, account_registration, products_services, 
          pricing_availability, orders_payment, shipping_delivery, returns_refunds, 
          user_conduct, intellectual_property, disclaimer, liability_limitation, 
          indemnification, third_party_links, termination, governing_law, 
          changes_to_terms, contact_email, contact_phone, contact_address
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          agreement,
          use_license,
          account_registration,
          products_services,
          pricing_availability,
          orders_payment,
          shipping_delivery,
          returns_refunds,
          user_conduct,
          intellectual_property,
          disclaimer,
          liability_limitation,
          indemnification,
          third_party_links,
          termination,
          governing_law,
          changes_to_terms,
          contact_email,
          contact_phone,
          contact_address
        ]
      );
    }

    res.json({ success: true, message: 'Terms of Use updated successfully' });
  } catch (error) {
    console.error('Error updating terms of use:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update Cookie Settings
router.put('/legal-pages/cookies', async (req, res) => {
  try {
    const {
      introduction,
      necessary_desc,
      functional_desc,
      analytics_desc,
      marketing_desc,
      browser_control,
      third_party,
      policy_updates,
      contact_email,
      contact_phone
    } = req.body;

    const [existing] = await pool.query('SELECT id FROM cookie_settings LIMIT 1');

    if (existing.length > 0) {
      // Update existing
      await pool.query(
        `UPDATE cookie_settings SET 
          introduction = ?, 
          necessary_desc = ?, 
          functional_desc = ?, 
          analytics_desc = ?, 
          marketing_desc = ?, 
          browser_control = ?, 
          third_party = ?, 
          policy_updates = ?,
          contact_email = ?,
          contact_phone = ?,
          updated_at = NOW()
        WHERE id = ?`,
        [
          introduction,
          necessary_desc,
          functional_desc,
          analytics_desc,
          marketing_desc,
          browser_control,
          third_party,
          policy_updates,
          contact_email,
          contact_phone,
          existing[0].id
        ]
      );
    } else {
      // Insert new
      await pool.query(
        `INSERT INTO cookie_settings (
          introduction, necessary_desc, functional_desc, analytics_desc, 
          marketing_desc, browser_control, third_party, policy_updates,
          contact_email, contact_phone
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          introduction,
          necessary_desc,
          functional_desc,
          analytics_desc,
          marketing_desc,
          browser_control,
          third_party,
          policy_updates,
          contact_email,
          contact_phone
        ]
      );
    }

    res.json({ success: true, message: 'Cookie Settings updated successfully' });
  } catch (error) {
    console.error('Error updating cookie settings:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
