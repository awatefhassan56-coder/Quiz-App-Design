import Quiz from "./quiz.js";
import Question from "./question.js";
/**
 * ============================================
 * MAIN ENTRY POINT (index.js)
 * ============================================
 * 
 * This file is the starting point of your application.
 * It handles:
 * - Getting DOM elements
 * - Form validation
 * - Starting the quiz
 * - Loading/error states
 * 
 * DOM ELEMENTS TO GET:
 * - quizOptionsForm: #quizOptions
 * - playerNameInput: #playerName
 * - categoryInput: #categoryMenu
 * - difficultyOptions: #difficultyOptions
 * - questionsNumber: #questionsNumber
 * - startQuizBtn: #startQuiz
 * - questionsContainer: .questions-container
 * 
 * FUNCTIONS TO IMPLEMENT:
 * - showLoading() - Display loading spinner
 * - hideLoading() - Remove loading spinner
 * - showError(message) - Display error card
 * - validateForm() - Check if form is valid
 * - showFormError(message) - Show error on form
 * - resetToStart() - Reset to initial state
 * - startQuiz() - Main function to start quiz
 */



// ============================================
// TODO: Get DOM Element References
// ============================================
// Use document.getElementById() and document.querySelector()
const startQuizBtn = document.getElementById("startQuiz");
const playerNameInput = document.getElementById("playerName");
const categoryInput = document.getElementById("categoryMenu");
const difficultyInput = document.getElementById("difficultyOptions");
const questionsNumberInput = document.getElementById("questionsNumber");
let questionsContainer = document.querySelector(".questions-container");
const quizOptionsForm = document.getElementById("quizOptions");


// ============================================
// TODO: Create variable to store current quiz
// ============================================
let currentQuiz = null;


// ============================================
// TODO: Create showLoading() function
// ============================================
// Set questionsContainer.innerHTML to loading HTML
// See index.html for the HTML structure
function showLoading() {
  questionsContainer.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
  `;
}

// ============================================
// TODO: Create hideLoading() function
// ============================================
// Find and remove the loading overlay
function hideLoading() {
  questionsContainer.innerHTML = ``;
}

// ============================================
// TODO: Create showError(message) function
// ============================================
// Set questionsContainer.innerHTML to error HTML
// Include the message parameter in the display
// Add click listener to retry button that calls resetToStart()
function showError(message) {
  questionsContainer.innerHTML = `
    <div class="error-box">
      <div class="form-error">
        <i class="fa-solid fa-circle-exclamation"></i> ${message}
      </div>

      <button id="retryBtn" class="btn btn-primary">
        Retry
      </button>
    </div>
  `;

  document.getElementById("retryBtn").addEventListener("click", resetToStart);
}

// ============================================
// TODO: Create validateForm() function
// ============================================
// Return object: { isValid: boolean, error: string | null }
// Check:
// 1. questionsNumber has a value
// 2. Value is >= 1 (minimum questions)
// 3. Value is <= 50 (maximum questions)
function validateForm() {
  const value = Number(questionsNumberInput.value);

  if (!value) {
    return { isValid: false, error: "Please enter the number of questions." };
  }

  if (value < 1 || value > 50) {
    return { isValid: false, error: "Number of questions must be between 1 and 50." };
  }

  return { isValid: true, error: null };
}

// ============================================
// TODO: Create showFormError(message) function
// ============================================
// Create error div with class 'form-error'
// Insert before the start button
// Remove after 3 seconds with fade effect
function showFormError(message) {
  const errorDiv = document.createElement("div");
  errorDiv.className = "form-error";
  errorDiv.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;

  startQuizBtn.parentNode.insertBefore(errorDiv, startQuizBtn);

  setTimeout(() => errorDiv.classList.add("fade"), 2500);
  setTimeout(() => errorDiv.remove(), 3000);
}

// ============================================
// TODO: Create resetToStart() function
// ============================================
// 1. Clear questionsContainer
// 2. Reset form values
// 3. Show the form (remove 'hidden' class)
// 4. Set currentQuiz = null
function resetToStart() {
  questionsContainer.innerHTML = ``;
  playerNameInput.value = "";
  categoryInput.value = "";
  difficultyInput.value = "";
  questionsNumberInput.value = "";
  quizOptionsForm.classList.remove("hidden");
  currentQuiz = null;
}

// ============================================
// TODO: Create async startQuiz() function
// ============================================
// This is the main function, called when Start button is clicked
//
// Steps:
// 1. Validate the form
// 2. If not valid, show error and return
// 3. Get form values:
//    - playerName (use 'Player' if empty)
//    - category
//    - difficulty
//    - numberOfQuestions
// 4. Create new Quiz instance
// 5. Hide the form (add 'hidden' class)
// 6. Show loading spinner
// 7. Try to fetch questions:
//    - await currentQuiz.getQuestions()
//    - Hide loading
//    - Check if questions exist
//    - Create first Question and display it
// 8. Catch any errors:
//    - Hide loading
//    - Show error message
async function startQuiz() {
  const result = validateForm();
  if (!result.isValid) {
    showFormError(result.error);
    return;
  }

  let playerName = playerNameInput.value.trim();
  if (!playerName) playerName = "Player";

  const category = categoryInput.value;
  const difficulty = difficultyInput.value;
  const numberOfQuestions = Number(questionsNumberInput.value);

  currentQuiz = new Quiz(category, difficulty, numberOfQuestions, playerName);

  quizOptionsForm.classList.add("hidden");
  showLoading();

  try {
    const questions = await currentQuiz.getQuestions();
    hideLoading();

    if (!questions || questions.length === 0) {
      showError("No questions found. Try different options.");
      return;
    }

    currentQuiz.questions = questions;

    const firstQuestion = new Question(
      currentQuiz,
      questionsContainer,
      resetToStart
    );
    firstQuestion.displayQuestion();

  } catch (err) {
    hideLoading();

    showError(err.message || "Something went wrong while fetching questions.");
    quizOptionsForm.classList.remove("hidden");
  }
}



// ============================================
// TODO: Add Event Listeners
// ============================================
// 1. startQuizBtn click -> call startQuiz()
// 2. questionsNumber keydown -> if Enter, call startQuiz()
startQuizBtn.addEventListener("click", startQuiz);

questionsNumberInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") startQuiz();
});
