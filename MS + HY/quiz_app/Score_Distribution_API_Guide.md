# Score Distribution Chart API Guide

## Overview
I've successfully implemented score distribution APIs for your quiz attempt microservice that will provide the data needed for frontend charts. The APIs are now available in the `AnalyticsController`.

## New API Endpoints

### 1. Score Distribution Chart Data
**Endpoint:** `GET /api/analytics/score-distribution`

**Purpose:** Get distribution data for score charts (histograms, bar charts, etc.)

**Parameters:**
- `quizId` (optional, Integer): Filter by specific quiz
- `assignmentId` (optional, Long): Filter by specific assignment
- `categoryId` (optional, Long): Filter by specific question category
- `bins` (optional, Integer): Number of distribution bins (default: 10)

**Response Example:**
```json
{
  "labels": ["0.0-10.0", "10.0-20.0", "20.0-30.0", "30.0-40.0", "40.0-50.0", 
             "50.0-60.0", "60.0-70.0", "70.0-80.0", "80.0-90.0", "90.0-100.0"],
  "data": [2, 5, 8, 12, 15, 18, 25, 30, 20, 15],
  "totalScores": 150,
  "bins": 10,
  "minScore": 0.0,
  "maxScore": 100.0,
  "averageScore": 65.5
}
```

### 2. Score Statistics
**Endpoint:** `GET /api/analytics/score-statistics`

**Purpose:** Get detailed statistical data including percentiles

**Parameters:**
- `quizId` (optional, Integer): Filter by specific quiz

**Response Example:**
```json
{
  "count": 150,
  "average": 65.5,
  "min": 0.0,
  "max": 100.0,
  "median": 67.0,
  "standardDeviation": 18.2,
  "percentiles": {
    "p10": 35.0,
    "p25": 52.0,
    "p50": 67.0,
    "p75": 79.0,
    "p90": 89.0,
    "p95": 94.0,
    "p99": 98.0
  }
}
```

## Frontend Implementation

### For Chart Libraries

#### Chart.js Example:
```javascript
// Get score distribution data
const response = await fetch('/api/analytics/score-distribution?bins=10');
const data = await response.json();

// Create chart
const ctx = document.getElementById('scoreChart').getContext('2d');
new Chart(ctx, {
    type: 'bar',
    data: {
        labels: data.labels,
        datasets: [{
            label: 'Number of Students',
            data: data.data,
            backgroundColor: 'rgba(54, 162, 235, 0.6)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1
        }]
    },
    options: {
        responsive: true,
        scales: {
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Number of Students'
                }
            },
            x: {
                title: {
                    display: true,
                    text: 'Score Range'
                }
            }
        }
    }
});
```

#### React/Vue.js Example:
```javascript
import { useEffect, useState } from 'react';

function ScoreDistributionChart() {
    const [distribution, setDistribution] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch('/api/analytics/score-distribution?bins=10');
                const data = await response.json();
                setDistribution(data);
            } catch (error) {
                console.error('Error fetching score distribution:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div>Loading...</div>;
    if (!distribution) return <div>No data available</div>;

    return (
        <div>
            <h3>Score Distribution</h3>
            <p>Total Scores: {distribution.totalScores}</p>
            <p>Average Score: {distribution.averageScore.toFixed(1)}</p>
            {/* Render your chart component here */}
        </div>
    );
}
```

## Available Filters

1. **All Attempts:** No parameters - returns distribution across all quiz attempts
2. **By Quiz:** `?quizId=123` - returns distribution for specific quiz
3. **By Assignment:** `?assignmentId=456` - returns distribution for specific assignment
4. **By Category:** `?categoryId=789` - returns distribution for specific question category
5. **Custom Bins:** `?bins=20` - creates 20 bins instead of default 10

## Response Data Structure

### Score Distribution Response
- `labels`: Array of score range labels for X-axis
- `data`: Array of counts for each bin (Y-axis data)
- `totalScores`: Total number of scores analyzed
- `bins`: Number of bins used
- `minScore`: Minimum score in the dataset
- `maxScore`: Maximum score in the dataset
- `averageScore`: Average score across all attempts

### Score Statistics Response
- `count`: Total number of scores
- `average`: Mean score
- `min`: Minimum score
- `max`: Maximum score
- `median`: 50th percentile
- `standardDeviation`: Standard deviation
- `percentiles`: Object with p10, p25, p50, p75, p90, p95, p99

## Error Handling

All endpoints return appropriate error responses:
- `400 Bad Request` for invalid parameters
- Empty arrays/objects when no data is found
- Error messages included in response for debugging

## Testing the APIs

You can test the endpoints using:

1. **Browser/Postman:** 
   - `GET http://localhost:8080/api/analytics/score-distribution`
   - `GET http://localhost:8080/api/analytics/score-statistics`

2. **With Parameters:**
   - `GET http://localhost:8080/api/analytics/score-distribution?quizId=1&bins=15`
   - `GET http://localhost:8080/api/analytics/score-statistics?quizId=2`

## Performance Considerations

- The APIs efficiently query the existing Score entity
- Filtering by quiz/assignment uses the existing microservice architecture
- No additional database queries are needed
- Response time is optimized for frontend chart rendering

## Next Steps

1. Update your frontend to use these new endpoints
2. Implement the chart components using the provided data structure
3. Add error handling in your frontend for empty responses
4. Consider adding caching if the data doesn't change frequently

The APIs are now ready for your frontend implementation!