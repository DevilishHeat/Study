'use strict';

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
