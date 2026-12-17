'use strict';

window.addEventListener('DOMContentLoaded', () => {
  const menuScreen = document.getElementById('menuScreen');
  const gameScreen = document.getElementById('gameScreen');
  const singleModeBtn = document.getElementById('singleModeBtn');
  const multiModeBtn = document.getElementById('multiModeBtn');
  const menuBtn = document.getElementById('menuBtn');
  const restartBtn = document.getElementById('restartBtn');
  const controlsHint = document.getElementById('controlsHint');

  const canvas = document.getElementById('gameCanvas');
  const scoreboardElement = document.getElementById('scoreboard');
  const gameOverElement = document.getElementById('gameOver');

  let game = null;

  function startGame(mode) {
    if (game) {
      game.destroy();
    }
    menuScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    controlsHint.textContent = mode.controlsHint;

    game = new Game(canvas, scoreboardElement, gameOverElement, mode);
    game.render();
    canvas.focus();
  }

  function backToMenu() {
    if (game) {
      game.destroy();
      game = null;
    }
    gameScreen.classList.add('hidden');
    menuScreen.classList.remove('hidden');
  }

  singleModeBtn.addEventListener('click', () => startGame(new SinglePlayerMode()));
  multiModeBtn.addEventListener('click', () => startGame(new MultiplayerMode()));
  menuBtn.addEventListener('click', backToMenu);

  canvas.addEventListener('click', () => canvas.focus());

  restartBtn.addEventListener('click', () => {
    game.reset();
    game.render();
    canvas.focus();
  });
});
