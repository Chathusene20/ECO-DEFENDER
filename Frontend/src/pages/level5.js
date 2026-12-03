import Phaser from 'phaser';
import Level5Scene from '../game/level5/Level5Scene';
import gameData from '../game/gameData';

export function showLevel5Page(
  username = 'Ocean Hero',
  onReturnToHome = () => {},
  onPlayAgain = () => {},
  onLevelCompleted = () => {}
) {
  const app = document.querySelector('#app');

  if (!app) {
    console.error('App container not found.');
    return;
  }

  // Start Level 5 with a fresh local score.
  gameData.levelScores.level5 = 0;

  app.innerHTML = `
    <main class="level5-page">

      <button id="level5-back-btn" type="button">
        ← Back to Missions
      </button>

      <div id="level5-game-container"></div>

    </main>
  `;

  let hasReturned = false;
  let game = null;

  // Destroy Phaser game

  function destroyGame() {
    if (game) {
      game.destroy(true);
      game = null;
    }
  }

  // Return to mission map

  function returnToMissionMap() {
    if (hasReturned) return;

    hasReturned = true;

    destroyGame();

    onReturnToHome();
  }

  // Play again

  function replayWholeGame() {
    if (hasReturned) return;

    hasReturned = true;

    destroyGame();

    onPlayAgain();
  }

  // Save Level 5 progress to MongoDB

  async function saveLevel5Progress(score) {
    const response = await fetch(
      'http://localhost:5000/api/game/complete-level',
      {
        method: 'POST',

        credentials: 'include',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          level: 5,
          score: score
        })
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || 'Unable to save Level 5 progress.'
      );
    }

    console.log(
      'Level 5 progress saved successfully!',
      data
    );

    return data;
  }

  // Handle Level 5 completion

  async function handleLevel5Completed(score) {
    // First save the score in MongoDB.
    const result = await saveLevel5Progress(score);

    // Update the existing home-page completion callback.
    onLevelCompleted(score);

    return result;
  }

  // Back button

  document
    .querySelector('#level5-back-btn')
    .addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();

      // Going back manually does not complete Level 5.
      returnToMissionMap();
    });

  // Create Phaser game

  game = new Phaser.Game({
    type: Phaser.AUTO,

    width: window.innerWidth,

    height: window.innerHeight,

    parent: 'level5-game-container',

    backgroundColor: '#020d26',

    physics: {
      default: 'arcade',

      arcade: {
        debug: false
      }
    },

    scene: [
      new Level5Scene({
        username,

        onReturnToHome: returnToMissionMap,

        onPlayAgain: replayWholeGame,

        onLevelCompleted: handleLevel5Completed
      })
    ],

    scale: {
      mode: Phaser.Scale.RESIZE,

      autoCenter: Phaser.Scale.CENTER_BOTH
    }
  });
}