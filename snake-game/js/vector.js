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
