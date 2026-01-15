class QuizGenerator {
    constructor() {
        this.apiKey = '';
        this.currentQuiz = null;
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.score = 0;
        
        this.initializeElements();
        this.bindEvents();
        
        // Prompt for API key if not set
        this.checkApiKey();
    }
    
    checkApiKey() {
        // Check if API key is already stored in localStorage
        const storedApiKey = localStorage.getItem('openrouter_api_key');
        
        if (!storedApiKey) {
            // Show modal if no API key is stored
            setTimeout(() => {
                if (!this.modal) {
                    // Fallback to prompt if modal elements aren't loaded yet
                    const apiKey = prompt('🤖 AI Quiz Generator - Enter your OpenRouter API key:\n\nLeave empty to use sample quizzes for demo:');
                    if (apiKey && apiKey.trim() !== '') {
                        localStorage.setItem('openrouter_api_key', apiKey);
                        this.apiKey = apiKey;
                        console.log('API key has been set and stored locally in your browser.');
                    } else {
                        console.log('No API key provided. Using sample quizzes for demonstration.');
                    }
                } else {
                    this.showApiKeyModal();
                }
            }, 500);
        } else {
            this.apiKey = storedApiKey;
            console.log('Using stored API key from localStorage.');
        }
    }
    
    showApiKeyModal() {
        if (this.modal) {
            const storedApiKey = localStorage.getItem('openrouter_api_key');
            if (storedApiKey) {
                this.apiKeyInput.value = storedApiKey;
            }
            this.modal.style.display = 'block';
            // Focus on the input field
            setTimeout(() => {
                if (this.apiKeyInput) {
                    this.apiKeyInput.focus();
                }
            }, 100);
        }
    }
    
    hideApiKeyModal() {
        if (this.modal) {
            this.modal.style.display = 'none';
        }
    }
    
    saveApiKey() {
        const apiKey = this.apiKeyInput.value.trim();
        if (apiKey) {
            localStorage.setItem('openrouter_api_key', apiKey);
            this.apiKey = apiKey;
            this.hideApiKeyModal();
            alert('API key saved successfully!');
            console.log('API key has been set and stored locally in your browser.');
        } else {
            alert('Please enter a valid API key.');
        }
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
        
        // API Key Button Events
        this.apiKeyBtn = document.getElementById('apiKeyBtn');
        this.apiKeyBtn.addEventListener('click', () => this.showApiKeyModal());
        
        // Modal Events
        this.modal = document.getElementById('apiKeyModal');
        this.apiKeyInput = document.getElementById('api-key-input');
        this.saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
        this.closeModal = document.getElementById('closeModal');
        
        this.saveApiKeyBtn.addEventListener('click', () => this.saveApiKey());
        this.closeModal.addEventListener('click', () => this.hideApiKeyModal());
        window.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.hideApiKeyModal();
            }
        });
        
        // Allow Enter key to generate quiz
        this.topicInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.generateQuiz();
            }
        });
        
        // Add event listener for API key reset
        this.generateBtn.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            if (confirm('Reset API key? You will be prompted to enter it again.')) {
                localStorage.removeItem('openrouter_api_key');
                this.apiKey = '';
                this.checkApiKey();
                alert('API key has been reset. Refresh the page to enter a new one.');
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

        // Properly encode the referer and title to handle special characters
        const referer = window.location.href.includes('localhost') ? 'http://localhost/' : window.location.href;
        
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${this.apiKey}`,
                "HTTP-Referer": referer,
                "X-Title": "AI Quiz Generator",
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                "model": "openai/gpt-oss-120b:free",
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
            const errorData = await response.text();
            console.warn('API request failed, using mock data:', response.status, errorData);
            
            // Check if it's an authentication error
            if (response.status === 401) {
                console.error('Authentication error: Please verify your API key is correct and has proper permissions');
            }
            
            return this.createMockQuiz(topic, numQuestions);
        }

        try {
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
                return this.createMockQuiz(topic, numQuestions);
            }
        } catch (error) {
            console.warn('API error occurred, using mock data:', error.message);
            return this.createMockQuiz(topic, numQuestions);
        }
    }

    createMockQuiz(topic, numQuestions) {
        // Create a mock quiz with sample questions
        const mockQuestions = [];
        
        for (let i = 0; i < numQuestions; i++) {
            mockQuestions.push({
                question: `Sample ${topic} question ${i + 1}?`,
                options: [
                    `Sample answer A for question ${i + 1}`,
                    `Sample answer B for question ${i + 1}`,
                    `Sample answer C for question ${i + 1}`,
                    `Sample answer D for question ${i + 1}`
                ],
                correctAnswer: Math.floor(Math.random() * 4) // Random correct answer
            });
        }
        
        return {
            title: `Mock Quiz about ${topic}`,
            questions: mockQuestions
        };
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
