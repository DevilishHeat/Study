'use strict';

class Vector {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }

  add(other) {
    return new Vector(this.x + other.x, this.y + other.y);
  }

  equals(other) {
    return this.x === other.x && this.y === other.y;
  }
}

const Direction = {
  UP: new Vector(0, -1),
  DOWN: new Vector(0, 1),
  LEFT: new Vector(-1, 0),
  RIGHT: new Vector(1, 0),
};

function isOpposite(a, b) {
  return a.x === -b.x && a.y === -b.y;
}

const WASD_KEYMAP = {
  KeyW: Direction.UP,
  KeyS: Direction.DOWN,
  KeyA: Direction.LEFT,
  KeyD: Direction.RIGHT,
};

const ARROWS_KEYMAP = {
  ArrowUp: Direction.UP,
  ArrowDown: Direction.DOWN,
  ArrowLeft: Direction.LEFT,
  ArrowRight: Direction.RIGHT,
};

const WASD_AND_ARROWS_KEYMAP = { ...WASD_KEYMAP, ...ARROWS_KEYMAP };

class Snake {
  constructor(startPosition, startDirection) {
    this.body = [startPosition];
    this.direction = startDirection;
    this.pendingDirection = startDirection;
    this.growthPending = 0;
    this.alive = true;
  }

  setDirection(direction) {
    if (!isOpposite(direction, this.direction)) {
      this.pendingDirection = direction;
    }
  }

  get head() {
    return this.body[0];
  }

  grow(amount = 1) {
    this.growthPending += amount;
  }

  move() {
    this.direction = this.pendingDirection;
    const newHead = this.head.add(this.direction);
    this.body.unshift(newHead);

    if (this.growthPending > 0) {
      this.growthPending -= 1;
    } else {
      this.body.pop();
    }
  }

  collidesWithSelf() {
    return this.body
      .slice(1)
      .some((segment) => segment.equals(this.head));
  }

  occupies(position) {
    return this.body.some((segment) => segment.equals(position));
  }

  die() {
    this.alive = false;
  }
}

class Food {
  constructor(boardSize) {
    this.boardSize = boardSize;
    this.position = new Vector(0, 0);
  }

  relocate(forbiddenPositions) {
    let position;
    do {
      position = new Vector(
        Math.floor(Math.random() * this.boardSize),
        Math.floor(Math.random() * this.boardSize)
      );
    } while (forbiddenPositions.some((cell) => cell.equals(position)));

    this.position = position;
  }
}

class KeyboardController {
  constructor(keymap) {
    this.keymap = keymap;
    this.snake = null;
  }

  bind(snake) {
    this.snake = snake;
  }

  handleKeydown(event) {
    const direction = this.keymap[event.code];
    if (!direction || !this.snake) return false;

    this.snake.setDirection(direction);
    return true;
  }
}

class Player {
  constructor(label, palette, snake, controller) {
    this.label = label;
    this.palette = palette;
    this.snake = snake;
    this.controller = controller;
    this.score = 0;
    this.controller.bind(this.snake);
  }
}

// Абстрактный базовый класс режима игры — описывает контракт,
// который должен реализовать любой режим (интерфейс через наследование).
class GameMode {
  createPlayers(/* boardSize */) {
    throw new Error('createPlayers() должен быть реализован в подклассе');
  }

  isOver(/* players */) {
    throw new Error('isOver() должен быть реализован в подклассе');
  }

  getResultMessage(/* players */) {
    throw new Error('getResultMessage() должен быть реализован в подклассе');
  }

  get controlsHint() {
    return '';
  }

  get boardSize() {
    return 20;
  }
}

class SinglePlayerMode extends GameMode {
  createPlayers(boardSize) {
    const center = Math.floor(boardSize / 2);
    const snake = new Snake(new Vector(center, center), Direction.RIGHT);
    const palette = { head: '#a6e3a1', body: '#89b4fa' };
    const controller = new KeyboardController(WASD_AND_ARROWS_KEYMAP);

    return [new Player('Игрок', palette, snake, controller)];
  }

  isOver(players) {
    return !players[0].snake.alive;
  }

  getResultMessage(players) {
    return `Игра окончена! Счёт: ${players[0].score}`;
  }

  get controlsHint() {
    return 'Управление: стрелки / WASD. Пауза: Space';
  }
}

class MultiplayerMode extends GameMode {
  createPlayers(boardSize) {
    const row = Math.floor(boardSize / 2);
    const leftStart = Math.floor(boardSize / 4);
    const rightStart = boardSize - leftStart - 1;

    const snake1 = new Snake(new Vector(leftStart, row), Direction.RIGHT);
    const snake2 = new Snake(new Vector(rightStart, row), Direction.LEFT);

    const player1 = new Player(
      'Игрок 1',
      { head: '#a6e3a1', body: '#40a02b' },
      snake1,
      new KeyboardController(WASD_KEYMAP)
    );
    const player2 = new Player(
      'Игрок 2',
      { head: '#89b4fa', body: '#1e66f5' },
      snake2,
      new KeyboardController(ARROWS_KEYMAP)
    );

    return [player1, player2];
  }

  isOver(players) {
    return players.some((player) => !player.snake.alive);
  }

  getResultMessage(players) {
    const survivors = players.filter((player) => player.snake.alive);
    if (survivors.length === 1) {
      return `${survivors[0].label} побеждает!`;
    }
    return 'Ничья!';
  }

  get controlsHint() {
    return 'Игрок 1: WASD · Игрок 2: стрелки · Пауза: Space';
  }

  get boardSize() {
    return 30;
  }
}

class Renderer {
  constructor(canvas, cellSize) {
    this.ctx = canvas.getContext('2d');
    this.cellSize = cellSize;
    this.width = canvas.width;
    this.height = canvas.height;
  }

  clear() {
    this.ctx.fillStyle = '#11111b';
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  drawCell(position, color) {
    const padding = 1;
    this.ctx.fillStyle = color;
    this.ctx.fillRect(
      position.x * this.cellSize + padding,
      position.y * this.cellSize + padding,
      this.cellSize - padding * 2,
      this.cellSize - padding * 2
    );
  }

  drawPlayer(player) {
    player.snake.body.forEach((segment, index) => {
      const color = index === 0 ? player.palette.head : player.palette.body;
      this.drawCell(segment, color);
    });
  }

  drawFood(food) {
    this.drawCell(food.position, '#f38ba8');
  }
}

class InputHandler {
  constructor(players, game) {
    this.players = players;
    this.game = game;
    this.handleKeydown = this.handleKeydown.bind(this);
    window.addEventListener('keydown', this.handleKeydown, { capture: true });
  }

  handleKeydown(event) {
    if (event.code === 'Space') {
      event.preventDefault();
      this.game.togglePause();
      return;
    }

    this.players.forEach((player) => {
      if (player.controller.handleKeydown(event)) {
        event.preventDefault();
      }
    });
  }

  destroy() {
    window.removeEventListener('keydown', this.handleKeydown, { capture: true });
  }
}

const CELL_SIZE = 20;

class Game {
  constructor(canvas, scoreboardElement, gameOverElement, mode) {
    this.boardSize = mode.boardSize;
    canvas.width = this.boardSize * CELL_SIZE;
    canvas.height = this.boardSize * CELL_SIZE;

    this.mode = mode;
    this.scoreboardElement = scoreboardElement;
    this.gameOverElement = gameOverElement;
    this.renderer = new Renderer(canvas, CELL_SIZE);
    this.tickIntervalMs = 120;

    this.reset();
  }

  reset() {
    this.players = this.mode.createPlayers(this.boardSize);
    this.food = new Food(this.boardSize);
    this.food.relocate(this.allSnakeBodies());
    this.isPaused = false;
    this.isOver = false;

    this.updateScoreboard();
    this.gameOverElement.classList.add('hidden');

    if (this.inputHandler) {
      this.inputHandler.destroy();
    }
    this.inputHandler = new InputHandler(this.players, this);

    if (this.timer) {
      clearInterval(this.timer);
    }
    this.timer = setInterval(() => this.tick(), this.tickIntervalMs);
  }

  allSnakeBodies() {
    return this.players.flatMap((player) => player.snake.body);
  }

  togglePause() {
    if (this.isOver) return;
    this.isPaused = !this.isPaused;
  }

  updateScoreboard() {
    this.scoreboardElement.innerHTML = '';
    this.players.forEach((player) => {
      const entry = document.createElement('span');
      entry.style.color = player.palette.head;
      entry.textContent = `${player.label}: ${player.score}`;
      this.scoreboardElement.appendChild(entry);
    });
  }

  isOutOfBounds(position) {
    return (
      position.x < 0 ||
      position.y < 0 ||
      position.x >= this.boardSize ||
      position.y >= this.boardSize
    );
  }

  tick() {
    if (this.isPaused || this.isOver) return;

    const livingPlayers = this.players.filter((player) => player.snake.alive);
    livingPlayers.forEach((player) => player.snake.move());

    livingPlayers.forEach((player) => {
      const otherSnakes = this.players
        .filter((other) => other !== player)
        .map((other) => other.snake);

      const hitsWall = this.isOutOfBounds(player.snake.head);
      const hitsSelf = player.snake.collidesWithSelf();
      const hitsOther = otherSnakes.some((snake) => snake.occupies(player.snake.head));

      if (hitsWall || hitsSelf || hitsOther) {
        player.snake.die();
      }
    });

    livingPlayers.forEach((player) => {
      if (player.snake.alive && player.snake.head.equals(this.food.position)) {
        player.snake.grow();
        player.score += 1;
        this.food.relocate(this.allSnakeBodies());
      }
    });

    this.updateScoreboard();

    if (this.mode.isOver(this.players)) {
      this.endGame();
      return;
    }

    this.render();
  }

  endGame() {
    this.isOver = true;
    clearInterval(this.timer);
    this.gameOverElement.querySelector('.result-message').textContent =
      this.mode.getResultMessage(this.players);
    this.gameOverElement.classList.remove('hidden');
    this.render();
  }

  render() {
    this.renderer.clear();
    this.renderer.drawFood(this.food);
    this.players.forEach((player) => this.renderer.drawPlayer(player));
  }

  destroy() {
    clearInterval(this.timer);
    if (this.inputHandler) {
      this.inputHandler.destroy();
    }
  }
}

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
