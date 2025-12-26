# Violation System - Complete Technical Explanation

## Overview
The violation system monitors candidate behavior during quiz attempts and enforces proctoring rules. It detects various violations, categorizes them as critical or non-critical, issues warnings, and can automatically submit quizzes when violations exceed thresholds.

---

## 🎯 Types of Violations

### **Critical Violations** (Immediate Auto-Submit)
These violations trigger immediate quiz auto-submission:
- `FULL_SCREEN_EXIT` - Candidate exited fullscreen mode
- `WEBCAM_DISABLED` - Camera was disabled or blocked
- `MULTI_DEVICE` - Multiple devices detected
- `COPY_PASTE` - Copy-paste detected
- `DEV_TOOLS` - Developer tools opened
- `FACE_MISMATCH` - Face mismatch detected
- `RESTRICTED_APP` - Restricted application opened
- `QUIZ_TIMEOUT` - Quiz timeout

### **Non-Critical Violations** (Warnings Only)
These violations issue warnings and only trigger auto-submit if max warnings reached:
- `TAB_SWITCH` - User switched browser tabs
- `BROWSER_MINIMIZE` - Browser minimized
- `RIGHT_CLICK` - Right-click detected
- `CAMERA_BRIEFLY_NOT_DETECTED` - Camera briefly not detected
- `FACE_NOT_DETECTED` - Face not detected for short time
- `MILD_SUSPICIOUS_ACTIVITY` - Mild suspicious activity

### **Snapshots** (No Warnings)
These are informational only, no warnings issued:
- `INITIAL_SNAPSHOT` - Initial webcam snapshot before quiz
- `WEBCAM_SNAPSHOT` - Periodic webcam snapshot during quiz

---

## 📱 Frontend Violation Detection

### **Technologies Used:**
1. **Page Visibility API** (`document.hidden`, `visibilitychange` event)
2. **Fullscreen API** (`fullscreenchange` event)
3. **MediaStream API** (Camera track monitoring)
4. **React Hooks** (`useEffect`, `useRef`, `useCallback`)

---

## 🔍 Frontend: Tab Switch Detection

**Location:** `QuizPage.jsx` - Lines 498-557

```javascript
// Tab switch monitoring
useEffect(() => {
  const handleVisibilityChange = async () => {
    if (document.hidden) {
      // User switched tabs or minimized window
      try {
        // Record violation to backend
        await recordViolation({
          attemptId: parseInt(attemptId),
          candidateId: parseInt(candidateId),
          violationKey: 'TAB_SWITCH',
          description: 'Candidate switched tabs during quiz'
        })
        
        // Update local count
        setTabSwitchCount(prev => prev + 1)
        
        // Fetch updated warning count from backend
        const monitoringStatus = await getMonitoringStatus(attemptId, { candidateId })
        const updatedWarningCount = monitoringStatus.warningCount || 0
        setWarningCount(updatedWarningCount)
        
        // Show warning message
        if (updatedWarningCount < maxWarnings) {
          setWarningMessage(`Warning ${updatedWarningCount}: You have switched tabs. ${maxWarnings - updatedWarningCount} more warning(s) will result in automatic submission.`)
          setShowWarning(true)
          
          // Auto-dismiss warning after 5 seconds
          setTimeout(() => {
            setShowWarning(false)
          }, 5000)
        } else if (updatedWarningCount >= maxWarnings) {
          // Auto-submit the quiz when max warnings reached
          setWarningMessage(`Maximum warnings (${maxWarnings}) reached. Quiz will be automatically submitted.`)
          setShowWarning(true)
          setTimeout(() => {
            handleSubmitRef.current()
          }, 2000)
        }
      } catch (err) {
        console.error('Failed to record tab switch violation:', err)
      }
    }
  }

  document.addEventListener('visibilitychange', handleVisibilityChange)
  
  return () => {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
  }
}, [attemptId, candidateId, maxWarnings])
```

**How it works:**
1. **Page Visibility API:**
   - `document.hidden` - `true` when tab is hidden/minimized
   - `visibilitychange` event - Fires when visibility changes
   
2. **Detection:**
   - When `document.hidden === true`, user switched tabs
   - Immediately records `TAB_SWITCH` violation to backend
   
3. **User Feedback:**
   - Shows warning message with current warning count
   - Displays remaining warnings before auto-submit
   - Auto-dismisses warning after 5 seconds

4. **Auto-Submit:**
   - If `warningCount >= maxWarnings`, auto-submits quiz after 2 seconds

---

## 🔍 Frontend: Fullscreen Exit Detection

**Location:** `QuizPage.jsx` - Lines 588-664

```javascript
// Monitor fullscreen exit events
useEffect(() => {
  const handleFullscreenChange = async () => {
    const isCurrentlyFullscreen = !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
    )

    if (!isCurrentlyFullscreen && isFullscreen && !fullscreenExitedRef.current) {
      // Fullscreen was exited - record critical violation and auto-submit
      console.warn('Fullscreen exited - recording critical violation and auto-submitting')
      fullscreenExitedRef.current = true // Prevent duplicate violations
      setIsFullscreen(false)

      try {
        // Record FULL_SCREEN_EXIT violation (CRITICAL - immediate auto-submit)
        await recordViolation({
          attemptId: parseInt(attemptId),
          candidateId: parseInt(candidateId),
          violationKey: 'FULL_SCREEN_EXIT',
          description: 'Candidate exited fullscreen mode during quiz - Critical violation triggered',
          deviceInfo: navigator.userAgent
        })

        // Show critical violation message
        setWarningMessage('Critical Violation: Fullscreen mode was exited. The quiz will be automatically submitted.')
        setShowWarning(true)
        
        // Auto-submit the quiz immediately
        setTimeout(async () => {
          await handleSubmitRef.current()
          navigate(`/thank-you?attemptId=${attemptId}&reason=fullscreen_exit`)
        }, 2000)
      } catch (error) {
        console.error('Error recording fullscreen exit violation:', error)
      }
    } else if (isCurrentlyFullscreen) {
      setIsFullscreen(true)
    }
  }

  // Listen for fullscreen change events (all browser variants)
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.addEventListener('mozfullscreenchange', handleFullscreenChange)
  document.addEventListener('MSFullscreenChange', handleFullscreenChange)

  return () => {
    // Cleanup event listeners
    document.removeEventListener('fullscreenchange', handleFullscreenChange)
    document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
    document.removeEventListener('mozfullscreenchange', handleFullscreenChange)
    document.removeEventListener('MSFullscreenChange', handleFullscreenChange)
  }
}, [attemptId, candidateId, isFullscreen, submitting, handleSubmit])
```

**How it works:**
1. **Fullscreen API:**
   - `document.fullscreenElement` - Returns element in fullscreen (null if not fullscreen)
   - `fullscreenchange` event - Fires when fullscreen state changes
   - Browser-specific variants: `webkitfullscreenchange`, `mozfullscreenchange`, `MSFullscreenChange`
   
2. **Detection:**
   - Monitors fullscreen state continuously
   - When `isCurrentlyFullscreen === false` and `isFullscreen === true`, fullscreen was exited
   - Uses `fullscreenExitedRef` to prevent duplicate violations
   
3. **Critical Violation:**
   - Immediately records `FULL_SCREEN_EXIT` violation (CRITICAL)
   - Shows critical violation message
   - Auto-submits quiz after 2 seconds
   - Navigates to thank-you page

---

## 🔍 Frontend: Webcam Disabled Detection

**Location:** `useProctoring.js` hook - Lines 13-31, 74-92

```javascript
// Report webcam disconnected
const reportWebcamDisconnected = useCallback(() => {
  if (!attemptId || !candidateId) return
  
  const now = Date.now()
  // Throttle: only report once per 10 seconds
  if (now - lastViolationRef.current < 10000) return
  lastViolationRef.current = now

  console.warn('WEBCAM_DISABLED violation: Reporting to backend...')
  recordViolation({
    attemptId: parseInt(attemptId),
    candidateId: parseInt(candidateId),
    violationKey: 'WEBCAM_DISABLED',
    description: 'Candidate disabled or blocked webcam'
  }).catch(err => {
    console.error('Failed to report webcam violation:', err)
  })
}, [attemptId, candidateId])

// Monitor video track for disconnection
const videoTrack = stream.getVideoTracks()[0]
videoTrack.onended = () => {
  console.warn('Video track ended')
  setWebcamActive(false)
  reportWebcamDisconnected()
}

// Monitor webcam status every 2 seconds
useEffect(() => {
  const checkWebcamStatus = () => {
    if (videoTrack.readyState === 'ended' || !videoTrack.enabled) {
      setWebcamActive(false)
      reportWebcamDisconnected()
    } else {
      setWebcamActive(true)
    }
  }

  const interval = setInterval(checkWebcamStatus, 2000)
  return () => clearInterval(interval)
}, [enabled, reportWebcamDisconnected])
```

**How it works:**
1. **MediaStream Track Monitoring:**
   - `videoTrack.readyState === 'ended'` - Track was stopped
   - `videoTrack.enabled === false` - Track is disabled
   - `videoTrack.onended` event - Fires when track ends
   
2. **Detection:**
   - Checks camera status every 2 seconds
   - If track is ended or disabled, reports `WEBCAM_DISABLED` violation
   
3. **Throttling:**
   - Only reports once per 10 seconds to prevent spam
   - Uses `lastViolationRef` to track last report time

---

## 📤 Frontend: Sending Violations to Backend

**Location:** `attemptService.js` - Lines 158-172

```javascript
export const recordViolation = async (violationData) => {
  try {
    const response = await api.post('/attempt/' + violationData.attemptId + '/violation', {
      candidateId: violationData.candidateId,
      violationKey: violationData.violationKey,
      description: violationData.description,
      deviceInfo: violationData.deviceInfo || navigator.userAgent
    })
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.error || error.response?.data?.message || 'Failed to record violation')
  }
}
```

**Request Format:**
```json
POST /api/attempt/{attemptId}/violation
{
  "candidateId": 123,
  "violationKey": "TAB_SWITCH",
  "description": "Candidate switched tabs during quiz",
  "deviceInfo": "Mozilla/5.0..."
}
```

**What happens:**
- Sends POST request to backend
- Includes `violationKey`, `description`, `deviceInfo`
- Backend extracts IP address from request headers

---

## 🖥️ Backend: Receiving Violations

**Location:** `QuizMonitoringController.java` - Lines 33-56

```java
@PostMapping("/attempt/{attemptId}/violation")
public ResponseEntity<?> recordViolationByAttemptId(
    @PathVariable Long attemptId,
    @RequestBody Map<String, Object> request,
    HttpServletRequest httpRequest) {
    try {
        Long candidateId = getLongValue(request.get("candidateId"));
        String violationKey = (String) request.get("violationKey");
        String description = (String) request.get("description");
        
        // Extract IP address from request headers (server-side extraction is more reliable)
        String ipAddress = IpAddressUtil.extractIpAddress(httpRequest);
        String deviceInfo = (String) request.getOrDefault("deviceInfo", "unknown");

        quizMonitoringService.recordViolation(
            attemptId, 
            candidateId, 
            violationKey, 
            description, 
            ipAddress, 
            deviceInfo
        );

        return ResponseEntity.ok(Map.of(
            "message", "Violation recorded successfully",
            "violationKey", violationKey,
            "attemptId", attemptId
        ));
    } catch (Exception e) {
        return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }
}
```

**What happens:**
1. Receives POST request with violation data
2. Extracts `candidateId`, `violationKey`, `description`, `deviceInfo`
3. Extracts IP address from request headers (server-side)
4. Calls `QuizMonitoringService.recordViolation()`

---

## 🖥️ Backend: Processing Violations

**Location:** `QuizMonitoringService.java` - Lines 91-219

### **Step 1: Validate Attempt & Candidate**

```java
public void recordViolation(Long attemptId, Long candidateId, String violationKey,
                            String description, String ipAddress, String deviceInfo) {
    // Get attempt details
    Map<String, Object> attemptInfo = quizAttemptService.getAttemptStatus(attemptId);
    Long assignmentId = ((Number) attemptInfo.get("assignmentId")).longValue();
    Long attemptCandidateId = ((Number) attemptInfo.get("candidateId")).longValue();
    
    // Validate candidate belongs to this attempt
    if (!attemptCandidateId.equals(candidateId)) {
        throw new RuntimeException("Invalid candidate for attempt");
    }
}
```

### **Step 2: Get Quiz Policy**

```java
// Get quiz policy to determine max warnings
Map<String, Object> quizPolicy = getQuizPolicy(assignmentId);
int maxWarnings = getMaxWarningsFromPolicy(quizPolicy); // Default: 3

// Get current warning count BEFORE processing this violation
int currentWarningCount = getWarningCountForAttempt(attemptId);
```

### **Step 3: Categorize Violation**

```java
// Check if violation is critical by nature
boolean isCriticalByNature = isCriticalViolation(violationKey);

// Check if max warnings reached (treat as critical)
boolean maxWarningsReached = currentWarningCount >= maxWarnings;
boolean isCritical = isCriticalByNature || maxWarningsReached;
```

**Critical Violation Check:**
```java
private boolean isCriticalViolation(String violationKey) {
    return switch (violationKey) {
        case "MULTI_DEVICE",
             "COPY_PASTE",
             "DEV_TOOLS",
             "WEBCAM_DISABLED",
             "FACE_MISMATCH",
             "RESTRICTED_APP",
             "QUIZ_TIMEOUT",
             "FULL_SCREEN_EXIT",
             "FULLSCREEN_EXIT" -> true;
        default -> false; // All others are non-critical
    };
}
```

### **Step 4: Save Violation/Warning**

**If Critical:**
```java
if (isCritical) {
    // 1. Save to quiz_violations table
    QuizViolation violation = new QuizViolation();
    violation.setAttemptId(attemptId);
    violation.setCandidateId(candidateId);
    violation.setViolationTypeId(getViolationTypeId(violationKey));
    violation.setViolationDescription(description);
    violation.setIpAddress(ipAddress);
    violation.setDeviceInfo(deviceInfo);
    violation.setIsCritical(true);
    violation.setTimestamp(LocalDateTime.now());
    
    quizViolationRepository.save(violation);
    
    // 2. Also save to quiz_warnings table
    createAndSaveWarning(attemptId, candidateId, getViolationTypeId(violationKey), 
                        description, nextWarningNumber, true, ipAddress, violationKey);
    
    // 3. Update violation_count in quiz_attempts table
    updateQuizAttemptCounts(attemptId, true);
}
```

**If Non-Critical:**
```java
else {
    // Save to quiz_warnings ONLY (no violation record)
    createAndSaveWarning(attemptId, candidateId, getViolationTypeId(violationKey), 
                        description, nextWarningNumber, false, ipAddress, violationKey);
    
    // Update warning_count in quiz_attempts table
    updateQuizAttemptCounts(attemptId, false);
    
    // Check if max warnings reached after this warning
    int updatedWarningCount = getWarningCountForAttempt(attemptId);
    if (updatedWarningCount >= maxWarnings) {
        // Create violation record for max warnings reached
        QuizViolation violation = new QuizViolation();
        violation.setIsCritical(true);
        violation.setViolationDescription("Max warnings reached: " + description);
        // ... save violation
        
        // Update violation count
        updateQuizAttemptCounts(attemptId, true);
        isCritical = true; // Now treat as critical
    }
}
```

### **Step 5: Auto-Submit if Critical**

```java
if (isCritical) {
    log.warn("Auto-submitting quiz due to: {}", 
             isCriticalByNature ? "CRITICAL_VIOLATION" : "MAX_WARNINGS_REACHED");
    autoSubmitQuiz(attemptId, candidateId, assignmentId, 
                 isCriticalByNature ? "CRITICAL_VIOLATION" : "MAX_WARNINGS_REACHED");
}
```

---

## 📊 Database Schema

### **quiz_violations Table**
Stores critical violations only:
```sql
CREATE TABLE quiz_violations (
    violation_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    attempt_id BIGINT NOT NULL,
    candidate_id BIGINT NOT NULL,
    violation_type_id BIGINT NOT NULL,
    violation_description TEXT,
    ip_address VARCHAR(45),
    device_info VARCHAR(500),
    is_critical BOOLEAN NOT NULL DEFAULT FALSE,
    timestamp DATETIME NOT NULL,
    created_at DATETIME NOT NULL
);
```

### **quiz_warnings Table**
Stores all warnings (both critical and non-critical):
```sql
CREATE TABLE quiz_warnings (
    warning_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    attempt_id BIGINT NOT NULL,
    candidate_id BIGINT NOT NULL,
    violation_type_id BIGINT NOT NULL,
    message TEXT,
    warning_number INT NOT NULL,
    is_final_warning BOOLEAN NOT NULL DEFAULT FALSE,
    ip_address VARCHAR(45),
    timestamp DATETIME NOT NULL,
    created_at DATETIME NOT NULL
);
```

### **quiz_attempts Table**
Tracks violation and warning counts:
```sql
ALTER TABLE quiz_attempts 
ADD COLUMN violation_count INT DEFAULT 0,
ADD COLUMN warning_count INT DEFAULT 0;
```

---

## 🔄 Complete Violation Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (QuizPage.jsx)                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
        1. User Action Detected
         - Tab switch (visibilitychange event)
         - Fullscreen exit (fullscreenchange event)
         - Camera disabled (videoTrack.onended)
                              │
                              ▼
        2. Record Violation
         - recordViolation({ violationKey, description, ... })
         - POST /api/attempt/{attemptId}/violation
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND (QuizMonitoringController)           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
        3. Extract Data
         - candidateId, violationKey, description
         - IP address (from request headers)
         - deviceInfo
                              │
                              ▼
        4. QuizMonitoringService.recordViolation()
                              │
                              ▼
        5. Validate Attempt & Candidate
         - Check attempt exists
         - Validate candidate belongs to attempt
                              │
                              ▼
        6. Get Quiz Policy
         - Get maxWarnings from policy (default: 3)
         - Get current warning count
                              │
                              ▼
        7. Categorize Violation
         - isCriticalByNature = isCriticalViolation(violationKey)
         - maxWarningsReached = (currentWarningCount >= maxWarnings)
         - isCritical = isCriticalByNature || maxWarningsReached
                              │
                    ┌─────────┴─────────┐
                    │                   │
              isCritical            !isCritical
                    │                   │
                    ▼                   ▼
        8a. Save to Both        8b. Save to Warnings Only
         - quiz_violations      - quiz_warnings
         - quiz_warnings        - Update warning_count
         - Update violation_count
                              │
                              ▼
        9. Check Max Warnings (if non-critical)
         - If updatedWarningCount >= maxWarnings:
           - Create violation record
           - Update violation_count
           - Set isCritical = true
                              │
                              ▼
        10. Auto-Submit if Critical
         - If isCritical:
           - autoSubmitQuiz(attemptId, ...)
           - Sets endTime, calculates score
           - Updates assignment status
                              │
                              ▼
        11. Return Response
         - { message: "Violation recorded successfully", ... }
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    FRONTEND (QuizPage.jsx)                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
        12. Fetch Updated Status
         - getMonitoringStatus(attemptId, { candidateId })
         - Gets updated warningCount, violationCount
                              │
                              ▼
        13. Show Warning/Submit
         - If warningCount < maxWarnings:
           - Show warning message
           - Display remaining warnings
         - If warningCount >= maxWarnings:
           - Show max warnings message
           - Auto-submit quiz after 2 seconds
```

---

## 🎯 Violation Types & Actions

| Violation Key | Type | Action | Auto-Submit |
|--------------|------|--------|-------------|
| `FULL_SCREEN_EXIT` | Critical | Immediate | Yes (2 seconds) |
| `WEBCAM_DISABLED` | Critical | Immediate | Yes |
| `MULTI_DEVICE` | Critical | Immediate | Yes |
| `COPY_PASTE` | Critical | Immediate | Yes |
| `DEV_TOOLS` | Critical | Immediate | Yes |
| `FACE_MISMATCH` | Critical | Immediate | Yes |
| `RESTRICTED_APP` | Critical | Immediate | Yes |
| `QUIZ_TIMEOUT` | Critical | Immediate | Yes |
| `TAB_SWITCH` | Non-Critical | Warning | Only if max warnings reached |
| `BROWSER_MINIMIZE` | Non-Critical | Warning | Only if max warnings reached |
| `RIGHT_CLICK` | Non-Critical | Warning | Only if max warnings reached |
| `CAMERA_BRIEFLY_NOT_DETECTED` | Non-Critical | Warning | Only if max warnings reached |
| `FACE_NOT_DETECTED` | Non-Critical | Warning | Only if max warnings reached |
| `MILD_SUSPICIOUS_ACTIVITY` | Non-Critical | Warning | Only if max warnings reached |
| `INITIAL_SNAPSHOT` | Snapshot | None | No |
| `WEBCAM_SNAPSHOT` | Snapshot | None | No |

---

## 🔧 Key Technologies

### **Frontend:**
1. **Page Visibility API** - Detect tab switches
2. **Fullscreen API** - Detect fullscreen exit
3. **MediaStream API** - Monitor camera status
4. **React Hooks** - State management and event handling
5. **Event Listeners** - Real-time violation detection

### **Backend:**
1. **Spring Boot** - REST API endpoints
2. **JPA/Hibernate** - Database persistence
3. **MySQL** - Violation storage
4. **IP Address Extraction** - Server-side IP detection
5. **Policy Management** - Configurable max warnings

---

## 📈 Monitoring Status API

**Endpoint:** `GET /api/quiz-monitoring/status/{attemptId}?candidateId={candidateId}`

**Response:**
```json
{
  "attemptId": 39,
  "assignmentId": 15,
  "violationCount": 1,
  "warningCount": 2,
  "criticalViolationCount": 1,
  "maxWarnings": 3,
  "isAutoSubmitTriggered": false,
  "status": "MONITORING",
  "violations": [
    {
      "violationId": 1,
      "violationKey": "FULL_SCREEN_EXIT",
      "violationType": "Full Screen Exit",
      "description": "Candidate exited fullscreen mode",
      "timestamp": "2024-01-15T10:30:00",
      "isCritical": true
    }
  ],
  "warnings": [
    {
      "warningId": 1,
      "violationKey": "TAB_SWITCH",
      "violationType": "Tab Switch",
      "message": "Candidate switched tabs during quiz",
      "warningNumber": 1,
      "isFinalWarning": false,
      "timestamp": "2024-01-15T10:25:00"
    }
  ]
}
```

---

## 🛡️ Security Features

### **1. Server-Side IP Extraction**
- IP address extracted from request headers (not trusted from client)
- Prevents IP spoofing

### **2. Candidate Validation**
- Validates candidate belongs to attempt
- Prevents unauthorized violation recording

### **3. Throttling**
- Webcam violations throttled to once per 10 seconds
- Prevents spam violations

### **4. Duplicate Prevention**
- `fullscreenExitedRef` prevents duplicate fullscreen exit violations
- `lastViolationRef` prevents duplicate webcam violations

---

## 📝 Summary

### **Frontend Responsibilities:**
1. ✅ Detect violations (tab switch, fullscreen exit, camera disabled)
2. ✅ Send violations to backend via API
3. ✅ Fetch updated monitoring status
4. ✅ Display warnings to user
5. ✅ Auto-submit quiz when max warnings reached

### **Backend Responsibilities:**
1. ✅ Receive violation reports
2. ✅ Validate attempt and candidate
3. ✅ Categorize violations (critical vs non-critical)
4. ✅ Save to database (violations and warnings)
5. ✅ Update violation/warning counts
6. ✅ Auto-submit quiz for critical violations
7. ✅ Return monitoring status

### **Database Storage:**
- **quiz_violations** - Critical violations only
- **quiz_warnings** - All warnings (critical + non-critical)
- **quiz_attempts** - Violation and warning counts

### **Technologies:**
- **Frontend:** Page Visibility API, Fullscreen API, MediaStream API, React Hooks
- **Backend:** Spring Boot, JPA/Hibernate, MySQL
- **Communication:** REST API (JSON)

This system ensures comprehensive proctoring with real-time violation detection, appropriate warnings, and automatic quiz submission for serious violations.


