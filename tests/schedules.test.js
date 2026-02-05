const { expect } = require('chai');
const TestHelpers = require('./helpers/testHelpers');

describe('Gym Session Scheduler API', () => {
  beforeEach(async () => {
    await TestHelpers.clearAllSchedules();
  });

  afterEach(async () => {
    await TestHelpers.clearAllSchedules();
  });

  describe('Validation Tests', () => {
    it('should reject schedule with invalid session type', async () => {
      const invalidSchedule = TestHelpers.generateInvalidSchedule('sessionType');
      
      const response = await TestHelpers.createSchedule(invalidSchedule);
      
      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('error');
      expect(response.body).to.have.property('errors');
      expect(response.body.errors).to.be.an('array');
      expect(response.body.errors.some(error => 
        error.includes('sessionType must be one of')
      )).to.be.true;
    });
  });

  describe('CRUD Operations', () => {
    it('should create, read, update, and delete a schedule successfully', async () => {
      const scheduleData = TestHelpers.generateValidSchedule();
      
      // Create
      const createResponse = await TestHelpers.createSchedule(scheduleData);
      expect(createResponse.status).to.equal(201);
      expect(createResponse.body).to.have.property('data');
      expect(createResponse.body.data).to.have.property('id');
      
      const scheduleId = createResponse.body.data.id;
      
      // Read
      const readResponse = await TestHelpers.getSchedule(scheduleId);
      expect(readResponse.status).to.equal(200);
      expect(readResponse.body.data.memberName).to.equal(scheduleData.memberName);
      
      // Update
      const updateData = { memberName: 'Updated Member Name' };
      const updateResponse = await TestHelpers.updateSchedule(scheduleId, updateData);
      expect(updateResponse.status).to.equal(200);
      expect(updateResponse.body.data.memberName).to.equal('Updated Member Name');
      
      // Delete
      const deleteResponse = await TestHelpers.deleteSchedule(scheduleId);
      expect(deleteResponse.status).to.equal(200);
      expect(deleteResponse.body).to.have.property('message');
      expect(deleteResponse.body.message).to.equal('Deleted successfully');
    });
  });

  describe('Not Found Tests', () => {
    it('should return 404 when getting non-existent schedule', async () => {
      const nonExistentId = 'non-existent-id-12345';
      
      const response = await TestHelpers.getSchedule(nonExistentId);
      
      expect(response.status).to.equal(404);
      expect(response.body).to.have.property('error');
      expect(response.body.error).to.equal('Resource not found');
    });
  });

  describe('Edge Cases', () => {
    it('should handle minimum and maximum duration values correctly', async () => {
      // Test minimum duration (15 minutes)
      const minDurationSchedule = TestHelpers.generateValidSchedule({
        duration: 15,
        startTime: '2024-03-15T10:00:00.000Z',
        endTime: '2024-03-15T10:15:00.000Z'
      });
      
      const minResponse = await TestHelpers.createSchedule(minDurationSchedule);
      expect(minResponse.status).to.equal(201);
      expect(minResponse.body.data.duration).to.equal(15);
      
      // Test maximum duration (180 minutes)
      const maxDurationSchedule = TestHelpers.generateValidSchedule({
        duration: 180,
        startTime: '2024-03-15T14:00:00.000Z',
        endTime: '2024-03-15T17:00:00.000Z',
        memberId: 'member-002'
      });
      
      const maxResponse = await TestHelpers.createSchedule(maxDurationSchedule);
      expect(maxResponse.status).to.equal(201);
      expect(maxResponse.body.data.duration).to.equal(180);
    });
  });

  describe('Business Rules', () => {
    it('should prevent scheduling conflicts for the same member', async () => {
      const firstSchedule = TestHelpers.generateValidSchedule({
        memberId: 'conflict-member',
        startTime: '2024-03-15T10:00:00.000Z',
        endTime: '2024-03-15T11:00:00.000Z'
      });
      
      // Create first schedule
      const firstResponse = await TestHelpers.createSchedule(firstSchedule);
      expect(firstResponse.status).to.equal(201);
      
      // Try to create overlapping schedule for same member
      const conflictingSchedule = TestHelpers.generateValidSchedule({
        memberId: 'conflict-member',
        startTime: '2024-03-15T10:30:00.000Z',
        endTime: '2024-03-15T11:30:00.000Z'
      });
      
      const conflictResponse = await TestHelpers.createSchedule(conflictingSchedule);
      expect(conflictResponse.status).to.equal(400);
      expect(conflictResponse.body).to.have.property('error');
      expect(conflictResponse.body.error).to.include('conflict');
    });
  });
});