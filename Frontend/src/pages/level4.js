
import Phaser from 'phaser';
import Level4Scene from '../game/level4/Level4Scene';

export function showLevel4Page(
  username = 'Ocean Hero',
  onReturnToHome = () => {}
) {
  const app = document.querySelector('#app');

  app.innerHTML = `
    <main class="level4-page">

      <button id="level4-back-btn" type="button">
        ← Back to Missions
      </button>

      <div id="level4-game-container"></div>

    </main>
  `;

  let hasReturned = false;
  let isSavingProgress = false;
  let game = null;

  const backButton = document.querySelector('#level4-back-btn');

  function returnToMissionMap(completed = false) {
    if (hasReturned) return;

    hasReturned = true;

    if (game) {
      game.destroy(true);
      game = null;
    }

    onReturnToHome(completed);
  }

  async function saveLevel4Progress() {
    if (hasReturned || isSavingProgress) return;

    isSavingProgress = true;
    backButton.disabled = true;

    try {
      const level4Scene = game.scene.getScene('Level4Scene');

      if (!level4Scene || !level4Scene.level4Completed) {
        throw new Error('Level 4 has not been completed yet.');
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
            level: 4,
            score: level4Scene.score
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to save Level 4 progress.'
        );
      }

      console.log('Level 4 progress saved successfully!', data);

      returnToMissionMap(true);

    } catch (error) {
      console.error('Level 4 completion error:', error);

      alert(
        'Unable to save your Level 4 progress. ' +
        error.message +
        '\n\nPlease try again.'
      );

      isSavingProgress = false;
      backButton.disabled = false;
    }
  }

  backButton.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (isSavingProgress) return;

    const level4Scene = game?.scene.getScene('Level4Scene');

    if (level4Scene?.level4Completed) {
      saveLevel4Progress();
    } else {
      returnToMissionMap(false);
    }
  });

  game = new Phaser.Game({
    type: Phaser.AUTO,

    width: window.innerWidth,
    height: window.innerHeight,

    parent: 'level4-game-container',

    backgroundColor: '#063b58',

    physics: {
      default: 'arcade',
      arcade: {
        debug: false
      }
    },

    scene: [Level4Scene],

    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH
    }
  });

  game.events.once('returnToMissions', () => {
    saveLevel4Progress();
  });
}
