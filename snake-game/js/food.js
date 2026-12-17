'use strict';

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
