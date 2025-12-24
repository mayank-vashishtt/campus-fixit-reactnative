const Issue = require('../models/Issue');

// @desc    Get all issues (Admin sees all, Student sees theirs)
// @route   GET /api/issues
// @access  Private
const getIssues = async (req, res) => {
    try {
        let issues;
        if (req.user.role === 'admin') {
            issues = await Issue.find().populate('createdBy', 'name email').sort({ createdAt: -1 });
        } else {
            issues = await Issue.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
        }
        res.status(200).json(issues);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching issues', error: error.message });
    }
};

// @desc    Create an issue
// @route   POST /api/issues
// @access  Private (Student only usually, but generic private for now)
const createIssue = async (req, res) => {
    if (!req.body.title || !req.body.description || !req.body.category) {
        res.status(400).json({ message: 'Please include all required fields' });
        return;
    }

    try {
        const issue = await Issue.create({
            title: req.body.title,
            description: req.body.description,
            category: req.body.category,
            imageUrl: req.body.imageUrl, // Base64 or URL
            createdBy: req.user.id,
        });
        res.status(200).json(issue);
    } catch (error) {
        res.status(500).json({ message: 'Error creating issue', error: error.message });
    }
};

// @desc    Update issue status (Admin only)
// @route   PATCH /api/issues/:id
// @access  Private/Admin
const updateIssueStatus = async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id);

        if (!issue) {
            res.status(404).json({ message: 'Issue not found' });
            return;
        }

        // Only admin can update status
        if (req.user.role !== 'admin') {
            res.status(401).json({ message: 'User not authorized to update status' });
            return;
        }

        const updatedIssue = await Issue.findByIdAndUpdate(
            req.params.id,
            req.body, // Expect { status: '...', remarks: '...' }
            { new: true }
        );

        res.status(200).json(updatedIssue);
    } catch (error) {
        res.status(500).json({ message: 'Error updating issue', error: error.message });
    }
};

module.exports = {
    getIssues,
    createIssue,
    updateIssueStatus,
};
