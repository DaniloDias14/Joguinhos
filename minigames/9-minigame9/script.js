class FallingPhotosGame {
  constructor() {
    this.isPlaying = false
    this.score = 0
    this.lives = 3
    this.level = 1
    this.playerPosition = 50 // percentage
    this.gameSpeed = 2000 // ms for item to fall
    this.spawnRate = 1000 // ms between spawns
    this.fallingItems = []
    this.gameInterval = null
    this.spawnInterval = null
    this.keys = {}

    this.goodItems = ["💕", "❤️", "💖", "💝", "🌹"]
    this.badItems = ["💔", "⚡", "💥", "🔥", "💀"]

    this.init()
  }

  init() {
    this.setupControls()
    this.updateDisplay()
    this.updatePlayerPosition()
  }

  setupControls() {
    document.addEventListener("keydown", (e) => {
      this.keys[e.key.toLowerCase()] = true
    })

    document.addEventListener("keyup", (e) => {
      this.keys[e.key.toLowerCase()] = false
    })

    // Game loop for smooth movement
    setInterval(() => {
      if (this.isPlaying) {
        this.handleMovement()
      }
    }, 16) // ~60fps
  }

  handleMovement() {
    let moved = false

    if (this.keys["arrowleft"] || this.keys["a"]) {
      this.playerPosition = Math.max(5, this.playerPosition - 2)
      moved = true
    }

    if (this.keys["arrowright"] || this.keys["d"]) {
      this.playerPosition = Math.min(95, this.playerPosition + 2)
      moved = true
    }

    if (moved) {
      this.updatePlayerPosition()
    }
  }

  updatePlayerPosition() {
    const player = document.getElementById("player")
    player.style.left = `${this.playerPosition}%`
  }

  toggleGame() {
    if (this.isPlaying) {
      this.stopGame()
    } else {
      this.startGame()
    }
  }

  startGame() {
    this.isPlaying = true
    document.getElementById("playBtn").textContent = "⏸️ Pausar"

    // Start spawning items
    this.spawnInterval = setInterval(() => {
      this.spawnItem()
    }, this.spawnRate)

    // Start game loop
    this.gameInterval = setInterval(() => {
      this.updateGame()
    }, 16) // ~60fps
  }

  stopGame() {
    this.isPlaying = false
    document.getElementById("playBtn").textContent = "▶️ Continuar"

    if (this.spawnInterval) {
      clearInterval(this.spawnInterval)
    }
    if (this.gameInterval) {
      clearInterval(this.gameInterval)
    }
  }

  resetGame() {
    this.stopGame()
    this.score = 0
    this.lives = 3
    this.level = 1
    this.playerPosition = 50
    this.gameSpeed = 2000
    this.spawnRate = 1000
    this.fallingItems = []

    // Clear all items from DOM
    document.querySelectorAll(".falling-item").forEach((item) => item.remove())

    // Hide game over screen
    document.getElementById("gameOver").classList.add("hidden")
    document.getElementById("playBtn").textContent = "▶️ Iniciar"

    this.updateDisplay()
    this.updatePlayerPosition()
  }

  spawnItem() {
    const gameArea = document.getElementById("gameArea")
    const isGood = Math.random() > 0.3 // 70% chance for good items

    const item = document.createElement("div")
    item.className = `falling-item ${isGood ? "good" : "bad"}`

    const symbols = isGood ? this.goodItems : this.badItems
    item.textContent = symbols[Math.floor(Math.random() * symbols.length)]

    const startX = Math.random() * 90 + 5 // 5% to 95%
    item.style.left = `${startX}%`
    item.style.animationDuration = `${this.gameSpeed}ms`

    gameArea.appendChild(item)

    this.fallingItems.push({
      element: item,
      x: startX,
      isGood: isGood,
      startTime: Date.now(),
    })

    // Remove item after animation
    setTimeout(() => {
      if (item.parentNode) {
        this.missItem(item)
      }
    }, this.gameSpeed)
  }

  updateGame() {
    // Check collisions
    this.checkCollisions()

    // Clean up old items
    this.fallingItems = this.fallingItems.filter((item) => {
      return item.element.parentNode !== null
    })

    // Level progression
    if (this.score > 0 && this.score % 500 === 0 && this.score !== this.lastLevelScore) {
      this.levelUp()
      this.lastLevelScore = this.score
    }
  }

  checkCollisions() {
    const playerRect = document.getElementById("player").getBoundingClientRect()

    this.fallingItems.forEach((item, index) => {
      const itemRect = item.element.getBoundingClientRect()

      // Check if item is in collision range
      if (this.isColliding(playerRect, itemRect)) {
        this.collectItem(item, index)
      }
    })
  }

  isColliding(rect1, rect2) {
    return !(
      rect1.right < rect2.left ||
      rect1.left > rect2.right ||
      rect1.bottom < rect2.top ||
      rect1.top > rect2.bottom
    )
  }

  collectItem(item, index) {
    item.element.classList.add("collected")

    if (item.isGood) {
      this.score += 50 + this.level * 10
    } else {
      this.lives--
      if (this.lives <= 0) {
        this.gameOver()
        return
      }
    }

    setTimeout(() => {
      if (item.element.parentNode) {
        item.element.remove()
      }
    }, 300)

    this.fallingItems.splice(index, 1)
    this.updateDisplay()
  }

  missItem(itemElement) {
    if (itemElement.parentNode) {
      itemElement.remove()
    }
  }

  levelUp() {
    this.level++
    this.gameSpeed = Math.max(1000, this.gameSpeed - 100) // Faster falling
    this.spawnRate = Math.max(500, this.spawnRate - 50) // More frequent spawns

    // Restart intervals with new rates
    if (this.isPlaying) {
      clearInterval(this.spawnInterval)
      this.spawnInterval = setInterval(() => {
        this.spawnItem()
      }, this.spawnRate)
    }

    this.updateDisplay()
  }

  gameOver() {
    this.stopGame()
    document.getElementById("finalScore").textContent = this.score
    document.getElementById("gameOver").classList.remove("hidden")
  }

  updateDisplay() {
    document.getElementById("score").textContent = this.score
    document.getElementById("lives").textContent = this.lives
    document.getElementById("level").textContent = this.level
  }
}

// Global functions
function toggleGame() {
  if (window.fallingGame) {
    window.fallingGame.toggleGame()
  }
}

function resetGame() {
  if (window.fallingGame) {
    window.fallingGame.resetGame()
  }
}

function goHome() {
  window.close()
}

// Initialize game when page loads
document.addEventListener("DOMContentLoaded", () => {
  window.fallingGame = new FallingPhotosGame()
})
