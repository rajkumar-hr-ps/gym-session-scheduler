class TimeValidator {
  isValidDateTime(dateTimeString) {
    if (!dateTimeString || typeof dateTimeString !== 'string') {
      return false;
    }

    const date = new Date(dateTimeString);
    return !isNaN(date.getTime()) && dateTimeString.includes('T');
  }

  hasOverlap(start1, end1, start2, end2) {
    const overlapMinutes = this.getOverlapMinutes(start1, end1, start2, end2);
    return overlapMinutes > 15;
  }

  getOverlapMinutes(start1, end1, start2, end2) {
    const overlapStart = new Date(Math.max(start1.getTime(), start2.getTime()));
    const overlapEnd = new Date(Math.min(end1.getTime(), end2.getTime()));
    
    if (overlapStart >= overlapEnd) {
      return 0;
    }
    
    return Math.floor((overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 60));
  }

  isBackToBack(end1, start2) {
    const timeDiff = Math.abs(start2.getTime() - end1.getTime());
    const minutesDiff = timeDiff / (1000 * 60);
    return minutesDiff <= 15;
  }

  addMinutes(date, minutes) {
    return new Date(date.getTime() + minutes * 60000);
  }

  subtractMinutes(date, minutes) {
    return new Date(date.getTime() - minutes * 60000);
  }

  formatDateTime(date) {
    return date.toISOString();
  }

  parseDateTime(dateTimeString) {
    return new Date(dateTimeString);
  }

  getDurationMinutes(startTime, endTime) {
    const start = new Date(startTime);
    const end = new Date(endTime);
    return Math.floor((end.getTime() - start.getTime()) / (1000 * 60));
  }
}

module.exports = new TimeValidator();