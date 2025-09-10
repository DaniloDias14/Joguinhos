class PuzzlePieceGame {
  constructor() {
    this.currentLevel = 1
    this.maxLevels = 10
    this.gridSize = 5 // Changed to 5x5 grid (25 pieces)
    this.pieces = []
    this.slots = []
    this.currentImage = null
    this.startTime = null
    this.timerInterval = null
    this.draggedPiece = null

    this.init()
  }

  init() {
    this.createPuzzleSlots()
    this.createScrambledArea()
    this.loadLevel()
    this.startTimer()
    this.updateLevelDisplay()
  }

  createPuzzleSlots() {
    const grid = document.getElementById("puzzleGrid")
    grid.innerHTML = ""
    this.slots = []

    for (let i = 0; i < 25; i++) {
      const slot = document.createElement("div")
      slot.className = "puzzle-slot"
      slot.dataset.position = i

      // Add drag and drop event listeners
      slot.addEventListener("dragover", this.handleDragOver.bind(this))
      slot.addEventListener("drop", this.handleDrop.bind(this))

      grid.appendChild(slot)
      this.slots.push(slot)
    }
  }

  createScrambledArea() {
    const scrambledContainer = document.getElementById("scrambledPieces")
    scrambledContainer.addEventListener("dragover", this.handleScrambledDragOver.bind(this))
    scrambledContainer.addEventListener("drop", this.handleScrambledDrop.bind(this))
  }

  loadLevel() {
    const imagePath = `fotos/${this.currentLevel}.png`
    this.currentImage = imagePath

    this.createPuzzlePieces()
  }

  createPuzzlePieces() {
    // Clear all slots first
    this.slots.forEach((slot) => {
      slot.innerHTML = ""
      slot.classList.remove("filled")
    })

    // Clear scrambled pieces area
    const scrambledContainer = document.getElementById("scrambledPieces")
    scrambledContainer.innerHTML = ""

    this.pieces = []

    // Create pieces and place them in scrambled area
    const positions = Array.from({ length: 25 }, (_, i) => i)
    this.shuffleArray(positions)

    for (let i = 0; i < 25; i++) {
      const piece = document.createElement("div")
      piece.className = "scrambled-piece"
      piece.draggable = true
      piece.dataset.correctPosition = positions[i]

      // Calculate background position for this piece
      const row = Math.floor(positions[i] / 5)
      const col = positions[i] % 5
      const bgPosX = -(col * 100) // Updated for new piece size
      const bgPosY = -(row * 100) // Updated for new piece size

      piece.style.backgroundImage = `url(${this.currentImage})`
      piece.style.backgroundPosition = `${bgPosX}px ${bgPosY}px`

      // Add drag event listeners
      piece.addEventListener("dragstart", this.handleDragStart.bind(this))
      piece.addEventListener("dragend", this.handleDragEnd.bind(this))

      // Place piece in scrambled area
      scrambledContainer.appendChild(piece)
      this.pieces.push(piece)
    }
  }

  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[array[i], array[j]] = [array[j], array[i]]
    }
  }

  handleDragStart(e) {
    this.draggedPiece = e.target
    e.target.classList.add("dragging")

    // If piece is in a slot, remove it from there
    if (e.target.parentElement.classList.contains("puzzle-slot")) {
      e.target.parentElement.classList.remove("filled")
    }
  }

  handleDragEnd(e) {
    e.target.classList.remove("dragging")
    this.draggedPiece = null
  }

  handleDragOver(e) {
    e.preventDefault()
    e.target.classList.add("drag-over")
  }

  handleScrambledDragOver(e) {
    e.preventDefault()
  }

  handleScrambledDrop(e) {
    e.preventDefault()

    if (!this.draggedPiece) return

    // If piece was in a puzzle slot, remove it from there
    if (this.draggedPiece.parentElement.classList.contains("puzzle-slot")) {
      this.draggedPiece.parentElement.classList.remove("filled")
    }

    // Change piece back to scrambled piece
    this.draggedPiece.className = "scrambled-piece"
    this.draggedPiece.classList.remove("placed")
    this.draggedPiece.style.border = "2px solid #e2e8f0"

    // Move piece back to scrambled area
    document.getElementById("scrambledPieces").appendChild(this.draggedPiece)
  }

  handleDrop(e) {
    e.preventDefault()
    e.target.classList.remove("drag-over")

    if (!this.draggedPiece) {
      return
    }

    // Check if slot is already occupied
    if (e.target.children.length > 0 || e.target.classList.contains("filled")) {
      // Slot is occupied, reject the drop
      return
    }

    const slotPosition = Number.parseInt(e.target.dataset.position)
    const pieceCorrectPosition = Number.parseInt(this.draggedPiece.dataset.correctPosition)

    // Change piece class from scrambled to puzzle piece
    this.draggedPiece.className = "puzzle-piece"

    // Move piece to slot
    e.target.appendChild(this.draggedPiece)
    e.target.classList.add("filled")
    this.draggedPiece.classList.add("placed")

    this.draggedPiece.style.border = "1px solid #e2e8f0"

    this.checkCompletion()
  }

  checkCompletion() {
    const filledSlots = this.slots.filter((slot) => slot.children.length > 0)

    if (filledSlots.length === 25) {
      const isComplete = filledSlots.every((slot) => {
        const piece = slot.children[0]
        const slotPosition = Number.parseInt(slot.dataset.position)
        const piecePosition = Number.parseInt(piece.dataset.correctPosition)
        return slotPosition === piecePosition
      })

      if (isComplete) {
        this.stopTimer()
        setTimeout(() => this.levelComplete(), 800)
      }
    }
  }

  startTimer() {
    this.startTime = Date.now()
    this.timerInterval = setInterval(() => {
      const elapsed = Date.now() - this.startTime
      const minutes = Math.floor(elapsed / 60000)
      const seconds = Math.floor((elapsed % 60000) / 1000)
      document.getElementById("timer").textContent =
        `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
    }, 1000)
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval)
      this.timerInterval = null
    }
  }

  getElapsedTime() {
    const elapsed = Date.now() - this.startTime
    const minutes = Math.floor(elapsed / 60000)
    const seconds = Math.floor((elapsed % 60000) / 1000)
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
  }

  levelComplete() {
    document.getElementById("completedLevel").textContent = this.currentLevel
    document.getElementById("completionTime").textContent = this.getElapsedTime()
    document.getElementById("levelComplete").classList.remove("hidden")
  }

  nextLevel() {
    if (this.currentLevel < this.maxLevels) {
      this.currentLevel++
      this.updateLevelDisplay()
      document.getElementById("levelComplete").classList.add("hidden")

      // Reset puzzle slots
      this.slots.forEach((slot) => {
        slot.innerHTML = ""
        slot.classList.remove("filled")
      })

      // Clear scrambled pieces area
      document.getElementById("scrambledPieces").innerHTML = ""

      this.loadLevel()
      this.startTimer()
    } else {
      alert("🎉 Parabéns! Você completou todos os níveis do puzzle!")
      goHome()
    }
  }

  updateLevelDisplay() {
    document.getElementById("currentLevel").textContent = this.currentLevel
  }
}

function nextLevel() {
  if (window.puzzleGame) {
    window.puzzleGame.nextLevel()
  }
}

function goHome() {
  window.close()
}

// Initialize game when page loads
document.addEventListener("DOMContentLoaded", () => {
  window.puzzleGame = new PuzzlePieceGame()
})
