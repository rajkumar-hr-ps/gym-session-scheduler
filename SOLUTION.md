# Gym Session Scheduler - Solution Guide

## Challenge Summary

| Challenge ID | Type | File | Issue | Test Case |
|---|---|---|---|---|
| CHAL-001 | Bug | middleware/validation.js | Session type validation incomplete | should reject schedule with invalid session type |
| CHAL-002 | Bug | routes/schedules.js | Wrong status code for missing resource | should return 404 when getting non-existent schedule |
| CHAL-003 | Bug | services/scheduleService.js | Update not persisted to storage | should create, read, update, and delete a schedule successfully |
| CHAL-005 | Bug | utils/timeValidator.js | Incorrect overlap detection threshold | should prevent scheduling conflicts for the same member |
| CHAL-004 | Feature | utils/timeValidator.js | Duration validation stub | should handle minimum and maximum duration values correctly |

---

## Detailed Fixes

### CHAL-001: Session Type Validation Incomplete
**File:** `middleware/validation.js`

**Problem:** The validation only checks if `sessionType` exists but doesn't validate that it's one of the allowed values.

**Buggy Code:**
```javascript
const validSessionTypes = ['personal-training', 'group-fitness', 'yoga', 'cardio', 'strength-training'];
if (!sessionType) {
  errors.push('sessionType must be one of: ' + validSessionTypes.join(', '));
}
```

**Fixed Code:**
```javascript
const validSessionTypes = ['personal-training', 'group-fitness', 'yoga', 'cardio', 'strength-training'];
if (!sessionType || !validSessionTypes.includes(sessionType)) {
  errors.push('sessionType must be one of: ' + validSessionTypes.join(', '));
}
```

**Explanation:** The condition must check both that the field exists AND that its value is in the allowed list. The `includes()` method validates against the enum values.

---

### CHAL-002: Wrong Status Code for Missing Schedule
**File:** `routes/schedules.js`

**Problem:** When a schedule doesn't exist, the endpoint returns HTTP 200 with null data instead of HTTP 404.

**Buggy Code:**
```javascript
if (!schedule) {
  return res.status(200).json({ data: schedule });
}
```

**Fixed Code:**
```javascript
if (!schedule) {
  return res.status(404).json({ error: 'Resource not found' });
}
```

**Explanation:** REST API conventions require that missing resources return 404 Not Found status. Returning 200 with null data is incorrect and confuses clients about whether the request succeeded.

---

### CHAL-003: Schedule Updates Not Persisted
**File:** `services/scheduleService.js`

**Problem:** The update method creates an updated object but never saves it back to the in-memory storage array.

**Buggy Code:**
```javascript
updatedSchedule.updatedAt = new Date().toISOString();
return updatedSchedule;
```

**Fixed Code:**
```javascript
updatedSchedule.updatedAt = new Date().toISOString();
schedules[scheduleIndex] = updatedSchedule;
return updatedSchedule;
```

**Explanation:** In-memory storage requires explicitly assigning the updated object back to the array at the correct index. Without this line, the update is lost and subsequent reads return the original data.

---

### CHAL-005: Incorrect Overlap Detection Threshold
**File:** `utils/timeValidator.js`

**Problem:** The overlap detection uses `>=` instead of `>`, incorrectly flagging sessions that touch at exactly 15 minutes as conflicts.

**Buggy Code:**
```javascript
return overlapMinutes >= 15;
```

**Fixed Code:**
```javascript
return overlapMinutes > 15;
```

**Explanation:** The business requirement allows back-to-back sessions with exactly 15 minutes of buffer time. Only overlaps GREATER than 15 minutes should be flagged as conflicts. Using `>=` incorrectly rejects valid back-to-back bookings.

---

### CHAL-004: Duration Validation by Session Type
**File:** `utils/timeValidator.js`

**Problem:** The `validateDurationBounds()` method is stubbed and always returns `true`, allowing invalid durations.

**Stub Code:**
```javascript
validateDurationBounds(sessionType, duration) {
  return true;
}
```

**Solution Code:**
```javascript
validateDurationBounds(sessionType, duration) {
  if (typeof duration !== 'number' || duration < 15 || duration > 180) {
    return false;
  }
  
  const sessionLimits = {
    'personal-training': { min: 30, max: 180 },
    'group-fitness': { min: 45, max: 90 },
    'yoga': { min: 60, max: 90 },
    'cardio': { min: 15, max: 60 },
    'strength-training': { min: 30, max: 120 }
  };
  
  const limits = sessionLimits[sessionType];
  if (!limits) {
    return false;
  }
  
  return duration >= limits.min && duration <= limits.max;
}
```

**Explanation:** This method enforces session type-specific duration bounds:
- First, validate that duration is a number within the global bounds (15-180 minutes)
- Then, check the session type exists in the limits map
- Finally, validate that duration falls within the type-specific min/max range
- Different session types have different requirements (e.g., yoga requires 60-90 minutes, cardio allows 15-60 minutes)

---

## Grading Criteria

**Test Coverage (5 tests for Easy difficulty):**
1. ✓ Invalid session type rejection
2. ✓ 404 status for non-existent schedule
3. ✓ CRUD operations with persistence
4. ✓ Scheduling conflict prevention
5. ✓ Duration validation by session type

**Validation Checklist:**
- [ ] All 5 tests pass
- [ ] Session type validation rejects invalid types
- [ ] Missing schedules return 404 status
- [ ] Updates persist to in-memory storage
- [ ] Overlap detection uses correct threshold (> 15 minutes)
- [ ] Duration validation enforces session type-specific bounds
- [ ] Back-to-back sessions with 15+ minute gaps are allowed
- [ ] Overlapping sessions are rejected

**Code Quality:**
- No syntax errors
- Proper error handling with correct status codes
- Clear validation logic
- Consistent response format: `{ error: "..." }` for errors, `{ data: {...} }` for success