const express = require('express');

const chatController = require('../controllers/chat.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();


router.use(authController.protect, authController.restrictTo('user', 'supplier'));

router.get('/', chatController.getConversations);
router.get('/:conversationId/messages', chatController.getMessages);
router.post('/message', chatController.sendMessage);

module.exports = router;