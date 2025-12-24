const express = require('express');
const router = express.Router();
const { getIssues, createIssue, updateIssueStatus } = require('../controllers/issueController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getIssues)
    .post(protect, createIssue);

router.route('/:id')
    .patch(protect, admin, updateIssueStatus);

module.exports = router;
