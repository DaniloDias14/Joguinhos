// Correio do Amor - Flying Letter Game
let gameState = {
  isPlaying: false,
  isPaused: false,
  level: 1,
  score: 0,
  lives: 3,
  letter: { x: 50, y: 250 },
  target: { x: 700, y: 250 },
  obstacles: [],
  clouds: [],
  gameSpeed: 2,
}

const keys = {
  up: false,
  down: false,
  left: false,
  right: false,
}

const romanticMessages = [
  "💕 Você é a razão do meu sorriso todos os dias!",
  "🌹 Cada momento ao seu lado é um presente especial.",
  "💖 Meu coração bate mais forte quando penso em você.",
  "🌟 Você ilumina minha vida como as estrelas no céu.",
  "💝 Obrigado por ser minha pessoa favorita no mundo.",
  "🦋 Com você, até os dias difíceis se tornam bonitos.",
  "💐 Você é meu sonho que se tornou realidade.",
  "🌈 Nosso amor é como um arco-íris após a tempestade.",
  "💞 Cada dia ao seu lado é uma nova aventura de amor.",
  "🌺 Você é a flor mais linda do meu jardim do coração.",
]

function goHome() {
  window.close()
}

function startGame() {
  gameState.isPlaying = true
  gameState.isPaused = false
  document.getElementById("startBtn").style.display = "none"
  document.getElementById("pauseBtn").style.display = "inline-block"

  initializeGame()
  gameLoop()
}

function pauseGame() {
  gameState.isPaused = !gameState.isPaused
  document.getElementById("pauseBtn").textContent = gameState.isPaused ? "Continuar" : "Pausar"
}

function initializeGame() {
  // Reset letter position
  gameState.letter = { x: 50, y: 250 }

  // Position target randomly
  gameState.target.x = 650 + Math.random() * 100
  gameState.target.y = 100 + Math.random() * 300

  // Generate obstacles
  generateObstacles()
  generateClouds()

  updateDisplay()
}

function generateObstacles() {
  gameState.obstacles = []
  const numObstacles = Math.min(3 + gameState.level, 8)

  for (let i = 0; i < numObstacles; i++) {
    gameState.obstacles.push({
      x: 200 + i * 100 + Math.random() * 50,
      y: Math.random() * 400,
      width: 20 + Math.random() * 30,
      height: 60 + Math.random() * 100,
    })
  }
}

function generateClouds() {
  gameState.clouds = []
  for (let i = 0; i < 5; i++) {
    gameState.clouds.push({
      x: Math.random() * 800,
      y: Math.random() * 500,
      speed: 0.5 + Math.random() * 1,
    })
  }
}

function updateDisplay() {
  document.getElementById("level").textContent = gameState.level
  document.getElementById("score").textContent = gameState.score
  document.getElementById("lives").textContent = gameState.lives

  // Update letter position
  const letter = document.getElementById("letter")
  letter.style.left = gameState.letter.x + "px"
  letter.style.top = gameState.letter.y + "px"

  // Update target position
  const target = document.getElementById("target")
  target.style.left = gameState.target.x + "px"
  target.style.top = gameState.target.y + "px"

  // Update obstacles
  updateObstacles()
  updateClouds()
}

function updateObstacles() {
  const gameArea = document.getElementById("gameArea")

  // Remove existing obstacles
  const existingObstacles = gameArea.querySelectorAll(".obstacle")
  existingObstacles.forEach((obs) => obs.remove())

  // Add current obstacles
  gameState.obstacles.forEach((obstacle) => {
    const obstacleEl = document.createElement("div")
    obstacleEl.className = "obstacle"
    obstacleEl.style.left = obstacle.x + "px"
    obstacleEl.style.top = obstacle.y + "px"
    obstacleEl.style.width = obstacle.width + "px"
    obstacleEl.style.height = obstacle.height + "px"
    gameArea.appendChild(obstacleEl)
  })
}

function updateClouds() {
  const gameArea = document.getElementById("gameArea")

  // Remove existing clouds
  const existingClouds = gameArea.querySelectorAll(".cloud")
  existingClouds.forEach((cloud) => cloud.remove())

  // Add current clouds
  gameState.clouds.forEach((cloud) => {
    const cloudEl = document.createElement("div")
    cloudEl.className = "cloud"
    cloudEl.textContent = "☁️"
    cloudEl.style.left = cloud.x + "px"
    cloudEl.style.top = cloud.y + "px"
    gameArea.appendChild(cloudEl)

    // Move clouds
    cloud.x -= cloud.speed
    if (cloud.x < -50) {
      cloud.x = 850
      cloud.y = Math.random() * 500
    }
  })
}

function gameLoop() {
  if (!gameState.isPlaying || gameState.isPaused) {
    if (gameState.isPlaying) {
      setTimeout(gameLoop, 50)
    }
    return
  }

  const speed = 8
  if (keys.up) {
    gameState.letter.y = Math.max(0, gameState.letter.y - speed)
  }
  if (keys.down) {
    gameState.letter.y = Math.min(470, gameState.letter.y + speed)
  }
  if (keys.left) {
    gameState.letter.x = Math.max(0, gameState.letter.x - speed)
  }
  if (keys.right) {
    gameState.letter.x = Math.min(770, gameState.letter.x + speed)
  }

  // Check collision with target
  if (checkTargetCollision()) {
    deliverMessage()
    return
  }

  // Check collision with obstacles
  if (checkObstacleCollision()) {
    loseLife()
    return
  }

  updateDisplay()
  setTimeout(gameLoop, 50)
}

function checkTargetCollision() {
  const distance = Math.sqrt(
    Math.pow(gameState.letter.x - gameState.target.x, 2) + Math.pow(gameState.letter.y - gameState.target.y, 2),
  )
  return distance < 40
}

function checkObstacleCollision() {
  return gameState.obstacles.some((obstacle) => {
    return (
      gameState.letter.x < obstacle.x + obstacle.width &&
      gameState.letter.x + 30 > obstacle.x &&
      gameState.letter.y < obstacle.y + obstacle.height &&
      gameState.letter.y + 30 > obstacle.y
    )
  })
}

function deliverMessage() {
  gameState.score++
  const messageIndex = (gameState.level - 1) % romanticMessages.length
  document.getElementById("romanticMessage").innerHTML = romanticMessages[messageIndex]
  document.getElementById("messageModal").style.display = "flex"
}

function nextLevel() {
  document.getElementById("messageModal").style.display = "none"
  gameState.level++
  gameState.gameSpeed += 0.2
  initializeGame()
  gameLoop()
}

function loseLife() {
  gameState.lives--
  if (gameState.lives <= 0) {
    gameOver()
  } else {
    // Reset position and continue
    gameState.letter = { x: 50, y: 250 }
    setTimeout(() => gameLoop(), 1000)
  }
}

function gameOver() {
  gameState.isPlaying = false
  document.getElementById("finalScore").textContent = gameState.score
  document.getElementById("gameOverModal").style.display = "flex"
}

function restartGame() {
  document.getElementById("gameOverModal").style.display = "none"
  gameState = {
    isPlaying: false,
    isPaused: false,
    level: 1,
    score: 0,
    lives: 3,
    letter: { x: 50, y: 250 },
    target: { x: 700, y: 250 },
    obstacles: [],
    clouds: [],
    gameSpeed: 2,
  }
  document.getElementById("startBtn").style.display = "inline-block"
  document.getElementById("pauseBtn").style.display = "none"
  updateDisplay()
}

document.addEventListener("keydown", (e) => {
  if (!gameState.isPlaying || gameState.isPaused) return

  switch (e.key.toLowerCase()) {
    case "arrowup":
    case "w":
      keys.up = true
      break
    case "arrowdown":
    case "s":
      keys.down = true
      break
    case "arrowleft":
    case "a":
      keys.left = true
      break
    case "arrowright":
    case "d":
      keys.right = true
      break
  }
})

document.addEventListener("keyup", (e) => {
  switch (e.key.toLowerCase()) {
    case "arrowup":
    case "w":
      keys.up = false
      break
    case "arrowdown":
    case "s":
      keys.down = false
      break
    case "arrowleft":
    case "a":
      keys.left = false
      break
    case "arrowright":
    case "d":
      keys.right = false
      break
  }
})

// Initialize display on load
window.addEventListener("load", () => {
  updateDisplay()
})
