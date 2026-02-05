const timeValidator = require('../utils/timeValidator');

const validateSchedule = (req, res, next) => {
  const { memberId, memberName, trainerId, trainerName, sessionType, startTime, endTime, duration, capacity } = req.body;
  const errors = [];

  if (!memberId || typeof memberId !== 'string') {
    errors.push('memberId is required and must be a string');
  }

  if (!memberName || typeof memberName !== 'string') {
    errors.push('memberName is required and must be a string');
  }

  if (!trainerId || typeof trainerId !== 'string') {
    errors.push('trainerId is required and must be a string');
  }

  if (!trainerName || typeof trainerName !== 'string') {
    errors.push('trainerName is required and must be a string');
  }

  const validSessionTypes = ['personal-training', 'group-fitness', 'yoga', 'cardio', 'strength-training'];
  if (!sessionType || !validSessionTypes.includes(sessionType)) {
    errors.push('sessionType must be one of: ' + validSessionTypes.join(', '));
  }

  if (!startTime || !timeValidator.isValidDateTime(startTime)) {
    errors.push('startTime is required and must be a valid ISO datetime');
  }

  if (!endTime || !timeValidator.isValidDateTime(endTime)) {
    errors.push('endTime is required and must be a valid ISO datetime');
  }

  if (startTime && endTime && timeValidator.isValidDateTime(startTime) && timeValidator.isValidDateTime(endTime)) {
    if (new Date(startTime) >= new Date(endTime)) {
      errors.push('startTime must be before endTime');
    }
  }

  if (duration === undefined || typeof duration !== 'number' || duration < 15 || duration > 180) {
    errors.push('duration is required and must be between 15 and 180 minutes');
  }

  if (capacity === undefined || typeof capacity !== 'number' || capacity < 1 || capacity > 20) {
    errors.push('capacity is required and must be between 1 and 20');
  }

  if (req.body.notes && typeof req.body.notes !== 'string') {
    errors.push('notes must be a string');
  }

  if (req.body.notes && req.body.notes.length > 500) {
    errors.push('notes must not exceed 500 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', errors });
  }

  next();
};

const validateScheduleUpdate = (req, res, next) => {
  const errors = [];
  const { memberId, memberName, trainerId, trainerName, sessionType, startTime, endTime, duration, capacity, status } = req.body;

  if (memberId !== undefined && (typeof memberId !== 'string' || !memberId)) {
    errors.push('memberId must be a non-empty string');
  }

  if (memberName !== undefined && (typeof memberName !== 'string' || !memberName)) {
    errors.push('memberName must be a non-empty string');
  }

  if (trainerId !== undefined && (typeof trainerId !== 'string' || !trainerId)) {
    errors.push('trainerId must be a non-empty string');
  }

  if (trainerName !== undefined && (typeof trainerName !== 'string' || !trainerName)) {
    errors.push('trainerName must be a non-empty string');
  }

  const validSessionTypes = ['personal-training', 'group-fitness', 'yoga', 'cardio', 'strength-training'];
  if (sessionType !== undefined && !validSessionTypes.includes(sessionType)) {
    errors.push('sessionType must be one of: ' + validSessionTypes.join(', '));
  }

  if (startTime !== undefined && !timeValidator.isValidDateTime(startTime)) {
    errors.push('startTime must be a valid ISO datetime');
  }

  if (endTime !== undefined && !timeValidator.isValidDateTime(endTime)) {
    errors.push('endTime must be a valid ISO datetime');
  }

  if (startTime !== undefined && endTime !== undefined && 
      timeValidator.isValidDateTime(startTime) && timeValidator.isValidDateTime(endTime)) {
    if (new Date(startTime) >= new Date(endTime)) {
      errors.push('startTime must be before endTime');
    }
  }

  if (duration !== undefined && (typeof duration !== 'number' || duration < 15 || duration > 180)) {
    errors.push('duration must be between 15 and 180 minutes');
  }

  if (capacity !== undefined && (typeof capacity !== 'number' || capacity < 1 || capacity > 20)) {
    errors.push('capacity must be between 1 and 20');
  }

  const validStatuses = ['scheduled', 'in-progress', 'completed', 'cancelled'];
  if (status !== undefined && !validStatuses.includes(status)) {
    errors.push('status must be one of: ' + validStatuses.join(', '));
  }

  if (req.body.notes !== undefined && typeof req.body.notes !== 'string') {
    errors.push('notes must be a string');
  }

  if (req.body.notes && req.body.notes.length > 500) {
    errors.push('notes must not exceed 500 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', errors });
  }

  next();
};

module.exports = {
  validateSchedule,
  validateScheduleUpdate
};