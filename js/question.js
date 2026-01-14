import Quiz from "./quiz.js";
/**
 * ============================================
 * QUESTION CLASS
 * ============================================
 * 
 * This class handles displaying and interacting with a single question.
 * 
 * PROPERTIES TO CREATE:
 * - quiz (Quiz) - Reference to the Quiz instance
 * - container (HTMLElement) - DOM element to render into
 * - onQuizEnd (Function) - Callback when quiz ends
 * - questionData (object) - Current question from quiz.getCurrentQuestion()
 * - index (number) - Current question index
 * - question (string) - The decoded question text
 * - correctAnswer (string) - The decoded correct answer
 * - category (string) - The decoded category name
 * - wrongAnswers (array) - Decoded incorrect answers
 * - allAnswers (array) - Shuffled array of all answers
 * - answered (boolean) - Has user answered? Starts false
 * - timerInterval (number) - The setInterval ID
 * - timeRemaining (number) - Seconds left, starts at 30 seconds
 * 
 * METHODS TO IMPLEMENT:
 * - constructor(quiz, container, onQuizEnd)
 * - decodeHtml(html) - Decode HTML entities like &amp;
 * - shuffleAnswers() - Shuffle answers randomly
 * - getProgress() - Calculate progress percentage
 * - displayQuestion() - Render the question HTML
 * - addEventListeners() - Add click handlers to answers
 * - removeEventListeners() - Cleanup handlers
 * - startTimer() - Start countdown
 * - stopTimer() - Stop countdown
 * - handleTimeUp() - When timer reaches 0
 * - checkAnswer(choiceElement) - Check if answer is correct
 * - highlightCorrectAnswer() - Show correct answer
 * - getNextQuestion() - Load next or show results
 * - animateQuestion(duration) - Transition to next
 * 
 * HTML ENTITIES:
 * The API returns text with HTML entities like:
 * - &amp; should become &
 * - &quot; should become "
 * - &#039; should become '
 * 
 * Use this trick to decode:
 * const doc = new DOMParser().parseFromString(html, 'text/html');
 * return doc.documentElement.textContent;
 * 
 * SHUFFLE ALGORITHM (Fisher-Yates):
 * for (let i = array.length - 1; i > 0; i--) {
 *   const j = Math.floor(Math.random() * (i + 1));
 *   [array[i], array[j]] = [array[j], array[i]];
 * }
 */



export default class Question {
  
  // TODO: Create constructor(quiz, container, onQuizEnd)
  // 1. Store the three parameters
  // 2. Get question data: this.questionData = quiz.getCurrentQuestion()
  // 3. Store index: this.index = quiz.currentQuestionIndex
  // 4. Decode and store: question, correctAnswer, category
  // 5. Decode wrong answers (use .map())
  // 6. Shuffle all answers
  // 7. Initialize: answered = false, timerInterval = null, timeRemaining
 constructor(quiz, container, onQuizEnd) {
  
  this.quiz = quiz;
  this.container = container;
  this.onQuizEnd = onQuizEnd;

  
  this.questionData = this.quiz.getCurrentQuestion();

  
  this.index = this.quiz.currentQuestionIndex;

  this.question = this.decodeHtml(this.questionData.question);
  this.correctAnswer =this. decodeHtml(this.questionData.correct_answer);
  this.category = this.decodeHtml(this.questionData.category);

 this.wrongAnswers = this.questionData.incorrect_answers.map((ans) => {
  return this.decodeHtml(ans);
});

  this.answers = this.shuffleAnswers();


  this.answered = false;
  this.timerInterval = null;
  this.timeRemaining = 15;
  this.warningAudio = new Audio("./sounds/countdown-beep-377323.mp3");
this.warningAudio.volume = 0.8;
}
playWarning() {
  this.warningAudio.pause();
  this.warningAudio.currentTime = 0;
  this.warningAudio.play().catch(() => {});
}

stopWarning() {
  this.warningAudio.pause();
  this.warningAudio.currentTime = 0;
}
playSound(type) {
  const sounds = {
    correct: "./sounds/correct-choice-43861.mp3",
    wrong: "./sounds/wrong-47985.mp3",
  };

  const src = sounds[type];
  if (!src) return;

  const audio = new Audio(src);
  audio.volume = 0.8;
  audio.currentTime = 0;
  audio.play().catch(() => {});
}

  
  // TODO: Create decodeHtml(html) method
  // Use DOMParser to decode HTML entities
  decodeHtml(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  return doc.documentElement.textContent;
}

  
  // TODO: Create shuffleAnswers() method
  // 1. Combine wrongAnswers and correctAnswer into one array
  // 2. Shuffle using Fisher-Yates algorithm
  // 3. Return shuffled array
  
  shuffleAnswers() {
  // 1) Combine wrongAnswers and correctAnswer into one array
  const allAnswers = this.wrongAnswers.concat([this.correctAnswer]);

  // 2) Fisher–Yates shuffle
  for (let i = allAnswers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = allAnswers[i];
    allAnswers[i] = allAnswers[j];
    allAnswers[j] = temp;
  }

  // 3) Return shuffled array
  return allAnswers;
}

  // TODO: Create getProgress() method
  // Calculate: ((index + 1) / quiz.numberOfQuestions) * 100
  // Round to whole number
 getProgress() {
  const progress = ((this.index + 1) / this.quiz.numberOfQuestions) * 100;
  return Math.round(progress);
}

  
  // TODO: Create displayQuestion() method
  // 1. Create HTML string for the question card
  //    (See index.html for the structure to use)
  // 2. Use template literals with ${} for dynamic data
  // 3. Set this.container.innerHTML = yourHTML
  // 4. Call this.addEventListeners()
  // 5. Call this.startTimer()
 displayQuestion() {
  const progress = this.getProgress(); // % progress

  const html = `
    <div class="game-card question-card">

      <div class="xp-bar-container">
        <div class="xp-bar-header">
          <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
          <span class="xp-value">Question ${this.index + 1}/${this.quiz.numberOfQuestions}</span>
        </div>
        <div class="xp-bar">
          <div class="xp-bar-fill" style="width: ${progress}%"></div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-badge category">
          <i class="fa-solid fa-bookmark"></i>
          <span>${this.category}</span>
        </div>

        <div class="stat-badge difficulty easy">
          <i class="fa-solid fa-face-smile"></i>
          <span>${this.quiz.difficulty}</span>
        </div>

        <div class="stat-badge timer">
          <i class="fa-solid fa-stopwatch"></i>
          <span class="timer-value">${this.timeRemaining}</span>s
        </div>

        <div class="stat-badge counter">
          <i class="fa-solid fa-gamepad"></i>
          <span>${this.index + 1}/${this.quiz.numberOfQuestions}</span>
        </div>
      </div>

      <h2 class="question-text">${this.question}</h2>

      <div class="answers-grid">
        <button class="answer-btn" data-answer="${this.answers[0]}">
          <span class="answer-key">1</span>
          <span class="answer-text">${this.answers[0]}</span>
        </button>

        <button class="answer-btn" data-answer="${this.answers[1]}">
          <span class="answer-key">2</span>
          <span class="answer-text">${this.answers[1]}</span>
        </button>

        <button class="answer-btn" data-answer="${this.answers[2]}">
          <span class="answer-key">3</span>
          <span class="answer-text">${this.answers[2]}</span>
        </button>

        <button class="answer-btn" data-answer="${this.answers[3]}">
          <span class="answer-key">4</span>
          <span class="answer-text">${this.answers[3]}</span>
        </button>
      </div>

      <p class="keyboard-hint">
        <i class="fa-regular fa-keyboard"></i> Press 1-4 to select
      </p>

      <div class="score-panel">
        <div class="score-item">
          <div class="score-item-label">Score</div>
          <div class="score-item-value">${this.quiz.score}</div>
        </div>
      </div>
    </div>
  `;

  this.container.innerHTML = html;
  this.addEventListeners();
  this.startTimer();
}

  
  // TODO: Create addEventListeners() method
  // 1. Get all answer buttons: document.querySelectorAll('.answer-btn')
  // 2. Add click event to each: call this.checkAnswer(button)
  // 3. Add keyboard support: listen for keys 1-4
  //    Valid keys are: ['1', '2', '3', '4']
 addEventListeners() {
  this.answerButtons = this.container.querySelectorAll(".answer-btn");

  this.answerButtons.forEach((button) => {
    button.addEventListener("click", (e) => {
      const clickedButton = e.currentTarget; 
      this.checkAnswer(clickedButton);
    });
  });

  
  this.onKeyDown = (e) => {
    const validKeys = ["1", "2", "3", "4"];
    if (!validKeys.includes(e.key)) return;

    const index = Number(e.key) - 1; 
    const button = this.answerButtons[index];

    if (button) {
      this.checkAnswer(button); 
    }
  };

  document.addEventListener("keydown", this.onKeyDown);
}


  // TODO: Create removeEventListeners() method
  // Remove any keyboard listeners you added
  removeEventListeners() {
  document.removeEventListener("keydown", this.onKeyDown);
}

 
  // TODO: Create startTimer() method
  // 1. Get timer display element
  // 2. Use setInterval to run every 1000ms (1 second)
  // 3. Decrement timeRemaining
  // 4. Update the display
  // 5. If timeRemaining <= 10 seconds, add 'warning' class
  // 6. If timeRemaining <= 0, call stopTimer() and handleTimeUp()
  
startTimer() {
  const timerEl = this.container.querySelector(".timer-value");
  if (!timerEl) return;

  if (this.timerInterval) clearInterval(this.timerInterval);

  timerEl.textContent = this.timeRemaining;

  this.timerInterval = setInterval(() => {
    this.timeRemaining--;
    timerEl.textContent = this.timeRemaining;

    if (this.timeRemaining <= 10 && this.timeRemaining > 5) {
      timerEl.classList.add("warning");
    }

    if (this.timeRemaining <= 5 && this.timeRemaining > 0) {
      timerEl.classList.remove("warning");
      timerEl.classList.add("danger");
      this.playWarning(); 
    }

    if (this.timeRemaining <= 0) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
      this.stopWarning(); 
      this.handleTimeUp();
    }
  }, 1000);
}





  // TODO: Create stopTimer() method
  // Use clearInterval(this.timerInterval)
 stopTimer() {
  clearInterval(this.timerInterval);
  this.timerInterval = null;
}

  
  // TODO: Create handleTimeUp() method
  // 1. Set answered = true
  // 2. Call removeEventListeners()
  // 3. Show correct answer (add 'correct' class)
  // 4. Show "TIME'S UP!" message
  // 5. Call animateQuestion() after a delay
 handleTimeUp() {
  this.answered = true;
  this.removeEventListeners();

  document
    .querySelector(`.answer-btn[data-answer="${this.correctAnswer}"]`)
    ?.classList.add("correct");

  const answersGrid = document.querySelector(".answers-grid");
  if (answersGrid && !document.querySelector(".time-up-message")) {
    const msg = document.createElement("div");
    msg.className = "time-up-message";
    msg.innerHTML = `<i class="fa-solid fa-clock"></i> TIME'S UP!`;
    answersGrid.before(msg); 
  }

  setTimeout(() => this.animateQuestion(), 1500);
}

  
  // TODO: Create checkAnswer(choiceElement) method
  // 1. If already answered, return early
  // 2. Set answered = true
  // 3. Stop the timer
  // 4. Get selected answer from data-answer attribute
  // 5. Compare with correctAnswer (case insensitive)
  // 6. If correct: add 'correct' class, call quiz.incrementScore()
  // 7. If wrong: add 'wrong' class, call highlightCorrectAnswer()
  // 8. Disable other buttons (add 'disabled' class)
  // 9. Call animateQuestion()
checkAnswer(choiceElement) {
  if (this.answered) return;

  this.answered = true;

  clearInterval(this.timerInterval);
  this.timerInterval = null;

  this.stopWarning(); 

  const selectedAnswer = choiceElement.dataset.answer;

  if (selectedAnswer === this.correctAnswer) {
    choiceElement.classList.add("correct");
    this.quiz.incrementScore();
    this.playSound("correct"); 
  } else {
    choiceElement.classList.add("wrong");
    this.playSound("wrong");   

    this.container.querySelectorAll(".answer-btn").forEach((btn) => {
      if (btn.dataset.answer === this.correctAnswer) {
        btn.classList.add("correct");
      }
    });
  }

  this.container.querySelectorAll(".answer-btn").forEach((btn) => {
    btn.disabled = true;
    btn.classList.add("disabled");
  });

  this.animateQuestion();
}



  
  // TODO: Create highlightCorrectAnswer() method
  // Find the button with correct answer and add 'correct-reveal' class
  highlightCorrectAnswer() {
  this.container
    .querySelector(`.answer-btn[data-answer="${this.correctAnswer}"]`)
    ?.classList.add("correct");
}

  
  // TODO: Create getNextQuestion() method
  // 1. Call quiz.nextQuestion()
  // 2. If returns true: create new Question and display it
  // 3. If returns false: show results using quiz.endQuiz()
  //    Also add click listener to Play Again button
  
 getNextQuestion() {
  const hasNext = this.quiz.nextQuestion();

  if (hasNext) {
    const q = new Question(this.quiz, this.container, this.onQuizEnd);
    q.displayQuestion();
  } else {
    this.container.innerHTML = this.quiz.endQuiz();

    this.container.querySelector(".btn-restart")?.addEventListener("click", () => {
      this.onQuizEnd?.();
    });
  }
}


  // TODO: Create animateQuestion(duration) method
  // 1. Wait for 1500ms (transition delay)
  // 2. Add 'exit' class to question card
  // 3. Wait for duration
  // 4. Call getNextQuestion()
  animateQuestion(duration) {
  setTimeout(() => {
    const card = this.container.querySelector(".question-card");
    if (card) card.classList.add("exit");

    setTimeout(() => {
      this.getNextQuestion();
    }, duration);

  }, 1500);
}

}
