'use strict';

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
