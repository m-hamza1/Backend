import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// Utility function for fuzzy search scoring
const calculateSimilarity = (str1, str2) => {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) return 1.0;
  
  const editDistance = levenshteinDistance(longer.toLowerCase(), shorter.toLowerCase());
  return (longer.length - editDistance) / longer.length;
};

// Levenshtein distance for spell correction
const levenshteinDistance = (str1, str2) => {
  const matrix = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
};

// @route   GET /api/search/suggestions
// @desc    Get search suggestions as user types
// @access  Public
router.get('/suggestions', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.json({ success: true, suggestions: [] });
    }

    const searchTerm = q.toLowerCase().trim();
    
    // Get product names and categories for suggestions
    const [suggestions] = await pool.query(`
      SELECT DISTINCT 
        p.name as product_name,
        c.name as category_name,
        p.id,
        p.image,
        p.price
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = true 
      AND (
        LOWER(p.name) LIKE ? OR 
        LOWER(p.description) LIKE ? OR 
        LOWER(c.name) LIKE ?
      )
      ORDER BY 
        CASE 
          WHEN LOWER(p.name) LIKE ? THEN 1
          WHEN LOWER(p.name) LIKE ? THEN 2
          WHEN LOWER(c.name) LIKE ? THEN 3
          ELSE 4
        END,
        p.name
      LIMIT 10
    `, [
      `%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`,
      `${searchTerm}%`, `%${searchTerm}%`, `${searchTerm}%`
    ]);

    // Format suggestions
    const formattedSuggestions = suggestions.map(item => ({
      id: item.id,
      text: item.product_name,
      category: item.category_name,
      image: item.image,
      price: parseFloat(item.price),
      type: 'product'
    }));

    // Add category suggestions
    const [categorySuggestions] = await pool.query(`
      SELECT DISTINCT name, slug
      FROM categories
      WHERE LOWER(name) LIKE ?
      LIMIT 3
    `, [`%${searchTerm}%`]);

    const categoryFormatted = categorySuggestions.map(cat => ({
      text: cat.name,
      slug: cat.slug,
      type: 'category'
    }));

    res.json({
      success: true,
      suggestions: [...formattedSuggestions, ...categoryFormatted]
    });

  } catch (error) {
    console.error('Search suggestions error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/search
// @desc    Advanced product search with fuzzy matching
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { q, category, minPrice, maxPrice, sortBy = 'relevance', limit = 20 } = req.query;
    
    if (!q || q.length < 1) {
      return res.json({ success: true, products: [], searchTerm: '', suggestions: [] });
    }

    const searchTerm = q.toLowerCase().trim();
    const searchWords = searchTerm.split(' ').filter(word => word.length > 0);

    let query = `
      SELECT 
        p.*,
        c.name as category_name,
        c.slug as category_slug,
        (
          CASE 
            WHEN LOWER(p.name) = ? THEN 100
            WHEN LOWER(p.name) LIKE ? THEN 90
            WHEN LOWER(p.name) LIKE ? THEN 80
            WHEN LOWER(p.description) LIKE ? THEN 70
            WHEN LOWER(c.name) LIKE ? THEN 60
            ELSE 0
          END
        ) as relevance_score
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = true
    `;

    const params = [
      searchTerm,
      `${searchTerm}%`,
      `%${searchTerm}%`,
      `%${searchTerm}%`,
      `%${searchTerm}%`
    ];

    // Build complex search conditions for multiple words
    const searchConditions = [];
    searchWords.forEach(word => {
      searchConditions.push(`
        (LOWER(p.name) LIKE ? OR 
         LOWER(p.description) LIKE ? OR 
         LOWER(c.name) LIKE ?)
      `);
      params.push(`%${word}%`, `%${word}%`, `%${word}%`);
    });

    if (searchConditions.length > 0) {
      query += ` AND (${searchConditions.join(' AND ')})`;
    }

    // Add filters
    if (category) {
      query += ' AND c.slug = ?';
      params.push(category);
    }

    if (minPrice) {
      query += ' AND p.price >= ?';
      params.push(parseFloat(minPrice));
    }

    if (maxPrice) {
      query += ' AND p.price <= ?';
      params.push(parseFloat(maxPrice));
    }

    // Add sorting
    switch (sortBy) {
      case 'price-low':
        query += ' ORDER BY p.price ASC';
        break;
      case 'price-high':
        query += ' ORDER BY p.price DESC';
        break;
      case 'name':
        query += ' ORDER BY p.name ASC';
        break;
      case 'newest':
        query += ' ORDER BY p.created_at DESC';
        break;
      default: // relevance
        query += ' ORDER BY relevance_score DESC, p.name ASC';
    }

    query += ' LIMIT ?';
    params.push(parseInt(limit));

    const [products] = await pool.query(query, params);

    // Calculate fuzzy match scores for better results
    const productsWithScores = products.map(product => {
      let fuzzyScore = 0;
      
      // Calculate similarity scores
      const nameScore = calculateSimilarity(searchTerm, product.name.toLowerCase()) * 0.6;
      const descScore = calculateSimilarity(searchTerm, (product.description || '').toLowerCase()) * 0.3;
      const categoryScore = calculateSimilarity(searchTerm, (product.category_name || '').toLowerCase()) * 0.1;
      
      fuzzyScore = nameScore + descScore + categoryScore;
      
      return {
        ...product,
        fuzzy_score: fuzzyScore,
        price: parseFloat(product.price),
        original_price: product.original_price ? parseFloat(product.original_price) : null
      };
    });

    // Sort by fuzzy score if using relevance
    if (sortBy === 'relevance') {
      productsWithScores.sort((a, b) => b.fuzzy_score - a.fuzzy_score);
    }

    // Generate spell correction suggestions
    const suggestions = await generateSpellingSuggestions(searchTerm);

    res.json({
      success: true,
      products: productsWithScores,
      searchTerm: q,
      resultsCount: productsWithScores.length,
      suggestions: suggestions,
      filters: {
        categories: await getSearchCategories(),
        priceRange: await getPriceRange()
      }
    });

  } catch (error) {
    console.error('Advanced search error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Helper function to generate spelling suggestions
const generateSpellingSuggestions = async (searchTerm) => {
  try {
    const [words] = await pool.query(`
      SELECT DISTINCT 
        LOWER(name) as word,
        COUNT(*) as frequency
      FROM products 
      WHERE is_active = true
      GROUP BY LOWER(name)
      HAVING frequency > 0
      ORDER BY frequency DESC
      LIMIT 100
    `);

    const suggestions = words
      .map(item => ({
        word: item.word,
        similarity: calculateSimilarity(searchTerm.toLowerCase(), item.word),
        frequency: item.frequency
      }))
      .filter(item => item.similarity > 0.4 && item.similarity < 0.9)
      .sort((a, b) => (b.similarity * b.frequency) - (a.similarity * a.frequency))
      .slice(0, 3)
      .map(item => item.word);

    return suggestions;
  } catch (error) {
    console.error('Spelling suggestions error:', error);
    return [];
  }
};

// Helper function to get categories for search filters
const getSearchCategories = async () => {
  try {
    const [categories] = await pool.query(`
      SELECT c.name, c.slug, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON c.id = p.category_id AND p.is_active = true
      GROUP BY c.id, c.name, c.slug
      HAVING product_count > 0
      ORDER BY c.name
    `);
    return categories;
  } catch (error) {
    return [];
  }
};

// Helper function to get price range
const getPriceRange = async () => {
  try {
    const [priceRange] = await pool.query(`
      SELECT 
        MIN(price) as min_price,
        MAX(price) as max_price
      FROM products 
      WHERE is_active = true
    `);
    return priceRange[0] || { min_price: 0, max_price: 1000 };
  } catch (error) {
    return { min_price: 0, max_price: 1000 };
  }
};

export default router;