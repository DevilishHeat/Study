'use strict';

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
