# Question Accuracy Chart API Guide

## Overview
I've successfully implemented the Question Accuracy Chart APIs for your quiz attempt microservice. These APIs provide accuracy percentages per question, perfect for displaying question performance data in your frontend charts.

## New API Endpoints

### 1. Question Accuracy Chart Data
**Endpoint:** `GET /api/analytics/question-accuracy-chart`

**Purpose:** Get accuracy data for multiple questions to display in charts (perfect for your accuracy chart with data points: 85, 72, 90, 68, 77, 82)

**Parameters:**
- `quizId` (optional, Integer): Filter questions by specific quiz
- `assignmentId` (optional, Long): Filter questions by specific assignment
- `categoryId` (optional, Long): Filter questions by specific category
- `limit` (optional, Integer): Number of questions to return (default: 20)

**Response Example:**
```json
{
  "labels": [
    "What is the capital of France?",
    "Which planet is known as the Red Planet?",
    "How many continents are there?",
    "What is the largest ocean?",
    "Who wrote Romeo and Juliet?"
  ],
  "data": [85.0, 72.0, 90.0, 68.0, 77.0],
  "totalQuestions": 5,
  "averageAccuracy": 78.4,
  "questionDetails": [
    {
      "questionId": 123,
      "accuracy": 85.0,
      "totalAttempts": 100,
      "correctAnswers": 85,
      "questionText": "What is the capital of France?",
      "category": "Geography"
    },
    // ... more questions
  ]
}
```

### 2. Detailed Question Accuracy
**Endpoint:** `GET /api/analytics/question-accuracy-detailed`

**Purpose:** Get comprehensive accuracy data for specific questions with detailed statistics

**Parameters:**
- `quizId` (optional, Integer): Filter questions by specific quiz
- `questionIds` (optional, String): Comma-separated list of specific question IDs

**Response Example:**
```json
{
  "questions": [
    {
      "questionId": 123,
      "questionText": "What is the capital of France?",
      "category": "Geography",
      "difficulty": "Easy",
      "totalAttempts": 100,
      "correctAnswers": 85,
      "incorrectAnswers": 15,
      "accuracy": 85.0,
      "accuracyPercentage": "85.0%"
    }
    // ... more questions
  ],
  "totalQuestions": 5,
  "averageAccuracy": 78.4,
  "averageAccuracyPercentage": "78.4%",
  "quizId": 1
}
```

## Frontend Implementation Examples

### Chart.js Implementation:
```javascript
// Get question accuracy chart data
const response = await fetch('/api/analytics/question-accuracy-chart?limit=10');
const data = await response.json();

// Create chart
const ctx = document.getElementById('questionAccuracyChart').getContext('2d');
new Chart(ctx, {
    type: 'bar',
    data: {
        labels: data.labels,
        datasets: [{
            label: 'Accuracy Percentage (%)',
            data: data.data,
            backgroundColor: 'rgba(75, 192, 192, 0.6)',
            borderColor: 'rgba(75, 192, 192, 1)',
            borderWidth: 1
        }]
    },
    options: {
        responsive: true,
        scales: {
            y: {
                beginAtZero: true,
                max: 100,
                title: {
                    display: true,
                    text: 'Accuracy Percentage'
                }
            },
            x: {
                title: {
                    display: true,
                    text: 'Questions'
                }
            }
        },
        plugins: {
            tooltip: {
                callbacks: {
                    afterLabel: function(context) {
                        const questionDetail = data.questionDetails[context.dataIndex];
                        return [
                            `Attempts: ${questionDetail.totalAttempts}`,
                            `Correct: ${questionDetail.correctAnswers}`,
                            `Category: ${questionDetail.category}`
                        ];
                    }
                }
            }
        }
    }
});
```

### React Implementation:
```javascript
import { useEffect, useState } from 'react';
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

function QuestionAccuracyChart() {
    const [chartData, setChartData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchQuestionAccuracy = async () => {
            try {
                const response = await fetch('/api/analytics/question-accuracy-chart?limit=10');
                const data = await response.json();
                setChartData(data);
            } catch (error) {
                console.error('Error fetching question accuracy:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchQuestionAccuracy();
    }, []);

    if (loading) return <div>Loading question accuracy data...</div>;
    if (!chartData) return <div>No accuracy data available</div>;

    const chartConfig = {
        labels: chartData.labels,
        datasets: [{
            label: 'Accuracy Percentage (%)',
            data: chartData.data,
            backgroundColor: 'rgba(54, 162, 235, 0.6)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1
        }]
    };

    return (
        <div className="question-accuracy-chart">
            <h3>Question Accuracy Analysis</h3>
            <p>Average Accuracy: {chartData.averageAccuracy.toFixed(1)}%</p>
            <p>Total Questions: {chartData.totalQuestions}</p>
            <Bar data={chartConfig} />
        </div>
    );
}
```

## Filtering Options

### 1. By Quiz:
```
GET /api/analytics/question-accuracy-chart?quizId=1&limit=15
```
Returns accuracy for all questions in quiz ID 1.

### 2. By Assignment:
```
GET /api/analytics/question-accuracy-chart?assignmentId=123&limit=10
```
Returns accuracy for all questions in assignment ID 123.

### 3. By Category:
```
GET /api/analytics/question-accuracy-chart?categoryId=456&limit=20
```
Returns accuracy for all questions in category ID 456.

### 4. Specific Questions:
```
GET /api/analytics/question-accuracy-detailed?questionIds=123,124,125,126,127
```
Returns detailed accuracy for specific questions.

## Response Data Structure

### Chart Data Response
- `labels`: Array of question texts (truncated to 50 chars if longer)
- `data`: Array of accuracy percentages (0-100)
- `totalQuestions`: Number of questions analyzed
- `averageAccuracy`: Average accuracy across all questions
- `questionDetails`: Array of detailed question information

### Detailed Response
- `questions`: Array of detailed question objects
- `totalQuestions`: Total number of questions
- `averageAccuracy`: Average accuracy percentage
- `averageAccuracyPercentage`: Average accuracy as formatted string

## Usage Examples

### Basic Chart Data:
```javascript
// Get top 10 most accurate questions
const response = await fetch('/api/analytics/question-accuracy-chart?limit=10');
const data = await response.json();

// Use in your chart - data.data contains [85, 72, 90, 68, 77, 82, ...]
```

### Filtered by Quiz:
```javascript
// Get accuracy for questions in a specific quiz
const response = await fetch('/api/analytics/question-accuracy-chart?quizId=2&limit=20');
const data = await response.json();
```

### Detailed Analysis:
```javascript
// Get detailed accuracy for specific questions
const response = await fetch('/api/analytics/question-accuracy-detailed?questionIds=123,124,125');
const data = await response.json();

// Each question includes: totalAttempts, correctAnswers, incorrectAnswers, category, difficulty
```

## Error Handling

All endpoints return appropriate error responses:
- `400 Bad Request` for invalid parameters
- Empty arrays when no data is found
- Error messages included in response for debugging

## Performance Notes

- The APIs efficiently query existing attempt answer data
- Results are sorted by accuracy (highest first) by default
- Limited results by default (20 questions) to optimize performance
- Fallback to local database if external services are unavailable

## Integration with Your Data

This API directly provides the data you mentioned for your accuracy chart:
- **Data points format**: `[85, 72, 90, 68, 77, 82, ...]` - Available in the `data` field
- **Question identification**: Available in `labels` and `questionDetails`
- **Filtering**: By quiz, assignment, or category as needed
- **Additional metrics**: Total attempts, correct answers, categories for more detailed analysis

Your frontend can now display beautiful question accuracy charts with real data!