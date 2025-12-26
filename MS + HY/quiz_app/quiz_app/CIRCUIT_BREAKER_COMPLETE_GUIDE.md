# 🔌 Circuit Breaker - Complete Guide

## 📋 Table of Contents
1. [What is a Circuit Breaker?](#what-is-a-circuit-breaker)
2. [Why Use Circuit Breakers?](#why-use-circuit-breakers)
3. [How Circuit Breaker Works](#how-circuit-breaker-works)
4. [Configuration in Your Application](#configuration)
5. [Implementation Details](#implementation)
6. [Usage Examples](#usage-examples)
7. [Circuit Breaker States Explained](#circuit-breaker-states)

---

## 🎯 What is a Circuit Breaker?

A **Circuit Breaker** is a design pattern used in distributed systems to prevent cascading failures. It acts like an electrical circuit breaker:

- **When everything is working** → Circuit is **CLOSED** → Current (requests) flows through
- **When problems occur** → Circuit **OPENS** → Current (requests) is blocked
- **During recovery** → Circuit is **HALF-OPEN** → Limited testing allowed

In software terms:
- **CLOSED**: All requests are forwarded to the external service
- **OPEN**: Requests are immediately rejected and fallback is returned
- **HALF-OPEN**: A limited number of requests are allowed to test if service recovered

---

## 🚀 Why Use Circuit Breakers?

### **1. Prevent Cascading Failures**
**Problem:** If Service A depends on Service B, and Service B is down:
- Service A keeps waiting for Service B → Timeouts
- Service A's resources get exhausted
- Service A becomes slow/unresponsive
- Users get frustrated with slow responses

**Solution:** Circuit Breaker detects Service B is failing and immediately returns fallback data instead of waiting.

### **2. Fast Failure Response**
**Without Circuit Breaker:**
- Request waits 10 seconds for timeout
- User sees loading spinner
- Eventually gets error message
- **Poor user experience**

**With Circuit Breaker:**
- Request immediately returns fallback data
- User sees data instantly (even if it's mock data)
- **Better user experience**

### **3. Automatic Recovery**
- Circuit breaker automatically tests if service recovered
- No manual intervention needed
- System self-heals when dependencies come back online

### **4. Resource Protection**
- Prevents threads/connections from being tied up
- Protects your application from resource exhaustion
- Keeps your service responsive even when dependencies fail

### **5. Better User Experience**
- Users get **something** (mock data) instead of **nothing** (errors)
- Application remains functional even with partial failures
- Graceful degradation of service

---

## ⚙️ How Circuit Breaker Works

### **Circuit Breaker Lifecycle:**

```
┌─────────┐         Failure Rate > 50%          ┌─────────┐
│ CLOSED  │ ───────────────────────────────────> │  OPEN   │
│         │                                       │         │
│ ✓ All   │                                       │ ✗ All   │
│   calls │                                       │   calls │
│   pass  │                                       │   fail  │
└─────────┘                                       └─────────┘
   ↑                                                 │
   │                                                 │ Wait 10s
   │                                                 ↓
   │                    All 3 tests pass    ┌──────────────┐
   │ ───────────────────────────────────────│  HALF_OPEN   │
   │                                        │              │
   │                                        │ 🔄 Test with │
   │                                        │    3 calls   │
   │                                        └──────────────┘
   │                                                 │
   └───────────────── If any test fails ────────────┘
```

### **Decision Making Process:**

1. **Track Calls**: Circuit breaker tracks the last N calls (sliding window)
2. **Calculate Failure Rate**: `(Failed Calls / Total Calls) × 100`
3. **Compare Threshold**: If failure rate > threshold → OPEN circuit
4. **Wait for Recovery**: Stay OPEN for configured duration
5. **Test Recovery**: Allow limited calls to test if service recovered
6. **Close if Successful**: If tests pass → Return to CLOSED state

---

## 🔧 Configuration in Your Application

### **Location:** `application.properties`

### **Three Separate Circuit Breaker Instances:**

You have **3 different circuit breakers**, one for each external service:

1. **`quiz-creation-service`** - For Quiz Creation Service (Port 8083)
2. **`question-bank-service`** - For Question Bank Service (Port 8081)
3. **`auth-service`** - For Auth Service (Port 8082)

### **Configuration Parameters (All Three Use Same Settings):**

```properties
# Circuit Breaker Instance Configuration
resilience4j.circuitbreaker.instances.quiz-creation-service.slidingWindowType=COUNT_BASED
resilience4j.circuitbreaker.instances.quiz-creation-service.slidingWindowSize=10
resilience4j.circuitbreaker.instances.quiz-creation-service.failureRateThreshold=50
resilience4j.circuitbreaker.instances.quiz-creation-service.minimum-number-of-calls=5
resilience4j.circuitbreaker.instances.quiz-creation-service.waitDurationInOpenState=10s
resilience4j.circuitbreaker.instances.quiz-creation-service.permittedNumberOfCallsInHalfOpenState=3
resilience4j.circuitbreaker.instances.quiz-creation-service.automaticTransitionFromOpenToHalfOpenEnabled=true
```

### **Parameter Explanations:**

| Parameter | Value | Meaning |
|-----------|-------|---------|
| **slidingWindowType** | `COUNT_BASED` | Monitor last N calls (not time-based) |
| **slidingWindowSize** | `10` | Track the last 10 calls |
| **failureRateThreshold** | `50` | Open circuit if >50% of calls fail |
| **minimum-number-of-calls** | `5` | Need at least 5 calls before circuit can open |
| **waitDurationInOpenState** | `10s` | Wait 10 seconds before testing recovery |
| **permittedNumberOfCallsInHalfOpenState** | `3` | Allow 3 test calls during recovery |
| **automaticTransitionFromOpenToHalfOpenEnabled** | `true` | Automatically test recovery after wait duration |

### **What These Settings Mean:**

**Example Scenario:**
1. First 5 calls are made → Circuit stays CLOSED (minimum calls needed)
2. Calls 6-10 are made → If 6+ out of 10 fail (>50%) → Circuit OPENS
3. Circuit stays OPEN for 10 seconds
4. After 10 seconds → Circuit goes to HALF_OPEN
5. 3 test calls are allowed
6. If all 3 succeed → Circuit CLOSES (service recovered)
7. If any fail → Circuit OPENS again for another 10 seconds

---

## 💻 Implementation Details

### **1. Bean Configuration (`CircuitBreakerConfig.java`)**

```java
@Configuration
public class CircuitBreakerConfig {
    @Bean
    public ReactiveResilience4JCircuitBreakerFactory reactiveResilience4JCircuitBreakerFactory(
            CircuitBreakerRegistry circuitBreakerRegistry,
            TimeLimiterRegistry timeLimiterRegistry) {
        return new ReactiveResilience4JCircuitBreakerFactory(
                circuitBreakerRegistry,
                timeLimiterRegistry);
    }
}
```

**What This Does:**
- Creates a factory bean for reactive circuit breakers
- Uses Spring's dependency injection to get registries
- Registries are auto-configured from `application.properties`

### **2. Service Implementation (`ServiceCommunicationService.java`)**

#### **A. Dependency Injection:**

```java
@Service
public class ServiceCommunicationService {
    private final ReactiveResilience4JCircuitBreakerFactory circuitBreakerFactory;
    
    // Three separate circuit breaker instances
    private final ReactiveCircuitBreaker quizCreationCircuitBreaker;
    private final ReactiveCircuitBreaker questionBankCircuitBreaker;
    private final ReactiveCircuitBreaker authServiceCircuitBreaker;
    
    @Autowired
    public ServiceCommunicationService(
            WebClient.Builder webClientBuilder,
            ReactiveResilience4JCircuitBreakerFactory circuitBreakerFactory) {
        this.circuitBreakerFactory = circuitBreakerFactory;
        
        // Create circuit breaker instances from factory
        this.quizCreationCircuitBreaker = 
            circuitBreakerFactory.create("quiz-creation-service");
        this.questionBankCircuitBreaker = 
            circuitBreakerFactory.create("question-bank-service");
        this.authServiceCircuitBreaker = 
            circuitBreakerFactory.create("auth-service");
    }
}
```

**What This Does:**
- Injects the circuit breaker factory
- Creates 3 separate instances (one per external service)
- Each instance uses its own configuration from `application.properties`

#### **B. Using Circuit Breaker in Methods:**

**Pattern:**
```java
public ReturnType methodName(Parameters) {
    // 1. Create reactive call (Mono/Flux)
    Mono<ReturnType> call = webClient.build()
        .get()
        .uri("...")
        .retrieve()
        .bodyToMono(ReturnType.class);
    
    // 2. Wrap with circuit breaker
    return circuitBreaker.run(call, throwable -> {
        // 3. Fallback when circuit is OPEN or call fails
        log.warn("Circuit breaker opened, using fallback");
        return Mono.just(fallbackData);
    }).block();
}
```

---

## 📝 Usage Examples

### **Example 1: Validating Assignment**

```java
public Map<String, Object> validateAssignment(Long assignmentId) {
    log.info("Validating assignment ID: {}", assignmentId);
    
    // Step 1: Create reactive call to external service
    Mono<Map<String, Object>> call = webClientBuilder.build()
        .get()
        .uri(quizServiceUrl + "/api/assignments/validate/{assignmentId}", assignmentId)
        .retrieve()
        .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), 
            clientResponse -> {
                // Convert HTTP errors to exceptions
                return Mono.error(new RuntimeException("Validation failed"));
            })
        .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
        .timeout(Duration.ofSeconds(10));
    
    // Step 2: Wrap with circuit breaker
    return quizCreationCircuitBreaker.run(call, throwable -> {
        // Step 3: Fallback executed when:
        // - Circuit breaker is OPEN
        // - Call throws exception
        // - Call times out
        log.warn("Circuit breaker opened for validateAssignment, using fallback: {}", 
            throwable.getMessage());
        return Mono.just(createMockAssignmentValidation(assignmentId));
    }).block(); // Convert reactive to blocking (since method returns non-reactive)
}
```

**Flow:**
1. Create `Mono` representing the async call
2. Wrap with `circuitBreaker.run()`
3. Provide fallback function (returns mock data)
4. Block to get result (since method signature is synchronous)

### **Example 2: Getting Question Options**

```java
public List<Map<String, Object>> getQuestionOptions(Long questionId) {
    // Step 1: Create reactive call
    Mono<List<Map<String, Object>>> call = webClientBuilder.build()
        .get()
        .uri(questionBankServiceUrl + "/api/questions/{questionId}/options", questionId)
        .retrieve()
        .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {})
        .timeout(Duration.ofSeconds(5));
    
    // Step 2: Wrap with circuit breaker + fallback
    List<Map<String, Object>> options = questionBankCircuitBreaker.run(call, throwable -> {
        log.warn("Circuit breaker opened for getQuestionOptions, using fallback: {}", 
            throwable.getMessage());
        return Mono.just(createMockQuestionOptions()); // Returns mock options
    }).block();
    
    return options;
}
```

### **What Happens in Different Scenarios:**

#### **Scenario 1: Service is Healthy (CLOSED State)**
```
Request → Circuit Breaker (CLOSED) → WebClient → External Service
                                      ↓
                                    Response ←────────┘
                                      ↓
                             Return Real Data
```

#### **Scenario 2: Service is Failing (OPEN State)**
```
Request → Circuit Breaker (OPEN) → Immediately Return Fallback
                                    ↓
                          Return Mock Data (No service call made)
```

#### **Scenario 3: Service Recovering (HALF_OPEN State)**
```
Request → Circuit Breaker (HALF_OPEN) → WebClient → External Service
                                         (only 3 allowed)
                                            ↓
                                     Response ←────────┘
                                       ↓
                            If Success → CLOSED
                            If Failure → OPEN
```

---

## 🔄 Circuit Breaker States Explained

### **1. CLOSED State (Normal Operation)**

**Characteristics:**
- ✅ All requests are forwarded to the external service
- ✅ Failures are tracked and counted
- ✅ Success rate is monitored

**Conditions to Stay CLOSED:**
- Failure rate < 50% (threshold)
- Less than minimum calls made (< 5 calls)

**Example:**
```
Call 1: Success ✓
Call 2: Success ✓
Call 3: Success ✓
Call 4: Success ✓
Call 5: Success ✓
Call 6: Failure ✗
Call 7: Success ✓
Call 8: Success ✓
Call 9: Success ✓
Call 10: Success ✓

Failure Rate = 1/10 = 10% < 50% → Stays CLOSED
```

### **2. OPEN State (Service Down)**

**Characteristics:**
- ❌ All requests are **immediately rejected**
- ❌ **No calls** are made to external service
- ✅ Fallback function is **immediately executed**
- ⏱️ Circuit waits for configured duration (10 seconds)

**When Circuit OPENS:**
- Failure rate > 50% in last 10 calls
- At least 5 calls have been made

**Example:**
```
Call 1: Success ✓
Call 2: Success ✓
Call 3: Success ✓
Call 4: Success ✓
Call 5: Success ✓
Call 6: Failure ✗
Call 7: Failure ✗
Call 8: Failure ✗
Call 9: Failure ✗
Call 10: Failure ✗

Failure Rate = 6/10 = 60% > 50% → OPENS
```

**After Opening:**
```
Next Request → Circuit (OPEN) → Immediately return fallback
                                 (No service call)
```

### **3. HALF_OPEN State (Recovery Testing)**

**Characteristics:**
- 🔄 Limited number of calls allowed (3 in your config)
- ✅ If all succeed → Move to CLOSED
- ❌ If any fail → Move back to OPEN

**When Circuit Enters HALF_OPEN:**
- Circuit was OPEN for `waitDurationInOpenState` (10 seconds)
- Automatic transition enabled

**Example Recovery:**
```
After 10 seconds in OPEN state:
Test Call 1: Success ✓
Test Call 2: Success ✓
Test Call 3: Success ✓

Result: All 3 succeeded → Move to CLOSED
```

**Failed Recovery:**
```
After 10 seconds in OPEN state:
Test Call 1: Success ✓
Test Call 2: Failure ✗  ← Any failure

Result: Move back to OPEN (wait another 10 seconds)
```

---

## 🎯 Real-World Example Flow

### **Scenario: Quiz Creation Service Goes Down**

**Step 1: Normal Operation (CLOSED)**
```
User starts quiz → validateAssignment() → Quiz Service (8083)
                                     ↓
                              ✓ Success → Quiz starts
```

**Step 2: Service Starts Failing**
```
Call 1-4: Success ✓
Call 5: Timeout ✗
Call 6: Timeout ✗
Call 7: Error 500 ✗
Call 8: Timeout ✗
Call 9: Error 500 ✗
Call 10: Timeout ✗

Failure Rate = 60% > 50% → Circuit OPENS
```

**Step 3: Circuit is OPEN**
```
User starts quiz → validateAssignment() → Circuit (OPEN)
                                     ↓
                           Immediately return mock data
                           (No call to Quiz Service)
                                     ↓
                         User sees "Mock Quiz" data
                         Quiz can still start!
```

**Step 4: Recovery Testing (HALF_OPEN)**
```
[10 seconds pass]
User starts quiz → validateAssignment() → Circuit (HALF_OPEN)
                                     ↓
                        Allow test call → Quiz Service (8083)
                                     ↓
                            ✓ Success → Circuit CLOSES
```

**Step 5: Back to Normal (CLOSED)**
```
User starts quiz → validateAssignment() → Quiz Service (8083)
                                     ↓
                              ✓ Success → Real data returned
```

---

## 🛡️ Benefits in Your Application

### **1. Service Isolation**
- If Quiz Creation Service fails → Quiz Attempt Service still works
- If Question Bank Service fails → Quiz can still be attempted (with mock questions)
- If Auth Service fails → Some functionality still works

### **2. Graceful Degradation**
- Users get **something** (mock data) instead of **errors**
- Application remains **functional** even with partial failures
- Better user experience during outages

### **3. Automatic Recovery**
- No manual intervention needed
- System automatically detects when services recover
- Self-healing architecture

### **4. Resource Protection**
- Prevents thread exhaustion from waiting on failed services
- Protects your application's resources
- Keeps your service responsive

### **5. Better Monitoring**
- Circuit breaker state indicates service health
- Failure rates tracked automatically
- Easy to see which services are having issues

---

## 📊 Summary

### **Key Points:**

1. **Three Circuit Breakers**: One for each external service (Quiz Creation, Question Bank, Auth)
2. **Configuration**: 50% failure threshold, 10-call window, 10-second recovery wait
3. **Implementation**: Factory pattern creates instances, wrapped around WebClient calls
4. **Usage**: `circuitBreaker.run(call, fallback)` pattern
5. **States**: CLOSED → OPEN → HALF_OPEN → CLOSED

### **Configuration Values Recap:**

- **Sliding Window**: Last 10 calls
- **Failure Threshold**: 50% (6+ failures out of 10)
- **Minimum Calls**: 5 (before circuit can open)
- **Recovery Wait**: 10 seconds
- **Test Calls**: 3 (during recovery)

### **When to Use:**

✅ **Use Circuit Breaker When:**
- Calling external services
- Network calls that might timeout
- Services that might be temporarily unavailable
- You want graceful degradation

❌ **Don't Use Circuit Breaker For:**
- Internal method calls
- Database operations (use connection pooling)
- Very fast operations
- Operations that always succeed/fail immediately

---

## 🔍 Monitoring Circuit Breaker

You can monitor circuit breaker state through:
1. **Logs**: Circuit breaker logs state transitions
2. **Health Indicators**: Enabled via `registerHealthIndicator=true`
3. **Metrics**: Tracked automatically by Resilience4j
4. **Actuator Endpoints**: `/actuator/health`, `/actuator/circuitbreakerevents`

---

**This circuit breaker implementation ensures your Quiz Attempt Service remains resilient and continues to function even when external dependencies fail!** 🎉


