
import Phaser from 'phaser';
import Level3Scene from '../game/level3/Level3Scene';

export function showLevel3Page(
  username = 'Ocean Hero',
  onReturnToHome = () => {}
) {
  const app = document.querySelector('#app');

  app.innerHTML = `
    <main class="level3-page">

      <header class="level1-header">
        <div>
          <h1>🌊 ECO-DEFENDER</h1>
          <p>Level 3 – Reef Restoration</p>
        </div>

        <button id="back-home-btn" type="button">
          ← Back to Missions
        </button>
      </header>

      <div id="game-container"></div>

    </main>
  `;

  let hasReturned = false;
  let isSavingProgress = false;
  let game = null;

  const backButton = document.querySelector('#back-home-btn');
  const gameContainer = document.querySelector('#game-container');

  // Return to the mission map and destroy the Phaser game.
  function returnToMissionMap(completed = false) {
    if (hasReturned) return;

    hasReturned = true;

    if (game) {
      game.destroy(true);
      game = null;
    }

    onReturnToHome(completed);
  }

  // Create the Level 3 Phaser game.
  game = new Phaser.Game({
    type: Phaser.AUTO,

    width: gameContainer.clientWidth,
    height: gameContainer.clientHeight,

    parent: 'game-container',

    backgroundColor: '#063b58',

    physics: {
      default: 'arcade',
      arcade: {
        debug: false
      }
    },

    scene: [Level3Scene],

    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH
    }
  });

  // Save Level 3 completion to the backend.
  async function saveLevel3Progress() {
    if (hasReturned || isSavingProgress) return;

    isSavingProgress = true;
    backButton.disabled = true;

    try {
      const level3Scene = game.scene.getScene('Level3Scene');

      if (!level3Scene || !level3Scene.completed) {
        throw new Error('Level 3 has not been completed.');
      }

      const response = await fetch(
        'http://localhost:5000/api/game/complete-level',
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            level: 3,
            score: level3Scene.score
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to save Level 3 progress.'
        );
      }

      console.log(
        'Level 3 progress saved successfully!',
        data
      );

      // Return home only after the backend confirms success.
      returnToMissionMap(true);

    } catch (error) {
      console.error('Level 3 completion error:', error);

      alert(
        'Unable to save your Level 3 progress.\n\n' +
        error.message +
        '\n\nPlease check your backend connection and click ' +
        '"Back to Missions" to try saving again.'
      );

      isSavingProgress = false;
      backButton.disabled = false;
    }
  }

  // Listen for the Level 3 completion event.
  game.events.on('returnToMissions', () => {
    console.log('Level 3 completed! Saving progress...');
    saveLevel3Progress();
  });

  // Handle the Back to Missions button.
  backButton.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (isSavingProgress || hasReturned) return;

    const level3Scene = game.scene.getScene('Level3Scene');

    // If the level is already completed, retry saving.
    if (level3Scene && level3Scene.completed) {
      saveLevel3Progress();
      return;
    }

    // Otherwise, leave without marking the level completed.
    returnToMissionMap(false);
  });
}
