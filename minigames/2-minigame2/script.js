class TriviaGame {
  constructor() {
    this.currentQuestionIndex = 0
    this.score = 0
    this.questions = [
      {
        question: "Primeiro filme que assistimos juntos:",
        answers: [
          { text: "a) O segredo dos animais", correct: false },
          { text: "b) Projeto X", correct: true },
          { text: "c) Interestelar", correct: false },
          { text: "d) Bastardos Inglórios", correct: false },
        ],
      },
      {
        question: "Cor do prato favorito do pai que eu quebrei:",
        answers: [
          { text: "a) Azul", correct: false },
          { text: "b) Laranja", correct: false },
          { text: "c) Marrom", correct: true },
          { text: "d) Branco", correct: false },
        ],
      },
    ]
    this.init()
  }

  init() {
    this.updateDisplay()
    this.showQuestion()
  }

  updateDisplay() {
    document.getElementById("currentQuestion").textContent = this.currentQuestionIndex + 1
    document.getElementById("totalQuestions").textContent = this.questions.length
    document.getElementById("score").textContent = this.score
  }

  showQuestion() {
    if (this.currentQuestionIndex >= this.questions.length) {
      this.showResults()
      return
    }

    const question = this.questions[this.currentQuestionIndex]
    document.getElementById("questionText").textContent = question.question

    const answersContainer = document.getElementById("answersContainer")
    answersContainer.innerHTML = ""

    question.answers.forEach((answer, index) => {
      const button = document.createElement("button")
      button.className = "answer-btn"
      button.textContent = answer.text
      button.addEventListener("click", () => this.selectAnswer(index))
      answersContainer.appendChild(button)
    })
  }

  selectAnswer(selectedIndex) {
    const question = this.questions[this.currentQuestionIndex]
    const buttons = document.querySelectorAll(".answer-btn")

    // Disable all buttons
    buttons.forEach((btn) => btn.classList.add("disabled"))

    // Show correct/incorrect
    buttons.forEach((btn, index) => {
      if (question.answers[index].correct) {
        btn.classList.add("correct")
      } else if (index === selectedIndex && !question.answers[index].correct) {
        btn.classList.add("incorrect")
      }
    })

    // Update score
    if (question.answers[selectedIndex].correct) {
      this.score++
      this.updateDisplay()
    }

    // Move to next question after delay
    setTimeout(() => {
      this.currentQuestionIndex++
      this.showQuestion()
    }, 2000)
  }

  showResults() {
    document.getElementById("questionContainer").classList.add("hidden")
    document.getElementById("resultScreen").classList.remove("hidden")

    document.getElementById("finalScore").textContent = this.score
    document.getElementById("maxScore").textContent = this.questions.length

    const percentage = (this.score / this.questions.length) * 100
    const messageEl = document.getElementById("resultMessage")

    if (percentage === 100) {
      messageEl.textContent = "🏆 Perfeito! Vocês se conhecem muito bem!"
      messageEl.style.background = "#d4edda"
      messageEl.style.color = "#155724"
    } else if (percentage >= 50) {
      messageEl.textContent = "👏 Muito bem! Vocês têm uma boa conexão!"
      messageEl.style.background = "#fff3cd"
      messageEl.style.color = "#856404"
    } else {
      messageEl.textContent = "💕 Ainda há muito para descobrir um sobre o outro!"
      messageEl.style.background = "#f8d7da"
      messageEl.style.color = "#721c24"
    }
  }

  restart() {
    this.currentQuestionIndex = 0
    this.score = 0
    document.getElementById("questionContainer").classList.remove("hidden")
    document.getElementById("resultScreen").classList.add("hidden")
    this.updateDisplay()
    this.showQuestion()
  }
}

// Global functions
function restartQuiz() {
  if (window.triviaGame) {
    window.triviaGame.restart()
  }
}

function goHome() {
  window.close()
}

// Initialize game when page loads
document.addEventListener("DOMContentLoaded", () => {
  window.triviaGame = new TriviaGame()
})
