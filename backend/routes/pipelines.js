const express = require('express');
const Pipeline = require('../models/Pipeline');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const { sendPipelineNotification } = require('../services/emailService');

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { businessName, email, phone, socialHandles, notes, industry, location, hasWebsite, needs } = req.body;

    if (!businessName) {
      return res.status(400).json({ message: 'Business name is required' });
    }

    if (!email && !phone && (!socialHandles || Object.keys(socialHandles).length === 0)) {
      return res.status(400).json({ message: 'At least one contact detail (email, phone, or social handles) is required' });
    }

    const pipeline = new Pipeline({
      recruiterId: req.userId,
      businessName,
      email: email || undefined,
      phone: phone || undefined,
      socialHandles: socialHandles || {},
      notes: notes || '',
      industry,
      location,
      hasWebsite: hasWebsite ?? false,
      needs
    });

    await pipeline.save();

    if (email) {
      const recruiter = await User.findById(req.userId);
      await sendPipelineNotification(email, businessName, recruiter.name);
    }

    res.status(201).json({
      message: 'Pipeline created successfully',
      pipeline
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    const pipelines = await Pipeline.find({ recruiterId: req.userId })
      .sort({ createdAt: -1 });

    res.json(pipelines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const pipeline = await Pipeline.findOne({
      _id: req.params.id,
      recruiterId: req.userId
    });

    if (!pipeline) {
      return res.status(404).json({ message: 'Pipeline not found' });
    }

    res.json(pipeline);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { status, notes, businessName, email, phone, socialHandles, industry, location, hasWebsite, needs } = req.body;

    const pipeline = await Pipeline.findOne({
      _id: req.params.id,
      recruiterId: req.userId
    });

    if (!pipeline) {
      return res.status(404).json({ message: 'Pipeline not found' });
    }

    if (status) pipeline.status = status;
    if (notes !== undefined) pipeline.notes = notes;
    if (businessName) pipeline.businessName = businessName;
    if (email !== undefined) pipeline.email = email;
    if (phone !== undefined) pipeline.phone = phone;
    if (socialHandles) pipeline.socialHandles = socialHandles;
    if (industry !== undefined) pipeline.industry = industry;
    if (location !== undefined) pipeline.location = location;
    if (hasWebsite !== undefined) pipeline.hasWebsite = hasWebsite;
    if (needs !== undefined) pipeline.needs = needs;
    pipeline.updatedAt = new Date();

    await pipeline.save();

    res.json({
      message: 'Pipeline updated successfully',
      pipeline
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const pipeline = await Pipeline.findOneAndDelete({
      _id: req.params.id,
      recruiterId: req.userId
    });

    if (!pipeline) {
      return res.status(404).json({ message: 'Pipeline not found' });
    }

    res.json({ message: 'Pipeline deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/stats/summary', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const total = await Pipeline.countDocuments({ recruiterId: userId });
    const byStatus = await Pipeline.aggregate([
      { $match: { recruiterId: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    const recentActivity = await Pipeline.find({ recruiterId: userId })
      .sort({ updatedAt: -1 })
      .limit(5)
      .select('businessName status updatedAt');

    res.json({ total, byStatus, recentActivity });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/stats/analytics', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    
    const industryBreakdown = await Pipeline.aggregate([
      { $match: { recruiterId: userId } },
      { $group: { _id: '$industry', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const websiteStatus = await Pipeline.aggregate([
      { $match: { recruiterId: userId } },
      { $group: { _id: '$hasWebsite', count: { $sum: 1 } } }
    ]);

    const timeline = await Pipeline.aggregate([
      { $match: { recruiterId: userId } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id": 1 } },
      { $limit: 30 }
    ]);

    res.json({ industryBreakdown, websiteStatus, timeline });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
