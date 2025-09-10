class RhythmGame {
  constructor() {
    this.isPlaying = false
    this.score = 0
    this.combo = 0
    this.notes = []
    this.gameSpeed = 3000 // ms for note to fall
    this.spawnRate = 800 // ms between notes
    this.tracks = ["a", "s", "d", "f"]
    this.gameInterval = null
    this.spawnInterval = null
    this.audio = null
    this.beatMap = this.createBeatMap()
    this.songStartTime = 0
    this.currentBeatIndex = 0

    this.init()
  }

  init() {
    this.setupKeyListeners()
    this.setupAudio()
    this.updateDisplay()
  }

  setupKeyListeners() {
    document.addEventListener("keydown", (e) => {
      if (!this.isPlaying) return

      const key = e.key.toLowerCase()
      if (this.tracks.includes(key)) {
        this.hitKey(key)
      }
    })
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

    // Start audio
    if (this.audio) {
      this.audio.currentTime = 0
      this.audio.play().catch((e) => {
        console.log("[v0] Audio play failed:", e)
        // Fallback to random spawning if audio fails
        this.startRandomSpawning()
      })
      this.songStartTime = Date.now()
      this.currentBeatIndex = 0
    } else {
      // Fallback to random spawning if no audio
      this.startRandomSpawning()
    }

    // Start game loop for beat map synchronization
    this.gameInterval = setInterval(() => {
      this.updateGame()
    }, 16) // ~60fps
  }

  startRandomSpawning() {
    this.spawnInterval = setInterval(() => {
      this.spawnNote()
    }, this.spawnRate)
  }

  stopGame() {
    this.isPlaying = false
    document.getElementById("playBtn").textContent = "▶️ Iniciar"

    // Stop audio
    if (this.audio) {
      this.audio.pause()
    }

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
    this.combo = 0
    this.notes = []
    this.currentBeatIndex = 0

    // Reset audio
    if (this.audio) {
      this.audio.currentTime = 0
    }

    // Clear all notes from DOM
    document.querySelectorAll(".note").forEach((note) => note.remove())

    this.updateDisplay()
  }

  spawnNote() {
    const randomTrack = this.tracks[Math.floor(Math.random() * this.tracks.length)]
    const trackElement = document.querySelector(`[data-key="${randomTrack}"]`)

    const note = document.createElement("div")
    note.className = "note"
    note.dataset.track = randomTrack
    note.dataset.startTime = Date.now()
    note.style.animationDuration = `${this.gameSpeed}ms`

    trackElement.appendChild(note)
    this.notes.push({
      element: note,
      track: randomTrack,
      startTime: Date.now(),
      hit: false,
    })

    // Remove note after animation
    setTimeout(() => {
      if (note.parentNode && !note.classList.contains("hit")) {
        this.missNote(note)
      }
    }, this.gameSpeed)
  }

  hitKey(key) {
    const hitZone = document.querySelector(`[data-key="${key}"] .hit-zone`)
    hitZone.classList.add("active")
    setTimeout(() => hitZone.classList.remove("active"), 100)

    // Find notes in hit zone
    const currentTime = Date.now()
    const hitWindow = 200 // ms tolerance

    for (let i = this.notes.length - 1; i >= 0; i--) {
      const note = this.notes[i]
      if (note.track === key && !note.hit) {
        const noteTime = currentTime - note.startTime
        const targetTime = this.gameSpeed - 100 // Hit zone timing

        if (Math.abs(noteTime - targetTime) < hitWindow) {
          this.hitNote(note, i)
          return
        }
      }
    }

    // Miss if no note was hit
    this.combo = 0
    this.updateDisplay()
  }

  hitNote(note, index) {
    note.hit = true
    note.element.classList.add("hit")

    this.score += 100 + this.combo * 10
    this.combo++

    setTimeout(() => {
      if (note.element.parentNode) {
        note.element.remove()
      }
    }, 200)

    this.notes.splice(index, 1)
    this.updateDisplay()
  }

  missNote(noteElement) {
    noteElement.classList.add("miss")
    this.combo = 0

    setTimeout(() => {
      if (noteElement.parentNode) {
        noteElement.remove()
      }
    }, 200)

    this.updateDisplay()
  }

  updateNotes() {
    // Clean up old notes
    this.notes = this.notes.filter((note) => {
      if (!note.element.parentNode) {
        return false
      }
      return true
    })
  }

  updateDisplay() {
    document.getElementById("score").textContent = this.score
    document.getElementById("combo").textContent = this.combo
  }

  setupAudio() {
    this.audio = document.getElementById("gameAudio")
    if (this.audio) {
      this.audio.volume = 0.7
      this.audio.preload = "auto"

      this.audio.addEventListener("loadeddata", () => {
        console.log("[v0] Audio loaded successfully")
      })

      this.audio.addEventListener("error", (e) => {
        console.log("[v0] Audio error:", e)
        console.log("[v0] Falling back to random note spawning")
      })

      this.audio.addEventListener("canplaythrough", () => {
        console.log("[v0] Audio ready to play")
      })
    } else {
      console.log("[v0] Audio element not found")
    }
  }

  createBeatMap() {
    // Beat map for Delírios - timing in seconds when notes should spawn
    // This creates a pattern that matches typical Brazilian music rhythm
    const beats = []
    const bpm = 120 // Approximate BPM for Delírios
    const beatInterval = 60 / bpm // seconds per beat

    // Create beats for 3 minutes (typical song length)
    for (let i = 0; i < 180; i += beatInterval) {
      // Main beats
      beats.push({ time: i, track: this.getRandomTrack() })

      // Add syncopated beats (Brazilian rhythm characteristic)
      if (i % (beatInterval * 2) < beatInterval) {
        beats.push({ time: i + beatInterval * 0.5, track: this.getRandomTrack() })
      }

      // Add emphasis on strong beats
      if (i % (beatInterval * 4) === 0) {
        beats.push({ time: i + beatInterval * 0.25, track: this.getRandomTrack() })
      }
    }

    return beats.sort((a, b) => a.time - b.time)
  }

  getRandomTrack() {
    return this.tracks[Math.floor(Math.random() * this.tracks.length)]
  }

  updateGame() {
    if (!this.audio || this.audio.paused) {
      return
    }

    const currentTime = this.audio.currentTime // Use audio time for synchronization

    // Check if we need to spawn notes based on beat map
    while (this.currentBeatIndex < this.beatMap.length) {
      const beat = this.beatMap[this.currentBeatIndex]

      // Spawn note 3 seconds before it should be hit (matching gameSpeed)
      if (currentTime >= beat.time - 3) {
        this.spawnNoteAtTrack(beat.track)
        this.currentBeatIndex++
      } else {
        break
      }
    }

    this.updateNotes()
  }

  spawnNoteAtTrack(track) {
    const trackElement = document.querySelector(`[data-key="${track}"]`)

    const note = document.createElement("div")
    note.className = "note"
    note.dataset.track = track
    note.dataset.startTime = Date.now()
    note.style.animationDuration = `${this.gameSpeed}ms`

    trackElement.appendChild(note)
    this.notes.push({
      element: note,
      track: track,
      startTime: Date.now(),
      hit: false,
    })

    // Remove note after animation
    setTimeout(() => {
      if (note.parentNode && !note.classList.contains("hit")) {
        this.missNote(note)
      }
    }, this.gameSpeed)
  }
}

function adjustVolume(value) {
  if (window.rhythmGame && window.rhythmGame.audio) {
    window.rhythmGame.audio.volume = value / 100
  }
}

function toggleGame() {
  if (window.rhythmGame) {
    window.rhythmGame.toggleGame()
  }
}

function resetGame() {
  if (window.rhythmGame) {
    window.rhythmGame.resetGame()
  }
}

function goHome() {
  window.close()
}

// Initialize game when page loads
document.addEventListener("DOMContentLoaded", () => {
  window.rhythmGame = new RhythmGame()
})
