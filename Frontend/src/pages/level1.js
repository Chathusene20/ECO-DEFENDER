import Phaser from 'phaser';
import Level1Scene from '../game/Level1Scene';

export function showLevel1Page(
  username = 'Ocean Hero',
  onReturnToHome = () => {}
) {

  // Display Level 1 page

  document.querySelector('#app').innerHTML = `

    <main class="level1-page">

      <header class="level1-header">

        <div>
          <h1>🌊 ECO-DEFENDER</h1>
          <p>Level 1 – Ocean Cleanup</p>
        </div>

        <button id="back-home-btn" type="button">
          ← Back to Missions
        </button>

      </header>

      <div id="game-container"></div>

    </main>

  `;

  // Create Phaser game

  const game = new Phaser.Game({

    type: Phaser.AUTO,

    width: window.innerWidth,
    height: window.innerHeight,

    parent: 'game-container',

    backgroundColor: '#063b58',

    scene: [Level1Scene],

    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH
    }

  });

  // Prevent multiple returns

  let hasReturned = false;
  let isSavingProgress = false;

  // Return to mission map

  function returnToMissionMap(completed) {

    if (hasReturned) return;

    hasReturned = true;

    // Destroy Phaser game.
    game.destroy(true);

    // Notify the Home page.
    onReturnToHome(completed);

  }

  // Save Level 1 completion to backend

  async function saveLevel1Progress() {

    if (hasReturned || isSavingProgress) return;

    isSavingProgress = true;

    const backButton = document.querySelector('#back-home-btn');

    if (backButton) {
      backButton.disabled = true;
      backButton.textContent = 'Saving Progress...';
    }

    try {

      const response = await fetch(
        'http://localhost:5000/api/game/complete-level',
        {
          method: 'POST',

          credentials: 'include',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({
            level: 1
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to save Level 1 progress.'
        );
      }

      console.log('Level 1 completed successfully!');
      console.log('Backend response:', data);

      // Return to Home only after the backend confirms success.
      returnToMissionMap(true);

    } catch (error) {

      console.error('Level 1 progress error:', error);

      alert(
        'Your Level 1 progress could not be saved. Please check that you are logged in and the backend is running. You can replay the level and try again.'
      );

      // Do not mark the level completed locally if the backend
      // did not confirm that it was saved.
      returnToMissionMap(false);

    }

  }

  // Level completion event

  game.events.once('level2', () => {

    console.log('Level 1 completed!');

    // Save the completion to MongoDB.
    saveLevel1Progress();

  });

  // Back to missions button

  document
    .querySelector('#back-home-btn')
    .addEventListener('click', () => {

      if (isSavingProgress || hasReturned) return;

      console.log('Returning without completing Level 1');

      returnToMissionMap(false);

    });

}