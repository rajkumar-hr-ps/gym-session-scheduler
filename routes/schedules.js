const express = require('express');
const { validateSchedule, validateScheduleUpdate } = require('../middleware/validation');
const scheduleService = require('../services/scheduleService');

const router = express.Router();

router.post('/', validateSchedule, async (req, res) => {
  try {
    const schedule = await scheduleService.createSchedule(req.body);
    res.status(201).json({ data: schedule });
  } catch (error) {
    if (error.message.includes('conflict') || error.message.includes('overlap')) {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to create schedule' });
  }
});

router.get('/', async (req, res) => {
  try {
    const schedules = await scheduleService.getAllSchedules();
    res.json({ data: schedules });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve schedules' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const schedule = await scheduleService.getScheduleById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    res.json({ data: schedule });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve schedule' });
  }
});

router.put('/:id', validateScheduleUpdate, async (req, res) => {
  try {
    const schedule = await scheduleService.updateSchedule(req.params.id, req.body);
    if (!schedule) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    res.json({ data: schedule });
  } catch (error) {
    if (error.message.includes('conflict') || error.message.includes('overlap')) {
      return res.status(400).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to update schedule' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await scheduleService.deleteSchedule(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete schedule' });
  }
});

router.get('/member/:memberId', async (req, res) => {
  try {
    const schedules = await scheduleService.getSchedulesByMember(req.params.memberId);
    res.json({ data: schedules });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve member schedules' });
  }
});

router.get('/conflicts/:memberId', async (req, res) => {
  try {
    const { startTime, endTime } = req.query;
    if (!startTime || !endTime) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        errors: ['startTime and endTime query parameters are required'] 
      });
    }
    
    const conflicts = await scheduleService.checkConflicts(req.params.memberId, startTime, endTime);
    res.json({ data: conflicts });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check conflicts' });
  }
});

module.exports = router;