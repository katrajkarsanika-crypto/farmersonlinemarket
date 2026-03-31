const pool = require('../config/db');

exports.placeOrder = async (req, res, next) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const { shipping_address } = req.body;

    // Get cart items
    const [cartItems] = await connection.query(`
      SELECT c.*, p.price, p.stock_quantity
      FROM cart c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ?
    `, [req.user.id]);

    if (cartItems.length === 0) {
      await connection.rollback();
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Calculate total and check stock
    let total_amount = 0;
    for (let item of cartItems) {
      if (item.stock_quantity < item.quantity) {
        throw new Error(`Not enough stock for product ID ${item.product_id}`);
      }
      total_amount += item.price * item.quantity;
    }

    // Create order
    const [orderResult] = await connection.query(
      'INSERT INTO orders (buyer_id, total_amount, shipping_address) VALUES (?, ?, ?)',
      [req.user.id, total_amount, shipping_address]
    );
    const orderId = orderResult.insertId;

    // Insert order items and update stock
    for (let item of cartItems) {
      await connection.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );

      await connection.query(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    // Clear cart
    await connection.query('DELETE FROM cart WHERE user_id = ?', [req.user.id]);

    await connection.commit();
    res.status(201).json({ message: 'Order placed successfully', orderId });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const [orders] = await pool.query('SELECT * FROM orders WHERE buyer_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

exports.getFarmerOrders = async (req, res, next) => {
  try {
    const [orders] = await pool.query(`
      SELECT DISTINCT o.* 
      FROM orders o
      JOIN order_items oi ON o.id = oi.order_id
      JOIN products p ON oi.product_id = p.id
      WHERE p.farmer_id = ?
      ORDER BY o.created_at DESC
    `, [req.user.id]);
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Order status updated' });
  } catch (error) {
    next(error);
  }
};
