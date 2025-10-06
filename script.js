const instructionPage = document.getElementById("instruction-page");
const quizPage = document.getElementById("quiz-page");
const resultPage = document.getElementById("result-page");

const startQuizBtn = document.getElementById("start-quiz-btn");
const restartBtn = document.getElementById("restart-btn");

const timerDisplay = document.getElementById("timer");
const questionNav = document.getElementById("question-nav");
const attemptDisplay = document.getElementById("attempt-display");

const questionText = document.getElementById("question-text");
const answerButtons = document.getElementById("answer-buttons");
const resultSummary = document.getElementById("result-summary");

const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const skipBtn = document.getElementById("skip-btn");
const reviewBtn = document.getElementById("review-btn");
const submitBtn = document.getElementById("submit-btn");

let currentQuestionIndex = 0;
let score = 0;
let timer;
let timeLeft = 30 * 60; // 30 minutes
let answeredQuestions = new Set();
let reviewQuestions = new Set();

// 15 Real Questions
const questions = [
  {
    question: "Which of the following is a JavaScript framework?",
    answers: [
      { text: "Python", correct: false },
      { text: "React", correct: true },
      { text: "Laravel", correct: false },
      { text: "Django", correct: false },
    ],
  },
  {
    question: "Who is the Prime Minister of India?",
    answers: [
      { text: "Narendra Modi", correct: true },
      { text: "Rahul Gandhi", correct: false },
      { text: "Amit Shah", correct: false },
      { text: "Arvind Kejriwal", correct: false },
    ],
  },
  {
    question: "What is 4 + 3?",
    answers: [
      { text: "9", correct: false },
      { text: "7", correct: true },
      { text: "8", correct: false },
      { text: "2", correct: false },
    ],
  },
  {
    question: "HTML stands for?",
    answers: [
      { text: "Hyper Text Makeup Language", correct: false },
      { text: "Hyper Text Markup Language", correct: true },
      { text: "Hyperlinks Text Markup Language", correct: false },
      { text: "Home Tool Markup Language", correct: false },
    ],
  },
  {
    question: "CSS is used for?",
    answers: [
      { text: "Structuring web pages", correct: false },
      { text: "Styling web pages", correct: true },
      { text: "Programming", correct: false },
      { text: "Database creation", correct: false },
    ],
  },
  {
    question: "JS stands for?",
    answers: [
      { text: "Java Syntax", correct: false },
      { text: "JavaScript", correct: true },
      { text: "Just Script", correct: false },
      { text: "JSON", correct: false },
    ],
  },
  {
    question: "DOM stands for?",
    answers: [
      { text: "Document Object Model", correct: true },
      { text: "Data Object Model", correct: false },
      { text: "Document Oriented Model", correct: false },
      { text: "Dynamic Object Model", correct: false },
    ],
  },
  {
    question: "CSS property to change text color?",
    answers: [
      { text: "font-color", correct: false },
      { text: "text-color", correct: false },
      { text: "color", correct: true },
      { text: "background-color", correct: false },
    ],
  },
  {
    question: "Which HTML tag is used for a line break?",
    answers: [
      { text: "<br>", correct: true },
      { text: "<lb>", correct: false },
      { text: "<break>", correct: false },
      { text: "<line>", correct: false },
    ],
  },
  {
    question: "Which of these is not a JS data type?",
    answers: [
      { text: "Boolean", correct: false },
      { text: "Number", correct: false },
      { text: "Float", correct: true },
      { text: "String", correct: false },
    ],
  },
  {
    question: "Which operator is used for assignment in JS?",
    answers: [
      { text: "=", correct: true },
      { text: "==", correct: false },
      { text: "===", correct: false },
      { text: "+=", correct: false },
    ],
  },
  {
    question: "Which HTML attribute specifies an alternate text for an image?",
    answers: [
      { text: "title", correct: false },
      { text: "alt", correct: true },
      { text: "src", correct: false },
      { text: "name", correct: false },
    ],
  },
  {
    question: "Which CSS property controls the text size?",
    answers: [
      { text: "font-style", correct: false },
      { text: "text-size", correct: false },
      { text: "font-size", correct: true },
      { text: "text-style", correct: false },
    ],
  },
  {
    question: "Which HTML tag is used for a table row?",
    answers: [
      { text: "<tr>", correct: true },
      { text: "<td>", correct: false },
      { text: "<table>", correct: false },
      { text: "<row>", correct: false },
    ],
  },
  {
    question: "What does JSON stand for?",
    answers: [
      { text: "JavaScript Object Notation", correct: true },
      { text: "Java Standard Output Notation", correct: false },
      { text: "JavaScript Output Number", correct: false },
      { text: "Java Syntax Object", correct: false },
    ],
  },
];

startQuizBtn.addEventListener("click", startQuiz);
restartBtn.addEventListener("click", () => location.reload());
prevBtn.addEventListener("click", prevQuestion);
nextBtn.addEventListener("click", nextQuestion);
skipBtn.addEventListener("click", skipQuestion);
reviewBtn.addEventListener("click", markForReview);
submitBtn.addEventListener("click", endQuiz);

function startQuiz() {
  instructionPage.classList.remove("active");
  quizPage.classList.add("active");
  generateQuestionButtons();
  showQuestion(0);
  startTimer();
}

function generateQuestionButtons() {
  questionNav.innerHTML = "";
  questions.forEach((_, i) => {
    const btn = document.createElement("button");
    btn.innerText = i + 1;
    btn.classList.add("question-btn");
    btn.addEventListener("click", () => showQuestion(i));
    questionNav.appendChild(btn);
  });
}

function showQuestion(index) {
  currentQuestionIndex = index;
  const navBtns = questionNav.querySelectorAll(".question-btn");

  navBtns.forEach((b, i) => {
    b.classList.remove("active");
    if (i === index && !b.classList.contains("correct") && !b.classList.contains("wrong")) {
      b.classList.add("active");
    }
    if (reviewQuestions.has(i)) b.classList.add("review");
  });

  const question = questions[index];
  questionText.innerText = question.question;
  answerButtons.innerHTML = "";

  question.answers.forEach(ans => {
    const btn = document.createElement("button");
    btn.innerText = ans.text;
    btn.classList.add("btn");
    btn.disabled = answeredQuestions.has(index);
    btn.addEventListener("click", () => selectAnswer(btn, ans.correct));
    answerButtons.appendChild(btn);
  });

  updateAttemptDisplay();
}

function selectAnswer(button, isCorrect) {
  const buttons = answerButtons.querySelectorAll(".btn");
  buttons.forEach(b => b.disabled = true);

  const navBtns = questionNav.querySelectorAll(".question-btn");
  const navBtn = navBtns[currentQuestionIndex];

  if (isCorrect) {
    button.classList.add("correct");
    navBtn.classList.remove("wrong", "review");
    navBtn.classList.add("correct");
    score += 2;
  } else {
    button.classList.add("wrong");
    navBtn.classList.remove("correct", "review");
    navBtn.classList.add("wrong");
  }

  answeredQuestions.add(currentQuestionIndex);
  reviewQuestions.delete(currentQuestionIndex);
  updateAttemptDisplay();
}

function nextQuestion() {
  if (currentQuestionIndex < questions.length - 1) showQuestion(currentQuestionIndex + 1);
}

function prevQuestion() {
  if (currentQuestionIndex > 0) showQuestion(currentQuestionIndex - 1);
}

function skipQuestion() {
  if (currentQuestionIndex < questions.length - 1) showQuestion(currentQuestionIndex + 1);
}

function markForReview() {
  const navBtns = questionNav.querySelectorAll(".question-btn");
  const navBtn = navBtns[currentQuestionIndex];

  if (!answeredQuestions.has(currentQuestionIndex)) {
    reviewQuestions.add(currentQuestionIndex);
    navBtn.classList.add("review");
  }
}

function updateAttemptDisplay() {
  attemptDisplay.textContent = `Attempted: ${answeredQuestions.size} / ${questions.length}`;
}

function startTimer() {
  timer = setInterval(() => {
    timeLeft--;
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `Time Left: ${minutes}:${seconds.toString().padStart(2, "0")}`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      endQuiz();
    }
  }, 1000);
}

function endQuiz() {
  clearInterval(timer);
  quizPage.classList.remove("active");
  resultPage.classList.add("active");

  const correctAnswers = score / 2;
  const wrongAnswers = questions.length - correctAnswers;
  const percentage = ((score / (questions.length * 2)) * 100).toFixed(2);

  resultSummary.innerHTML = `
    ✅ Correct Answers: ${correctAnswers}<br>
    ❌ Wrong Answers: ${wrongAnswers}<br>
    💯 Total Score: ${score} / ${questions.length*2}<br>
    📊 Percentage: ${percentage}%
  `;
}
