'use strict';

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
