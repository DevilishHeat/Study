'use strict';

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
