const request = require('supertest');
const app = require('../../server');

class TestHelpers {
  static generateValidSchedule(overrides = {}) {
    const baseSchedule = {
      memberId: 'member-001',
      memberName: 'John Doe',
      trainerId: 'trainer-001', 
      trainerName: 'Jane Smith',
      sessionType: 'personal-training',
      startTime: '2024-03-15T10:00:00.000Z',
      endTime: '2024-03-15T11:00:00.000Z',
      duration: 60,
      capacity: 5,
      currentBookings: 1,
      status: 'scheduled',
      notes: 'Regular training session'
    };
    return { ...baseSchedule, ...overrides };
  }

  static generateInvalidSchedule(invalidField) {
    const base = this.generateValidSchedule();
    
    switch (invalidField) {
      case 'memberId':
        return { ...base, memberId: null };
      case 'sessionType':
        return { ...base, sessionType: 'invalid-type' };
      case 'duration':
        return { ...base, duration: 200 };
      case 'capacity':
        return { ...base, capacity: 25 };
      case 'timeOrder':
        return { ...base, startTime: '2024-03-15T11:00:00.000Z', endTime: '2024-03-15T10:00:00.000Z' };
      default:
        return base;
    }
  }

  static async createSchedule(scheduleData) {
    const response = await request(app)
      .post('/api/schedules')
      .send(scheduleData);
    return response;
  }

  static async getSchedule(id) {
    const response = await request(app)
      .get(`/api/schedules/${id}`);
    return response;
  }

  static async getAllSchedules() {
    const response = await request(app)
      .get('/api/schedules');
    return response;
  }

  static async updateSchedule(id, updateData) {
    const response = await request(app)
      .put(`/api/schedules/${id}`)
      .send(updateData);
    return response;
  }

  static async deleteSchedule(id) {
    const response = await request(app)
      .delete(`/api/schedules/${id}`);
    return response;
  }

  static async clearAllSchedules() {
    const scheduleService = require('../../services/scheduleService');
    const schedules = await scheduleService.getAllSchedules();
    for (const schedule of schedules) {
      await scheduleService.deleteSchedule(schedule.id);
    }
  }

  static generateFutureDateTime(hoursFromNow = 1) {
    const date = new Date();
    date.setHours(date.getHours() + hoursFromNow);
    return date.toISOString();
  }

  static generateTimeRange(startHoursFromNow = 1, durationMinutes = 60) {
    const startTime = this.generateFutureDateTime(startHoursFromNow);
    const endTime = new Date(new Date(startTime).getTime() + durationMinutes * 60000).toISOString();
    return { startTime, endTime };
  }
}

module.exports = TestHelpers;