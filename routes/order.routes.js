const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const authMiddleware = require('../middleware/auth.middleware');
const roleMiddleware = require('../middleware/role.middleware');

router.use(authMiddleware);

// Buyer Routes
router.post('/', roleMiddleware(['buyer']), orderController.placeOrder);
router.get('/my-orders', roleMiddleware(['buyer']), orderController.getMyOrders);

// Farmer Routes
router.get('/farmer-orders', roleMiddleware(['farmer']), orderController.getFarmerOrders);
router.put('/:id/status', roleMiddleware(['farmer']), orderController.updateOrderStatus);

module.exports = router;
