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

class Snake {
  constructor(startPosition, startDirection) {
    this.body = [startPosition];
    this.direction = startDirection;
    this.pendingDirection = startDirection;
    this.growthPending = 0;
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

class InputHandler {
  constructor(snake, game) {
    const keyMap = {
      ArrowUp: Direction.UP,
      ArrowDown: Direction.DOWN,
      ArrowLeft: Direction.LEFT,
      ArrowRight: Direction.RIGHT,
      w: Direction.UP,
      W: Direction.UP,
      s: Direction.DOWN,
      S: Direction.DOWN,
      a: Direction.LEFT,
      A: Direction.LEFT,
      d: Direction.RIGHT,
      D: Direction.RIGHT,
    };

    document.addEventListener('keydown', (event) => {
      if (event.code === 'Space') {
        game.togglePause();
        return;
      }

      const direction = keyMap[event.code];
      if (direction) {
        snake.setDirection(direction);
      }
    });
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

  drawSnake(snake) {
    snake.body.forEach((segment, index) => {
      this.drawCell(segment, index === 0 ? '#a6e3a1' : '#89b4fa');
    });
  }

  drawFood(food) {
    this.drawCell(food.position, '#f38ba8');
  }
}

class Game {
  constructor(canvas, scoreElement, gameOverElement) {
    const boardSize = 20;
    const cellSize = canvas.width / boardSize;

    this.boardSize = boardSize;
    this.scoreElement = scoreElement;
    this.gameOverElement = gameOverElement;
    this.renderer = new Renderer(canvas, cellSize);
    this.tickIntervalMs = 120;

    this.reset();
    new InputHandler(this.snake, this);
  }

  reset() {
    const center = Math.floor(this.boardSize / 2);
    this.snake = new Snake(new Vector(center, center), Direction.RIGHT);
    this.food = new Food(this.boardSize);
    this.food.relocate(this.snake.body);
    this.score = 0;
    this.isPaused = false;
    this.isOver = false;

    this.updateScore();
    this.gameOverElement.classList.add('hidden');

    if (this.timer) {
      clearInterval(this.timer);
    }
    this.timer = setInterval(() => this.tick(), this.tickIntervalMs);
  }

  togglePause() {
    if (this.isOver) return;
    this.isPaused = !this.isPaused;
  }

  updateScore() {
    this.scoreElement.textContent = String(this.score);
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

    this.snake.move();

    if (
      this.isOutOfBounds(this.snake.head) ||
      this.snake.collidesWithSelf()
    ) {
      this.endGame();
      return;
    }

    if (this.snake.head.equals(this.food.position)) {
      this.snake.grow();
      this.score += 1;
      this.updateScore();
      this.food.relocate(this.snake.body);
    }

    this.render();
  }

  endGame() {
    this.isOver = true;
    clearInterval(this.timer);
    this.gameOverElement.classList.remove('hidden');
  }

  render() {
    this.renderer.clear();
    this.renderer.drawFood(this.food);
    this.renderer.drawSnake(this.snake);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  const scoreElement = document.getElementById('score');
  const gameOverElement = document.getElementById('gameOver');
  const restartBtn = document.getElementById('restartBtn');

  const game = new Game(canvas, scoreElement, gameOverElement);
  game.render();

  canvas.focus();
  canvas.addEventListener('click', () => canvas.focus());

  restartBtn.addEventListener('click', () => {
    game.reset();
    game.render();
    canvas.focus();
  });
});
