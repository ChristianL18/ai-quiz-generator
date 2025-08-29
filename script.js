class QuizGenerator {
    constructor() {
        this.apiKey = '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';
        this.currentQuiz = null;
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.score = 0;
        
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        // Setup elements
        this.quizSetup = document.getElementById('quizSetup');
        this.quizContainer = document.getElementById('quizContainer');
        this.resultsContainer = document.getElementById('resultsContainer');
        this.loading = document.getElementById('loading');
        
        // Form elements
        this.topicInput = document.getElementById('topic');
        this.difficultySelect = document.getElementById('difficulty');
        this.numQuestionsSelect = document.getElementById('numQuestions');
        this.generateBtn = document.getElementById('generateBtn');
        
        // Quiz elements
        this.quizTitle = document.getElementById('quizTitle');
        this.currentQuestionSpan = document.getElementById('currentQuestion');
        this.totalQuestionsSpan = document.getElementById('totalQuestions');
        this.questionText = document.getElementById('questionText');
        this.answersContainer = document.getElementById('answersContainer');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        
        // Results elements
        this.scorePercentage = document.getElementById('scorePercentage');
        this.finalScore = document.getElementById('finalScore');
        this.totalScore = document.getElementById('totalScore');
        this.reviewContainer = document.getElementById('reviewContainer');
        this.newQuizBtn = document.getElementById('newQuizBtn');
    }

    bindEvents() {
        this.generateBtn.addEventListener('click', () => this.generateQuiz());
        this.prevBtn.addEventListener('click', () => this.previousQuestion());
        this.nextBtn.addEventListener('click', () => this.nextQuestion());
        this.newQuizBtn.addEventListener('click', () => this.startNewQuiz());
        
        // Allow Enter key to generate quiz
        this.topicInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.generateQuiz();
            }
        });
    }

    async generateQuiz() {
        const topic = this.topicInput.value.trim();
        if (!topic) {
            alert('Please enter a quiz topic!');
            return;
        }

        const difficulty = this.difficultySelect.value;
        const numQuestions = parseInt(this.numQuestionsSelect.value);

        this.showLoading(true);

        try {
            const quiz = await this.callOpenRouterAPI(topic, difficulty, numQuestions);
            this.currentQuiz = quiz;
            this.currentQuestionIndex = 0;
            this.userAnswers = new Array(quiz.questions.length).fill(null);
            this.score = 0;
            
            this.showQuiz();
            this.displayQuestion();
        } catch (error) {
            console.error('Error generating quiz:', error);
            alert('Failed to generate quiz. Please try again.');
        } finally {
            this.showLoading(false);
        }
    }

    async callOpenRouterAPI(topic, difficulty, numQuestions) {
        const prompt = `Create a ${difficulty} level quiz about "${topic}" with exactly ${numQuestions} multiple choice questions. 

Format your response as a JSON object with this exact structure:
{
  "title": "Quiz about [topic]",
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0
    }
  ]
}

Requirements:
- Each question should have exactly 4 options
- correctAnswer should be the index (0-3) of the correct option
- Make questions engaging and educational
- Vary the difficulty appropriately for ${difficulty} level
- Return ONLY the JSON object, no additional text`;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${this.apiKey}`,
                "HTTP-Referer": window.location.href,
                "X-Title": "AI Quiz Generator",
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "model": "deepseek/deepseek-chat-v3.1:free",
                "messages": [
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                "temperature": 0.7
            })
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const data = await response.json();
        const content = data.choices[0].message.content;
        
        // Parse the JSON response
        try {
            const quiz = JSON.parse(content);
            
            // Validate the quiz structure
            if (!quiz.questions || !Array.isArray(quiz.questions)) {
                throw new Error('Invalid quiz format');
            }
            
            // Ensure all questions have the required fields
            quiz.questions.forEach((q, index) => {
                if (!q.question || !q.options || !Array.isArray(q.options) || q.options.length !== 4 || typeof q.correctAnswer !== 'number') {
                    throw new Error(`Invalid question format at index ${index}`);
                }
            });
            
            return quiz;
        } catch (parseError) {
            console.error('Failed to parse quiz JSON:', content);
            throw new Error('Failed to parse quiz data');
        }
    }

    showLoading(show) {
        if (show) {
            this.loading.classList.remove('hidden');
            this.generateBtn.disabled = true;
        } else {
            this.loading.classList.add('hidden');
            this.generateBtn.disabled = false;
        }
    }

    showQuiz() {
        this.quizSetup.classList.add('hidden');
        this.quizContainer.classList.remove('hidden');
        this.resultsContainer.classList.add('hidden');
        
        this.quizTitle.textContent = this.currentQuiz.title;
        this.totalQuestionsSpan.textContent = this.currentQuiz.questions.length;
    }

    displayQuestion() {
        const question = this.currentQuiz.questions[this.currentQuestionIndex];
        
        this.currentQuestionSpan.textContent = this.currentQuestionIndex + 1;
        this.questionText.textContent = question.question;
        
        // Clear previous answers
        this.answersContainer.innerHTML = '';
        
        // Create answer options
        question.options.forEach((option, index) => {
            const answerDiv = document.createElement('div');
            answerDiv.className = 'answer-option';
            answerDiv.dataset.index = index;
            
            const label = document.createElement('div');
            label.className = 'answer-label';
            label.textContent = String.fromCharCode(65 + index); // A, B, C, D
            
            const text = document.createElement('span');
            text.textContent = option;
            
            answerDiv.appendChild(label);
            answerDiv.appendChild(text);
            
            // Check if this option was previously selected
            if (this.userAnswers[this.currentQuestionIndex] === index) {
                answerDiv.classList.add('selected');
            }
            
            answerDiv.addEventListener('click', () => this.selectAnswer(index));
            
            this.answersContainer.appendChild(answerDiv);
        });
        
        // Update navigation buttons
        this.prevBtn.disabled = this.currentQuestionIndex === 0;
        this.nextBtn.textContent = this.currentQuestionIndex === this.currentQuiz.questions.length - 1 ? 'Finish Quiz' : 'Next';
    }

    selectAnswer(answerIndex) {
        // Remove previous selection
        this.answersContainer.querySelectorAll('.answer-option').forEach(option => {
            option.classList.remove('selected');
        });
        
        // Add selection to clicked option
        const selectedOption = this.answersContainer.querySelector(`[data-index="${answerIndex}"]`);
        selectedOption.classList.add('selected');
        
        // Store the answer
        this.userAnswers[this.currentQuestionIndex] = answerIndex;
    }

    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.displayQuestion();
        }
    }

    nextQuestion() {
        if (this.currentQuestionIndex < this.currentQuiz.questions.length - 1) {
            this.currentQuestionIndex++;
            this.displayQuestion();
        } else {
            this.finishQuiz();
        }
    }

    finishQuiz() {
        // Calculate score
        this.score = 0;
        this.currentQuiz.questions.forEach((question, index) => {
            if (this.userAnswers[index] === question.correctAnswer) {
                this.score++;
            }
        });
        
        this.showResults();
    }

    showResults() {
        this.quizContainer.classList.add('hidden');
        this.resultsContainer.classList.remove('hidden');
        
        const percentage = Math.round((this.score / this.currentQuiz.questions.length) * 100);
        
        this.scorePercentage.textContent = `${percentage}%`;
        this.finalScore.textContent = this.score;
        this.totalScore.textContent = this.currentQuiz.questions.length;
        
        // Show question review
        this.reviewContainer.innerHTML = '';
        
        this.currentQuiz.questions.forEach((question, index) => {
            const reviewDiv = document.createElement('div');
            reviewDiv.className = `review-item ${this.userAnswers[index] === question.correctAnswer ? 'correct' : 'incorrect'}`;
            
            const questionDiv = document.createElement('div');
            questionDiv.className = 'review-question';
            questionDiv.textContent = `${index + 1}. ${question.question}`;
            
            const answerDiv = document.createElement('div');
            answerDiv.className = 'review-answer';
            
            if (this.userAnswers[index] === question.correctAnswer) {
                answerDiv.classList.add('correct');
                answerDiv.textContent = `✓ Correct: ${question.options[question.correctAnswer]}`;
            } else {
                answerDiv.classList.add('incorrect');
                const userAnswer = this.userAnswers[index] !== null ? question.options[this.userAnswers[index]] : 'No answer';
                answerDiv.innerHTML = `✗ Your answer: ${userAnswer}<br>✓ Correct answer: ${question.options[question.correctAnswer]}`;
            }
            
            reviewDiv.appendChild(questionDiv);
            reviewDiv.appendChild(answerDiv);
            
            this.reviewContainer.appendChild(reviewDiv);
        });
    }

    startNewQuiz() {
        this.resultsContainer.classList.add('hidden');
        this.quizSetup.classList.remove('hidden');
        
        // Reset form
        this.topicInput.value = '';
        this.difficultySelect.value = 'medium';
        this.numQuestionsSelect.value = '5';
        
        // Reset quiz state
        this.currentQuiz = null;
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.score = 0;
        
        // Focus on topic input
        this.topicInput.focus();
    }
}

// Initialize the quiz generator when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new QuizGenerator();
});
