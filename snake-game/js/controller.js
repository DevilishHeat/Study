'use strict';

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
