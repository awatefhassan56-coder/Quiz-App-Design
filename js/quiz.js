
/**
 * ============================================
 * QUIZ CLASS
 * ============================================
 * 
 * This class manages the entire quiz game state.
 * 
 * PROPERTIES TO CREATE:
 * - category (string) - The selected category ID
 * - difficulty (string) - easy, medium, or hard
 * - numberOfQuestions (number) - How many questions
 * - playerName (string) - The player's name
 * - score (number) - Current score, starts at 0
 * - questions (array) - Questions from API, starts empty
 * - currentQuestionIndex (number) - Which question we're on, starts at 0
 * 
 * 
 * METHODS TO IMPLEMENT:
 * - constructor(category, difficulty, numberOfQuestions, playerName)
 * - async getQuestions() - Fetch questions from API
 * - buildApiUrl() - Create the API URL with parameters
 * - incrementScore() - Add 1 to score
 * - getCurrentQuestion() - Get the current question object
 * - nextQuestion() - Move to next question, return true/false
 * - isComplete() - Check if quiz is finished
 * - getScorePercentage() - Calculate percentage (0-100)
 * - saveHighScore() - Save to localStorage
 * - getHighScores() - Load from localStorage
 * - isHighScore() - Check if current score qualifies
 * - endQuiz() - Generate results screen HTML
 * 
 */

 
export default class Quiz {
  
  // TODO: Create constructor
  // Initialize all properties mentioned above
   constructor(category,difficulty,numberOfQuestions,playerName) {
    this.category=category;
    this.difficulty=difficulty;
    this.numberOfQuestions=numberOfQuestions;
    this.playerName=playerName;
    this.score = 0;
    this.questions = [];
    this.currentQuestionIndex = 0;


  }
 
  
  // TODO: Create async getQuestions() method
  // 1. Build the API URL using buildApiUrl()
  // 2. Use fetch() to get data
  // 3. Check if response.ok, throw error if not
  // 4. Parse JSON: const data = await response.json()
  // 5. Check if data.response_code === 0 (success)
  // 6. Store data.results in this.questions
  // 7. Return this.questions
async getQuestions() {
  const url = this.buildApiUrl();

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} - ${response.statusText}`);
    }

    const json = await response.json();

    
    if (json.response_code !== 0) {
      throw new Error(`OpenTDB response_code: ${json.response_code} (no questions returned)`);
    }

    if (!json?.results) {
      throw new Error("API response has no 'results'");
    }

    this.questions = json.results;
console.log(this.questions);
    return this.questions;

  } catch (err) {
    console.error("getQuestions error:", err);
    throw err;
  }
}

  
  // TODO: Create buildApiUrl() method
  // Use URLSearchParams to build query string
  // Example result: "https://opentdb.com/api.php?amount=10&difficulty=easy"
 buildApiUrl() {
  const baseUrl = "https://opentdb.com/api.php";
  const params = new URLSearchParams();

  params.set("amount", this.numberOfQuestions);

  if (this.category && this.category !== "any") {
    params.set("category", this.category);
  }

  if (this.difficulty && this.difficulty !== "any") {
    params.set("difficulty", this.difficulty);
  }
console.log(`${baseUrl}?${params.toString()}`);
  return `${baseUrl}?${params.toString()}`;
}

  
  // TODO: Create incrementScore() method
  // Simply add 1 to this.score
  incrementScore() {
    this.score += 1;
  }

  // TODO: Create getCurrentQuestion() method
  // Return this.questions[this.currentQuestionIndex]
  // Return null if index is out of bounds
  getCurrentQuestion() {
    if (this.currentQuestionIndex < 0 || this.currentQuestionIndex >= this.questions.length) {
      return null;
    }
    return this.questions[this.currentQuestionIndex];
  }
  
  
  // TODO: Create nextQuestion() method
  // Increment currentQuestionIndex
  // Return true if there are more questions
  // Return false if quiz is complete
   nextQuestion() {
    this.currentQuestionIndex += 1;
    return this.currentQuestionIndex < this.questions.length;
  }

  
  // TODO: Create isComplete() method
  // Return true if currentQuestionIndex >= questions.length
  
isComplete() {
  return this.currentQuestionIndex >= this.questions.length;
}
  
  // TODO: Create getScorePercentage() method
  // Calculate: (score / numberOfQuestions) * 100
  // Round to whole number using Math.round()
  getScorePercentage() {
  if (!this.numberOfQuestions) return 0;
  return Math.round((this.score / this.numberOfQuestions) * 100);
}

  
  // TODO: Create saveHighScore() method
  // 1. Get existing high scores using getHighScores()
  // 2. Create new score object: { name, score, total, percentage, difficulty, date }
  // 3. Push to array
  // 4. Sort by percentage (highest first)
  // 5. Keep only top 10
  // 6. Save to localStorage using JSON.stringify()
 
saveHighScore() {
  const highScores = this.getHighScores();

  const newScore = {
    name: this.name,
    score: this.score,
    total: this.numberOfQuestions,
    percentage: this.getScorePercentage(),
    difficulty: this.difficulty,
    date: new Date().toISOString()
  };

  highScores.push(newScore);

  highScores.sort(function(a, b) {
    return b.percentage - a.percentage;
  });

  const top10 = highScores.slice(0, 10);

  localStorage.setItem("quizHighScores", JSON.stringify(top10));
}
  
  // TODO: Create getHighScores() method
  // 1. Get from localStorage using 'quizHighScores' key
  // 2. Parse JSON
  // 3. Return array (or empty array if nothing saved)
  // Wrap in try/catch for safety
  getHighScores() {
  try {
    const data = localStorage.getItem("quizHighScores");
    if (!data) return [];
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}
  
  // TODO: Create isHighScore() method
  // Return true if:
  // - Less than 10 saved, OR
  // - Current percentage beats the lowest saved score
  isHighScore() {
  const highScores = this.getHighScores();
  const currentPercentage = this.getScorePercentage();

  if (highScores.length < 10) return true;

  const lowestSaved = highScores[highScores.length - 1].percentage; 
  return currentPercentage > lowestSaved;
}

  

  
  
  // TODO: Create endQuiz() method
  // 1. Calculate percentage
  // 2. Check if it's a high score
  // 3. If yes, save it (BEFORE getting high scores for display)
  // 4. Get high scores (AFTER saving)
  // 5. Return HTML string for results screen
  //    (See index.html for the HTML structure to use)
endQuiz() {
  const scorePercentage = this.getScorePercentage();

  const isHigh = this.isHighScore();

  if (isHigh) {
    this.saveHighScore();
  }

  const scores = this.getHighScores();

  let leaderboardItems = "";
  for (let i = 0; i < scores.length; i++) {
    let cls = "leaderboard-item";
    if (i === 0) cls += " gold";
    else if (i === 1) cls += " silver";
    else if (i === 2) cls += " bronze";

    leaderboardItems += `
      <li class="${cls}">
        <span class="leaderboard-rank">#${i + 1}</span>
        <span class="leaderboard-name">${scores[i].name}</span>
        <span class="leaderboard-score">${scores[i].percentage}%</span>
      </li>
    `;
  }

  const newRecordBadge = isHigh
    ? `
      <div class="new-record-badge">
        <i class="fa-solid fa-star"></i> New High Score!
      </div>
    `
    : "";

  return `
    <div class="game-card results-card">
      <h2 class="results-title">Quiz Complete!</h2>
      <p class="results-score-display">${this.score}/${this.numberOfQuestions}</p>
      <p class="results-percentage">${scorePercentage}% Accuracy</p>

      ${newRecordBadge}

      <div class="leaderboard">
        <h4 class="leaderboard-title">
          <i class="fa-solid fa-trophy"></i> Leaderboard
        </h4>
        <ul class="leaderboard-list">
          ${leaderboardItems}
        </ul>
      </div>

      <div class="action-buttons">
        <button class="btn-restart">
          <i class="fa-solid fa-rotate-right"></i> Play Again
        </button>
      </div>
    </div>
  `;
}

  
}
