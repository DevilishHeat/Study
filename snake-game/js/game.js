'use strict';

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
