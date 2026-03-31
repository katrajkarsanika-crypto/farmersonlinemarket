const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');
const upload = require('../middleware/upload.middleware');

// Public routes
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// Protected Farmer Routes
router.post('/', authMiddleware, roleMiddleware(['farmer']), upload.single('image'), productController.createProduct);
router.get('/farmer/my-products', authMiddleware, roleMiddleware(['farmer']), productController.getMyProducts);
router.put('/:id', authMiddleware, roleMiddleware(['farmer']), upload.single('image'), productController.updateProduct);
router.delete('/:id', authMiddleware, roleMiddleware(['farmer']), productController.deleteProduct);

module.exports = router;
