class MemoryGame {
  constructor() {
    this.cards = []
    this.flippedCards = []
    this.matchedPairs = 0
    this.attempts = 0
    this.startTime = null
    this.timerInterval = null
    this.isProcessing = false

    // Card symbols (20 pairs = 40 cards)
    this.symbols = [
      "💕",
      "❤️",
      "💖",
      "💝",
      "🌹",
      "💐",
      "🎀",
      "💍",
      "👫",
      "💏",
      "🥰",
      "😍",
      "💌",
      "💘",
      "💓",
      "💗",
      "💞",
      "💟",
      "🌺",
      "🦋",
    ]

    this.init()
  }

  init() {
    this.createCards()
    this.shuffleCards()
    this.renderCards()
    this.startTimer()
    this.updateDisplay()
  }

  createCards() {
    this.cards = []

    // Create pairs
    this.symbols.forEach((symbol, index) => {
      // Add two cards for each symbol
      this.cards.push({
        id: index * 2,
        symbol: symbol,
        isFlipped: false,
        isMatched: false,
      })

      this.cards.push({
        id: index * 2 + 1,
        symbol: symbol,
        isFlipped: false,
        isMatched: false,
      })
    })
  }

  shuffleCards() {
    // Fisher-Yates shuffle
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]]
    }
  }

  renderCards() {
    const gameBoard = document.getElementById("gameBoard")
    gameBoard.innerHTML = ""

    this.cards.forEach((card, index) => {
      const cardElement = document.createElement("div")
      cardElement.className = "memory-card"
      cardElement.dataset.cardIndex = index

      cardElement.innerHTML = `
                <div class="card-back">🃏</div>
                <div class="card-front">${card.symbol}</div>
            `

      cardElement.addEventListener("click", () => this.flipCard(index))
      gameBoard.appendChild(cardElement)
    })
  }

  flipCard(index) {
    if (this.isProcessing) return

    const card = this.cards[index]
    const cardElement = document.querySelector(`[data-card-index="${index}"]`)

    // Can't flip if already flipped or matched
    if (card.isFlipped || card.isMatched) return

    // Can't flip more than 2 cards
    if (this.flippedCards.length >= 2) return

    // Flip the card
    card.isFlipped = true
    cardElement.classList.add("flipped")
    this.flippedCards.push(index)

    // Check for match when 2 cards are flipped
    if (this.flippedCards.length === 2) {
      this.attempts++
      this.updateDisplay()
      this.checkMatch()
    }
  }

  checkMatch() {
    this.isProcessing = true

    const [firstIndex, secondIndex] = this.flippedCards
    const firstCard = this.cards[firstIndex]
    const secondCard = this.cards[secondIndex]

    setTimeout(() => {
      if (firstCard.symbol === secondCard.symbol) {
        // Match found
        this.handleMatch(firstIndex, secondIndex)
      } else {
        // No match
        this.handleMismatch(firstIndex, secondIndex)
      }

      this.flippedCards = []
      this.isProcessing = false
    }, 1000)
  }

  handleMatch(firstIndex, secondIndex) {
    const firstCard = this.cards[firstIndex]
    const secondCard = this.cards[secondIndex]
    const firstElement = document.querySelector(`[data-card-index="${firstIndex}"]`)
    const secondElement = document.querySelector(`[data-card-index="${secondIndex}"]`)

    firstCard.isMatched = true
    secondCard.isMatched = true

    firstElement.classList.add("matched")
    secondElement.classList.add("matched")

    this.matchedPairs++
    this.updateDisplay()

    // Check for victory
    if (this.matchedPairs === 20) {
      setTimeout(() => this.showVictory(), 500)
    }
  }

  handleMismatch(firstIndex, secondIndex) {
    const firstCard = this.cards[firstIndex]
    const secondCard = this.cards[secondIndex]
    const firstElement = document.querySelector(`[data-card-index="${firstIndex}"]`)
    const secondElement = document.querySelector(`[data-card-index="${secondIndex}"]`)

    firstCard.isFlipped = false
    secondCard.isFlipped = false

    firstElement.classList.remove("flipped")
    secondElement.classList.remove("flipped")
  }

  startTimer() {
    this.startTime = Date.now()
    this.timerInterval = setInterval(() => {
      this.updateTimer()
    }, 1000)
  }

  updateTimer() {
    if (!this.startTime) return

    const elapsed = Date.now() - this.startTime
    const minutes = Math.floor(elapsed / 60000)
    const seconds = Math.floor((elapsed % 60000) / 1000)

    const timeString = `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
    document.getElementById("timer").textContent = timeString
  }

  updateDisplay() {
    document.getElementById("pairs").textContent = this.matchedPairs
    document.getElementById("attempts").textContent = this.attempts
  }

  showVictory() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval)
    }

    const finalTime = document.getElementById("timer").textContent
    document.getElementById("finalTime").textContent = finalTime
    document.getElementById("finalAttempts").textContent = this.attempts
    document.getElementById("victoryScreen").classList.remove("hidden")
  }

  reset() {
    // Clear timer
    if (this.timerInterval) {
      clearInterval(this.timerInterval)
    }

    // Reset game state
    this.flippedCards = []
    this.matchedPairs = 0
    this.attempts = 0
    this.startTime = null
    this.isProcessing = false

    // Hide victory screen
    document.getElementById("victoryScreen").classList.add("hidden")

    // Reinitialize
    this.init()
  }
}

// Global functions
function resetGame() {
  if (window.memoryGame) {
    window.memoryGame.reset()
  }
}

function goHome() {
  window.close()
}

// Initialize game when page loads
document.addEventListener("DOMContentLoaded", () => {
  window.memoryGame = new MemoryGame()
})
