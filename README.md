# 🧠 AI Quiz Generator

A modern web application that generates custom quizzes on any topic using the OpenRouter AI API.

## Features

- **AI-Powered Quiz Generation**: Uses DeepSeek Chat v3.1 model via OpenRouter API
- **Customizable Options**: Choose topic, difficulty level, and number of questions
- **Interactive Interface**: Modern, responsive UI with smooth animations
- **Real-time Scoring**: Instant feedback and detailed results
- **Question Review**: See correct answers and explanations after completion
- **Mobile Friendly**: Fully responsive design for all devices

## How to Use

1. **Open the Application**: Open `index.html` in your web browser
2. **Enter Quiz Details**:
   - Topic: Any subject you want to be quizzed on (e.g., "JavaScript", "World History", "Biology")
   - Difficulty: Choose from Easy, Medium, or Hard
   - Questions: Select 5, 10, or 15 questions
3. **Generate Quiz**: Click "Generate Quiz" and wait for AI to create your questions
4. **Take the Quiz**: Answer each question by clicking on your choice
5. **Navigate**: Use Previous/Next buttons to move between questions
6. **View Results**: See your score and review all questions with correct answers

## Technical Details

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **API**: OpenRouter API with DeepSeek Chat v3.1 model
- **Styling**: Modern gradient design with smooth animations
- **Responsive**: Mobile-first design approach

## API Configuration

The application uses the OpenRouter API key provided. The API key is securely integrated into the application for quiz generation.

**Security Note**: In a production environment, you should:
- Store API keys on the server side
- Implement proper authentication
- Add rate limiting and error handling

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## File Structure

```
quiz-generator/
├── index.html          # Main HTML structure
├── styles.css          # CSS styling and animations
├── script.js           # JavaScript logic and API integration
└── README.md           # This file
```

## Troubleshooting

- **Quiz not generating**: Check your internet connection and try again
- **API errors**: The free tier has rate limits; wait a moment and retry
- **Display issues**: Ensure you're using a modern browser with JavaScript enabled

Enjoy creating and taking AI-generated quizzes! 🎉
