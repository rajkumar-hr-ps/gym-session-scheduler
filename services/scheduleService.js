const { v4: uuidv4 } = require('uuid');
const timeValidator = require('../utils/timeValidator');

let schedules = [];

class ScheduleService {
  async createSchedule(scheduleData) {
    const conflicts = await this.checkConflicts(
      scheduleData.memberId, 
      scheduleData.startTime, 
      scheduleData.endTime
    );

    if (conflicts.length > 0) {
      throw new Error('Schedule conflict detected: Member has overlapping sessions');
    }

    const schedule = {
      id: uuidv4(),
      ...scheduleData,
      currentBookings: scheduleData.currentBookings || 1,
      status: scheduleData.status || 'scheduled',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    schedules.push(schedule);
    return schedule;
  }

  async getAllSchedules() {
    return [...schedules];
  }

  async getScheduleById(id) {
    return schedules.find(schedule => schedule.id === id) || null;
  }

  async updateSchedule(id, updateData) {
    const scheduleIndex = schedules.findIndex(schedule => schedule.id === id);
    if (scheduleIndex === -1) {
      return null;
    }

    const existingSchedule = schedules[scheduleIndex];
    const updatedSchedule = { ...existingSchedule, ...updateData };

    if (updateData.startTime || updateData.endTime || updateData.memberId) {
      const memberId = updateData.memberId || existingSchedule.memberId;
      const startTime = updateData.startTime || existingSchedule.startTime;
      const endTime = updateData.endTime || existingSchedule.endTime;

      const conflicts = await this.checkConflicts(memberId, startTime, endTime, id);
      if (conflicts.length > 0) {
        throw new Error('Schedule conflict detected: Member has overlapping sessions');
      }
    }

    updatedSchedule.updatedAt = new Date().toISOString();
    schedules[scheduleIndex] = updatedSchedule;
    return updatedSchedule;
  }

  async deleteSchedule(id) {
    const scheduleIndex = schedules.findIndex(schedule => schedule.id === id);
    if (scheduleIndex === -1) {
      return false;
    }

    schedules.splice(scheduleIndex, 1);
    return true;
  }

  async getSchedulesByMember(memberId) {
    return schedules.filter(schedule => schedule.memberId === memberId);
  }

  async checkConflicts(memberId, startTime, endTime, excludeId = null) {
    const memberSchedules = schedules.filter(schedule => 
      schedule.memberId === memberId && 
      schedule.status !== 'cancelled' &&
      (excludeId === null || schedule.id !== excludeId)
    );

    const newStart = new Date(startTime);
    const newEnd = new Date(endTime);
    const conflicts = [];

    for (const schedule of memberSchedules) {
      const existingStart = new Date(schedule.startTime);
      const existingEnd = new Date(schedule.endTime);

      if (timeValidator.hasOverlap(newStart, newEnd, existingStart, existingEnd)) {
        conflicts.push({
          conflictingSchedule: schedule,
          overlapMinutes: timeValidator.getOverlapMinutes(newStart, newEnd, existingStart, existingEnd)
        });
      }
    }

    return conflicts;
  }

  async resetData() {
    schedules = [];
  }
}

module.exports = new ScheduleService();