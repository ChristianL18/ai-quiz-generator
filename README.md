# 🧠 AI Quiz Generator

A modern web application that generates custom quizzes on any topic using AI. Built with security and privacy in mind.

## ✨ Features

- **AI-Powered Quiz Generation**: Uses OpenRouter API with free models
- **Privacy-First**: API keys stored locally in browser (never transmitted)
- **Customizable Options**: Choose topic, difficulty level, and number of questions
- **Interactive Interface**: Beautiful, modern UI with smooth animations
- **Real-time Scoring**: Instant feedback and detailed results
- **Question Review**: See correct answers and explanations after completion
- **Mobile Friendly**: Fully responsive design for all devices

## 🔐 Security Notice

- API keys are stored **only** in your browser's localStorage
- **Never** stored in the code or transmitted to any server except OpenRouter
- No API keys are hardcoded in the source code
- Perfect for public repositories and sharing

## 🚀 How to Use

1. **Open the Application**: Open `index.html` in your web browser
2. **Enter API Key**: You will be prompted to enter your OpenRouter API key (stored locally in your browser)
3. **Enter Quiz Details**:
   - Topic: Any subject you want to be quizzed on (e.g., "JavaScript", "World History", "Biology")
   - Difficulty: Choose from Easy, Medium, or Hard
   - Questions: Select 5, 10, or 15 questions
4. **Generate Quiz**: Click "Generate Quiz" and wait for AI to create your questions
5. **Take the Quiz**: Answer each question by clicking on your choice
6. **Navigate**: Use Previous/Next buttons to move between questions
7. **View Results**: See your score and review all questions with correct answers

## 💻 Local Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Or simply open `index.html` directly in your browser.

## 🌐 Deployment

### Deploy to Vercel (Recommended)

1. Fork this repository to your GitHub account
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project" and select your forked repository
4. Vercel will automatically detect this is a static site and deploy it
5. In your deployed app, you'll be prompted to enter your API key in the browser

### Deploy to Netlify

1. Fork this repository
2. Go to [netlify.com](https://netlify.com) and sign in
3. Drag and drop the folder or connect your GitHub repo
4. Deploy as a static site

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **API**: OpenRouter API with free models
- **Styling**: Custom CSS with glass-morphism and animations
- **Architecture**: Client-side only application with secure API key handling

## 🧪 Supported Browsers

- Chrome (recommended)
- Firefox
- Safari
- Edge

## 📁 File Structure

```
quiz-generator/
├── index.html          # Main HTML structure
├── styles.css          # CSS styling and animations
├── script.js           # JavaScript logic and API integration
├── package.json        # Node.js dependencies
├── .gitignore          # Git ignore file
└── README.md           # This file
```

## 🤝 Contributing

Feel free to submit issues and enhancement requests! All contributions are welcome.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

Enjoy creating and taking AI-generated quizzes! 🎉
