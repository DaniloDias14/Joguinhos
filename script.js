// Navigation functions
function showMainMenu() {
  document.getElementById("mainMenu").classList.remove("hidden")
  document.getElementById("gameSelection").classList.add("hidden")
  document.getElementById("credits").classList.add("hidden")
}

function showGameSelection() {
  document.getElementById("mainMenu").classList.add("hidden")
  document.getElementById("gameSelection").classList.remove("hidden")
  document.getElementById("credits").classList.add("hidden")
}

function showCredits() {
  document.getElementById("mainMenu").classList.add("hidden")
  document.getElementById("gameSelection").classList.add("hidden")
  document.getElementById("credits").classList.remove("hidden")
}

function openGame(gameNumber) {
  // Check if game is implemented
  const implementedGames = [1, 2, 3, 4, 9]

  if (!implementedGames.includes(gameNumber)) {
    alert("Este jogo ainda está em desenvolvimento! 🚧")
    return
  }

  // Open the specific minigame
  window.open(`minigames/${gameNumber}-minigame${gameNumber}/index.html`, "_blank")
}

function openBoss() {
  alert(
    "🔥 BOSS FINAL 🔥\n\nO desafio supremo ainda está sendo preparado!\nComplete todos os minijogos primeiro para desbloquear esta batalha épica! ⚔️",
  )
}

// Add some interactive effects
document.addEventListener("DOMContentLoaded", () => {
  const buttons = document.querySelectorAll("button, .game-card, .game-icon-container, .boss-battle")
  buttons.forEach((button) => {
    button.addEventListener("click", function () {
      // Add visual feedback
      this.style.transform = "scale(0.95)"
      setTimeout(() => {
        this.style.transform = ""
      }, 100)
    })
  })

  const bossElement = document.querySelector(".boss-battle")
  if (bossElement) {
    // Add pulsing effect on hover
    bossElement.addEventListener("mouseenter", function () {
      this.style.animation = "fireGlow 0.5s ease-in-out infinite alternate"
    })

    bossElement.addEventListener("mouseleave", function () {
      this.style.animation = "fireGlow 2s ease-in-out infinite alternate"
    })
  }
})
