'use strict';

class InputHandler {
  constructor(players, game) {
    this.players = players;
    this.game = game;
    this.handleKeydown = this.handleKeydown.bind(this);
    window.addEventListener('keydown', this.handleKeydown, { capture: true });
  }

  handleKeydown(event) {
    if (event.code === 'Space') {
      event.preventDefault();
      this.game.togglePause();
      return;
    }

    this.players.forEach((player) => {
      if (player.controller.handleKeydown(event)) {
        event.preventDefault();
      }
    });
  }

  destroy() {
    window.removeEventListener('keydown', this.handleKeydown, { capture: true });
  }
}
