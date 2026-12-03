
import Phaser from 'phaser';
import Level2Scene from '../game/Level2Scene';

export function showLevel2Page(
  username = 'Ocean Hero',
  onReturnToHome = () => {}
) {
  const app = document.querySelector('#app');

  app.innerHTML = `
    <main class="level1-page level2-page">

      <header class="level1-header" id="level2-header">
        <div>
          <h1>🌊 ECO-DEFENDER</h1>
          <p>Level 2 – Eco Recycling Factory</p>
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

  // Return to the mission map
  function returnToMissionMap(completed = false) {
    if (hasReturned) return;

    hasReturned = true;

    if (game) {
      game.destroy(true);
      game = null;
    }

    onReturnToHome(completed);
  }

  // Back to Missions button
  const backButton = document.querySelector('#back-home-btn');

  backButton.addEventListener('click', () => {
    if (isSavingProgress) return;

    returnToMissionMap(false);
  });

  // Create Phaser game
  game = new Phaser.Game({
    type: Phaser.AUTO,

    width: window.innerWidth,
    height: window.innerHeight - 75,

    parent: 'game-container',

    backgroundColor: '#063b58',

    scene: [Level2Scene],

    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH
    }
  });

  // Save Level 2 completion to the backend
  game.events.on('returnToMissions', async () => {
    if (hasReturned || isSavingProgress) return;

    isSavingProgress = true;
    backButton.disabled = true;

    try {
      const level2Scene = game.scene.getScene('Level2Scene');

      const response = await fetch(
        'http://localhost:5000/api/game/complete-level',
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            level: 2,
            score: level2Scene.levelScore
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to save Level 2 progress.'
        );
      }

      console.log('Level 2 progress saved successfully!', data);

      // Return to the mission map only after successful saving
      returnToMissionMap(true);

    } catch (error) {
      console.error('Level 2 completion error:', error);

      alert(
        'Unable to save your Level 2 progress. ' +
        error.message +
        '\n\nPlease try again.'
      );

      // Allow the player to try saving again
      const level2Scene = game.scene.getScene('Level2Scene');

      if (level2Scene) {
        level2Scene.returningToMissions = false;
      }

      isSavingProgress = false;
      backButton.disabled = false;
    }
  });
}
