const pool = require('../config/db');

exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, stock_quantity } = req.body;
    let imageUrl = null;
    
    if (req.file) {
      imageUrl = '/uploads/' + req.file.filename;
    }

    const [result] = await pool.query(
      'INSERT INTO products (farmer_id, name, description, price, category, stock_quantity, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, name, description, price, category, stock_quantity || 0, imageUrl]
    );

    res.status(201).json({ message: 'Product created successfully', productId: result.insertId });
  } catch (error) {
    next(error);
  }
};

exports.getAllProducts = async (req, res, next) => {
  try {
    const [products] = await pool.query(`
      SELECT p.*, u.name as farmer_name 
      FROM products p 
      JOIN users u ON p.farmer_id = u.id
      ORDER BY p.created_at DESC
    `);
    res.json(products);
  } catch (error) {
    next(error);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    const [products] = await pool.query(`
      SELECT p.*, u.name as farmer_name 
      FROM products p 
      JOIN users u ON p.farmer_id = u.id 
      WHERE p.id = ?
    `, [req.params.id]);

    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    res.json(products[0]);
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, stock_quantity } = req.body;
    
    // Check if product exists and belongs to the farmer
    const [products] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    
    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (products[0].farmer_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }

    let imageUrl = products[0].image_url;
    if (req.file) {
      imageUrl = '/uploads/' + req.file.filename;
    }

    await pool.query(
      'UPDATE products SET name=?, description=?, price=?, category=?, stock_quantity=?, image_url=? WHERE id=?',
      [name, description, price, category, stock_quantity, imageUrl, req.params.id]
    );

    res.json({ message: 'Product updated successfully' });
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const [products] = await pool.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    
    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (products[0].farmer_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this product' });
    }

    await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.getMyProducts = async (req, res, next) => {
  try {
    const [products] = await pool.query('SELECT * FROM products WHERE farmer_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json(products);
  } catch (error) {
    next(error);
  }
};
