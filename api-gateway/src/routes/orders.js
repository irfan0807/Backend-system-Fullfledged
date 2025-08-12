const express = require('express');
const OrderClient = require('../clients/orderClient');
const logger = require('../utils/logger');

const router = express.Router();

// Get all orders
router.get('/', async (req, res) => {
  try {
    const { user_id, page = 1, limit = 10 } = req.query;
    const result = await OrderClient.listOrders(user_id, parseInt(page), parseInt(limit));
    
    res.json({
      success: true,
      data: result.orders,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total
      }
    });
  } catch (error) {
    logger.error('Error listing orders:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch orders'
    });
  }
});

// Get order by ID
router.get('/:id', async (req, res) => {
  try {
    const order = await OrderClient.getOrder(req.params.id);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    logger.error('Error getting order:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch order'
    });
  }
});

// Create order
router.post('/', async (req, res) => {
  try {
    const { user_id, items } = req.body;
    
    if (!user_id || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'user_id and items array are required'
      });
    }

    const result = await OrderClient.createOrder(user_id, items);
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.message
      });
    }

    res.status(201).json({
      success: true,
      data: result.order,
      message: 'Order created successfully'
    });
  } catch (error) {
    logger.error('Error creating order:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create order'
    });
  }
});

// Update order status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Status is required'
      });
    }

    const result = await OrderClient.updateOrderStatus(req.params.id, status);
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: result.message
      });
    }

    res.json({
      success: true,
      data: result.order,
      message: 'Order status updated successfully'
    });
  } catch (error) {
    logger.error('Error updating order status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update order status'
    });
  }
});

module.exports = router;