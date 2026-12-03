import { showLevel1Page } from './level1';
import { showLevel2Page } from './level2';
import { showLevel3Page } from './level3';
import { showLevel4Page } from './level4';
import { showLevel5Page } from './level5';
import { showLeaderboardPage } from './leaderboard';

import gameData from '../game/gameData';

// Initial game progression

let completedLevels = [];
let unlockedLevels = [];

function syncLevelProgress() {
  completedLevels = [];
  unlockedLevels = [];

  for (let i = 1; i <= 5; i++) {
    const levelKey = `level${i}`;

    if (gameData.completedLevels[levelKey]) {
      completedLevels.push(i);
    }

    if (gameData.unlockedLevels[levelKey]) {
      unlockedLevels.push(i);
    }
  }

  if (!unlockedLevels.includes(1)) {
    unlockedLevels.push(1);
    gameData.unlockedLevels.level1 = true;
  }
}

syncLevelProgress();

// Reset all game data

function resetAllGameData() {
  Object.assign(gameData.inventory, {
    plastic: 0,
    metal: 0,
    organic: 0
  });

  Object.assign(gameData.products, {
    plasticPots: 0,
    compostPackets: 0,
    metalTools: 0
  });

  gameData.score = 0;

  Object.assign(gameData.levelScores, {
    level1: 0,
    level2: 0,
    level3: 0,
    level4: 0,
    level5: 0
  });

  Object.assign(gameData.unlockedLevels, {
    level1: true,
    level2: false,
    level3: false,
    level4: false,
    level5: false
  });

  Object.assign(gameData.completedLevels, {
    level1: false,
    level2: false,
    level3: false,
    level4: false,
    level5: false
  });

  // Clear current game progress.
  // Do not remove the lifetime high score.
  localStorage.removeItem('ecoDefenderProgress');

  syncLevelProgress();
}

// Level progression functions

function isLevelUnlocked(levelNumber) {
  return unlockedLevels.includes(levelNumber);
}

function isLevelCompleted(levelNumber) {
  return completedLevels.includes(levelNumber);
}

function markLevelCompleted(levelNumber) {
  if (
    !Number.isInteger(levelNumber) ||
    levelNumber < 1 ||
    levelNumber > 5 ||
    !isLevelUnlocked(levelNumber)
  ) {
    return;
  }

  if (!completedLevels.includes(levelNumber)) {
    completedLevels.push(levelNumber);
  }

  gameData.completedLevels[`level${levelNumber}`] = true;

  const nextLevel = levelNumber + 1;

  if (nextLevel <= 5) {
    if (!unlockedLevels.includes(nextLevel)) {
      unlockedLevels.push(nextLevel);
    }

    gameData.unlockedLevels[`level${nextLevel}`] = true;
  }

  console.log('Completed Levels:', completedLevels);
  console.log('Unlocked Levels:', unlockedLevels);
}

function resetLevelProgress() {
  resetAllGameData();

  console.log('New game started.');
  console.log('Completed Levels:', completedLevels);
  console.log('Unlocked Levels:', unlockedLevels);
}

// Show information modal

function showInfoModal(title, content) {
  const existingModal = document.querySelector('#eco-info-modal');

  if (existingModal) {
    existingModal.remove();
  }

  const oldStyle = document.querySelector('#eco-modal-styles');

  if (oldStyle) {
    oldStyle.remove();
  }

  const modal = document.createElement('div');
  modal.id = 'eco-info-modal';

  modal.innerHTML = `
    <div class="eco-modal-overlay">
      <div class="eco-modal-box" role="dialog" aria-modal="true">

        <button
          class="eco-modal-close"
          id="close-eco-modal"
          aria-label="Close popup"
        >
          ✕
        </button>

        <div class="eco-modal-content">
          ${content}
        </div>

      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const style = document.createElement('style');
  style.id = 'eco-modal-styles';

  style.textContent = `
    #eco-info-modal {
      position: fixed;
      inset: 0;
      z-index: 99999;
      font-family: 'Nunito', sans-serif;
    }

    .eco-modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(1, 20, 32, 0.78);
      backdrop-filter: blur(7px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      overflow-y: auto;
    }

    .eco-modal-box {
      position: relative;
      width: 100%;
      max-width: 650px;
      max-height: 88vh;
      overflow-y: auto;
      background: linear-gradient(145deg, #ffffff, #eafaff, #fff5e8);
      border: 3px solid #7ee7e5;
      border-radius: 25px;
      box-shadow: 0 20px 70px rgba(0,0,0,0.4);
      padding: 32px 26px;
    }

    .eco-modal-close {
      position: absolute;
      top: 14px;
      right: 15px;
      width: 38px;
      height: 38px;
      border: none;
      border-radius: 50%;
      background: #ff6b6b;
      color: white;
      font-size: 19px;
      font-weight: 900;
      cursor: pointer;
      z-index: 5;
    }

    .eco-modal-content {
      width: 100%;
    }

    .eco-popup-header {
      text-align: center;
      margin-bottom: 24px;
      padding: 8px 25px 0;
    }

    .eco-popup-icon {
      width: 75px;
      height: 75px;
      margin: 0 auto 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #70e1d1, #4eb6ed);
      border-radius: 22px;
      font-size: 38px;
    }

    .eco-popup-header h2 {
      color: #073b4c;
      font-size: 26px;
      font-weight: 900;
      margin-bottom: 7px;
    }

    .eco-popup-header p {
      color: #587784;
      font-size: 14px;
      line-height: 1.6;
    }

    .eco-popup-divider {
      width: 75px;
      height: 4px;
      border-radius: 10px;
      background: linear-gradient(90deg, #19c6b4, #50b9f2, #ffb347);
      margin: 13px auto;
    }

    .eco-instruction-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .eco-instruction-card {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 14px;
      border-radius: 17px;
      box-shadow: 0 4px 12px rgba(20,60,80,0.07);
    }

    .eco-instruction-card:nth-child(1) { background: #e1f6ff; }
    .eco-instruction-card:nth-child(2) { background: #e5f9e9; }
    .eco-instruction-card:nth-child(3) { background: #fff3d9; }
    .eco-instruction-card:nth-child(4) { background: #ffe8ed; }
    .eco-instruction-card:nth-child(5) { background: #e9e6ff; }

    .eco-step-number {
      min-width: 40px;
      height: 40px;
      border-radius: 13px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: white;
      color: #087c91;
      font-weight: 900;
    }

    .eco-step-emoji {
      font-size: 29px;
      min-width: 35px;
      text-align: center;
    }

    .eco-step-text {
      flex: 1;
    }

    .eco-step-text h3 {
      color: #073b4c;
      font-size: 15px;
      font-weight: 900;
      margin-bottom: 4px;
    }

    .eco-step-text p {
      color: #56717e;
      font-size: 12px;
      line-height: 1.5;
      margin: 0;
    }

    .eco-tip-box {
      margin-top: 20px;
      padding: 15px;
      background: linear-gradient(120deg, #d5fff1, #e0f4ff);
      border-radius: 15px;
      border-left: 5px solid #15bfa3;
      color: #075b60;
      font-size: 13px;
      font-weight: 800;
      line-height: 1.6;
    }

    .eco-progress-summary {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      margin-bottom: 20px;
    }

    .eco-progress-stat {
      padding: 17px 10px;
      border-radius: 17px;
      text-align: center;
    }

    .eco-progress-stat:nth-child(1) { background: #e0f5ff; }
    .eco-progress-stat:nth-child(2) { background: #e4f9e8; }
    .eco-progress-stat:nth-child(3) { background: #fff0d9; }
    .eco-progress-stat:nth-child(4) { background: #eeeaff; }

    .eco-stat-icon {
      font-size: 27px;
      margin-bottom: 7px;
    }

    .eco-stat-value {
      display: block;
      color: #073b4c;
      font-size: 23px;
      font-weight: 900;
    }

    .eco-stat-label {
      display: block;
      color: #607984;
      font-size: 11px;
      font-weight: 800;
      margin-top: 4px;
    }

    .eco-progress-heading {
      color: #073b4c;
      font-size: 16px;
      font-weight: 900;
      margin: 20px 0 12px;
    }

    .eco-progress-level {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 14px;
      margin-bottom: 9px;
      background: white;
      border-radius: 13px;
      border: 1px solid #dceef2;
      gap: 8px;
    }

    .eco-progress-level-name {
      color: #164a5a;
      font-size: 13px;
      font-weight: 800;
    }

    .eco-progress-completed {
      color: #119b65;
      font-size: 11px;
      font-weight: 900;
    }

    .eco-progress-pending {
      color: #1595bd;
      font-size: 11px;
      font-weight: 900;
    }

    .eco-inventory-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 9px;
    }

    .eco-inventory-item {
      background: #e9f8fc;
      padding: 13px 5px;
      border-radius: 13px;
      text-align: center;
    }

    .eco-inventory-item span {
      display: block;
      font-size: 23px;
      margin-bottom: 5px;
    }

    .eco-inventory-item strong {
      display: block;
      color: #07546a;
      font-size: 17px;
    }

    .eco-inventory-item small {
      display: block;
      color: #68828d;
      font-size: 10px;
      margin-top: 3px;
    }

    .eco-popup-footer {
      text-align: center;
      margin-top: 20px;
      padding: 13px;
      background: #e2f8f2;
      border-radius: 13px;
      color: #087c69;
      font-size: 12px;
      font-weight: 800;
    }

    @media (max-width: 500px) {
      .eco-modal-box {
        padding: 25px 15px;
        border-radius: 20px;
        max-height: 90vh;
      }

      .eco-popup-header h2 {
        font-size: 21px;
      }

      .eco-instruction-card {
        gap: 9px;
        padding: 11px;
      }

      .eco-step-text h3 {
        font-size: 13px;
      }

      .eco-step-text p {
        font-size: 11px;
      }

      .eco-progress-stat {
        padding: 13px 7px;
      }

      .eco-inventory-grid {
        gap: 6px;
      }
    }
  `;

  document.head.appendChild(style);

  const closeModal = () => {
    modal.remove();
    style.remove();
    document.removeEventListener('keydown', handleEscape);
  };

  const handleEscape = (event) => {
    if (event.key === 'Escape') {
      closeModal();
    }
  };

  modal.querySelector('#close-eco-modal')
    .addEventListener('click', closeModal);

  modal.querySelector('.eco-modal-overlay')
    .addEventListener('click', (event) => {
      if (event.target.classList.contains('eco-modal-overlay')) {
        closeModal();
      }
    });

  document.addEventListener('keydown', handleEscape);

  modal.querySelector('[role="dialog"]')
    .setAttribute('aria-label', title);
}

// How to play popup

function showHowToPlayModal() {
  const content = `
    <div class="eco-popup-header">
      <div class="eco-popup-icon">📖</div>
      <h2>HOW TO PLAY ECO-DEFENDER</h2>
      <div class="eco-popup-divider"></div>
      <p>
        Become an Ocean Hero! Complete five missions
        to protect marine life and restore the ocean.
      </p>
    </div>

    <div class="eco-instruction-list">

      <div class="eco-instruction-card">
        <div class="eco-step-number">01</div>
        <div class="eco-step-emoji">🧹</div>
        <div class="eco-step-text">
          <h3>Ocean Cleanup</h3>
          <p>
            Explore the ocean, collect plastic, organic
            and metal waste, and clean up the underwater environment.
          </p>
        </div>
      </div>

      <div class="eco-instruction-card">
        <div class="eco-step-number">02</div>
        <div class="eco-step-emoji">♻️</div>
        <div class="eco-step-text">
          <h3>Eco Recycling Factory</h3>
          <p>
            Sort and recycle collected waste to create
            useful eco-friendly resources.
          </p>
        </div>
      </div>

      <div class="eco-instruction-card">
        <div class="eco-step-number">03</div>
        <div class="eco-step-emoji">🌱</div>
        <div class="eco-step-text">
          <h3>Reef Restoration</h3>
          <p>
            Use recycled resources to restore coral reefs
            and bring life back to the underwater environment.
          </p>
        </div>
      </div>

      <div class="eco-instruction-card">
        <div class="eco-step-number">04</div>
        <div class="eco-step-emoji">🐢</div>
        <div class="eco-step-text">
          <h3>Marine Animal Rescue</h3>
          <p>
            Rescue marine animals such as turtles,
            dolphins and seals from dangerous situations.
          </p>
        </div>
      </div>

      <div class="eco-instruction-card">
        <div class="eco-step-number">05</div>
        <div class="eco-step-emoji">🌊</div>
        <div class="eco-step-text">
          <h3>Deep Sea Guardian</h3>
          <p>
            Explore the deep ocean, complete challenges
            and become a true guardian of the sea.
          </p>
        </div>
      </div>

    </div>

    <div class="eco-tip-box">
      💡 OCEAN HERO TIP
      <br>
      Start with Level 1. Complete each mission
      to unlock the next level. Complete all five
      missions to become the ultimate Ocean Guardian!
    </div>

    <div class="eco-popup-footer">
      🌍 Every small action makes a big difference!
    </div>
  `;

  showInfoModal('How to Play Eco-Defender', content);
}

// My progress popup

function showMyProgressModal() {
  syncLevelProgress();

  const totalScore = Number(gameData.score) || 0;
  const completedCount = completedLevels.length;
  const unlockedCount = unlockedLevels.length;

  const inventory = gameData.inventory;
  const levelScores = gameData.levelScores;

  const names = {
    1: '🧹 Ocean Cleanup',
    2: '♻️ Eco Recycling Factory',
    3: '🌱 Reef Restoration',
    4: '🐢 Marine Animal Rescue',
    5: '🌊 Deep Sea Guardian'
  };

  const levelHTML = [1, 2, 3, 4, 5].map((level) => {
    const completed = isLevelCompleted(level);
    const unlocked = isLevelUnlocked(level);
    const score = Number(levelScores[`level${level}`]) || 0;

    const status = completed
      ? '✓ COMPLETED'
      : unlocked
        ? '▶ UNLOCKED'
        : '🔒 LOCKED';

    const statusClass = completed
      ? 'eco-progress-completed'
      : 'eco-progress-pending';

    return `
      <div class="eco-progress-level">
        <span class="eco-progress-level-name">
          ${names[level]}
        </span>

        <span class="${statusClass}">
          ${status} · ${score} pts
        </span>
      </div>
    `;
  }).join('');

  const content = `
    <div class="eco-popup-header">
      <div class="eco-popup-icon">🏆</div>
      <h2>MY OCEAN PROGRESS</h2>
      <div class="eco-popup-divider"></div>
      <p>
        Keep track of your achievements and see
        how much you have contributed to protecting the ocean!
      </p>
    </div>

    <div class="eco-progress-summary">

      <div class="eco-progress-stat">
        <div class="eco-stat-icon">⭐</div>
        <span class="eco-stat-value">${totalScore}</span>
        <span class="eco-stat-label">TOTAL SCORE</span>
      </div>

      <div class="eco-progress-stat">
        <div class="eco-stat-icon">🏅</div>
        <span class="eco-stat-value">${completedCount}/5</span>
        <span class="eco-stat-label">COMPLETED LEVELS</span>
      </div>

      <div class="eco-progress-stat">
        <div class="eco-stat-icon">🔓</div>
        <span class="eco-stat-value">${unlockedCount}/5</span>
        <span class="eco-stat-label">UNLOCKED LEVELS</span>
      </div>

      <div class="eco-progress-stat">
        <div class="eco-stat-icon">🌊</div>
        <span class="eco-stat-value">
          ${Math.round((completedCount / 5) * 100)}%
        </span>
        <span class="eco-stat-label">MISSION COMPLETION</span>
      </div>

    </div>

    <h3 class="eco-progress-heading">
      🎮 LEVEL ACHIEVEMENTS
    </h3>

    ${levelHTML}

    <h3 class="eco-progress-heading">
      🎒 COLLECTED OCEAN RESOURCES
    </h3>

    <div class="eco-inventory-grid">

      <div class="eco-inventory-item">
        <span>🧴</span>
        <strong>${Number(inventory.plastic) || 0}</strong>
        <small>Plastic</small>
      </div>

      <div class="eco-inventory-item">
        <span>🔩</span>
        <strong>${Number(inventory.metal) || 0}</strong>
        <small>Metal</small>
      </div>

      <div class="eco-inventory-item">
        <span>🍃</span>
        <strong>${Number(inventory.organic) || 0}</strong>
        <small>Organic</small>
      </div>

    </div>

    <div class="eco-popup-footer">
      🐬 Keep exploring, collecting and protecting our ocean!
    </div>
  `;

  showInfoModal('My Ocean Progress', content);
}

// Custom logout confirmation modal

function showLogoutConfirmation() {
  return new Promise((resolve) => {
    const existingModal = document.querySelector('#logout-confirm-modal');

    if (existingModal) {
      existingModal.remove();
    }

    const modal = document.createElement('div');
    modal.id = 'logout-confirm-modal';

    modal.innerHTML = `
      <div class="logout-modal-overlay">

        <div
          class="logout-modal-box"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
          aria-describedby="logout-modal-description"
        >

          <div class="logout-modal-decoration">🌊</div>

          <div class="logout-modal-icon">🚪</div>

          <h2 id="logout-modal-title">
            LEAVING THE OCEAN?
          </h2>

          <div class="logout-modal-divider"></div>

          <p id="logout-modal-description">
            Are you sure you want to log out of Eco-Defender?
          </p>

          <div class="logout-modal-info">
            🐢 Don't worry! Your saved game progress will remain safe.
          </div>

          <div class="logout-modal-actions">

            <button
              type="button"
              class="logout-cancel-button"
              id="cancel-logout"
            >
              ✕ CANCEL
            </button>

            <button
              type="button"
              class="logout-confirm-button"
              id="confirm-logout"
            >
              🚪 YES, LOG OUT
            </button>

          </div>

        </div>
      </div>
    `;

    document.body.appendChild(modal);

    let finished = false;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        closeModal(false);
      }
    };

    const closeModal = (confirmed) => {
      if (finished) return;

      finished = true;

      document.removeEventListener('keydown', handleEscape);

      modal.classList.add('logout-modal-closing');

      setTimeout(() => {
        modal.remove();
        resolve(confirmed);
      }, 180);
    };

    modal.querySelector('#cancel-logout')
      .addEventListener('click', () => closeModal(false));

    modal.querySelector('#confirm-logout')
      .addEventListener('click', () => closeModal(true));

    modal.querySelector('.logout-modal-overlay')
      .addEventListener('click', (event) => {
        if (event.target.classList.contains('logout-modal-overlay')) {
          closeModal(false);
        }
      });

    document.addEventListener('keydown', handleEscape);

    // Focus Cancel first to avoid accidental logout.
    modal.querySelector('#cancel-logout').focus();
  });
}

// Main home page

export async function showHomePage(username = 'Ocean Hero') {
  const app = document.querySelector('#app');

  if (!app) {
    console.error('Home page container #app was not found.');
    return;
  }

  // Load the logged-in player's profile

  try {
    const response = await fetch(
      'http://localhost:5000/api/player/profile',
      {
        method: 'GET',
        credentials: 'include'
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || 'Unable to retrieve your player profile.'
      );
    }

    const player =
      data.player ||
      data.user ||
      data.profile ||
      (data.data && (data.data.player || data.data.user || data.data)) ||
      null;

    if (!player) {
      throw new Error('The server returned an invalid player profile.');
    }

    username = player.username || username;

    if (player.totalScore !== undefined) {
      gameData.score = Number(player.totalScore) || 0;
    }

    if (player.levelScores && typeof player.levelScores === 'object') {
      Object.assign(gameData.levelScores, player.levelScores);
    }

    const serverCompletedLevels = Array.isArray(player.completedLevels)
      ? player.completedLevels
      : [];

    const serverUnlockedLevels = Array.isArray(player.unlockedLevels)
      ? player.unlockedLevels
      : [1];

    for (let i = 1; i <= 5; i++) {
      const levelKey = `level${i}`;

      gameData.completedLevels[levelKey] =
        serverCompletedLevels.includes(i);

      gameData.unlockedLevels[levelKey] =
        serverUnlockedLevels.includes(i);
    }

    gameData.unlockedLevels.level1 = true;

    if (player.inventory && typeof player.inventory === 'object') {
      Object.assign(gameData.inventory, player.inventory);
    }

    if (player.products && typeof player.products === 'object') {
      Object.assign(gameData.products, player.products);
    }

  } catch (error) {
    console.error('Player profile error:', error);

    alert(
      'Unable to load your player profile. Please check that you are logged in and the backend is running.'
    );

    return;
  }

  syncLevelProgress();

  // Safely display the username.
  const safeUsername = String(username).replace(/[&<>"']/g, (char) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };

    return entities[char];
  });

  // Level completion status.
  const level1Completed = isLevelCompleted(1);
  const level2Completed = isLevelCompleted(2);
  const level3Completed = isLevelCompleted(3);
  const level4Completed = isLevelCompleted(4);
  const level5Completed = isLevelCompleted(5);

  // Level unlocking status.
  const level1Unlocked = isLevelUnlocked(1);
  const level2Unlocked = isLevelUnlocked(2);
  const level3Unlocked = isLevelUnlocked(3);
  const level4Unlocked = isLevelUnlocked(4);
  const level5Unlocked = isLevelUnlocked(5);

  const missionStatus = (unlocked, completed) => {
    if (completed) return '✓ COMPLETED';
    if (unlocked) return '▶ START MISSION';
    return '🔒 LOCKED';
  };

  const missionClass = (unlocked, completed) => {
    if (completed) return 'completed-level';
    if (unlocked) return 'unlocked-level';
    return 'locked-level';
  };

  // Home page design

  app.innerHTML = `
    <main class="login-page home-page">

      <div class="ocean-overlay"></div>

      <div class="ocean-creatures">
        <span class="swimming-fish fish-one">🐠</span>
        <span class="swimming-fish fish-two">🐟</span>
        <span class="swimming-fish fish-three">🐡</span>
        <span class="swimming-turtle">🐢</span>
      </div>

      <button
        class="home-back-button logout-button"
        id="back-to-login"
        type="button"
        aria-label="Log out of Eco-Defender"
      >
        <span>🚪</span>
        LOG OUT
      </button>

      <div class="home-container">

        <header class="game-logo">
          <span class="logo-icon">🌊</span>
          <h1>ECO-<span>DEFENDER</span></h1>
          <p>Every drop counts. Every action matters.</p>
        </header>

        <section class="home-welcome">
          <div class="welcome-character">🧜‍♀️</div>

          <h2>Welcome, ${safeUsername}!</h2>

          <p>
            Your ocean adventure starts here.
            Complete missions and become a guardian of the sea!
          </p>
        </section>

        <section class="mission-section">

          <div class="mission-heading">
            <div>
              <h2>YOUR OCEAN MISSIONS</h2>
              <p>Five missions. One cleaner ocean.</p>
            </div>

            <span class="mission-count">🌊 5 LEVELS</span>
          </div>

          <div class="mission-grid">

            <button
              class="mission-card level-one ${missionClass(level1Unlocked, level1Completed)}"
              id="level-1"
              ${level1Unlocked ? '' : 'disabled'}
            >
              <span class="mission-number">01</span>
              <span class="mission-image">🧹</span>

              <span class="mission-info">
                <strong>Ocean Cleanup</strong>
                <small>Collect plastic, organic and metal waste.</small>
              </span>

              <span class="mission-status">
                ${missionStatus(level1Unlocked, level1Completed)}
              </span>
            </button>

            <button
              class="mission-card ${missionClass(level2Unlocked, level2Completed)}"
              id="level-2"
              ${level2Unlocked ? '' : 'disabled'}
            >
              <span class="mission-number">02</span>
              <span class="mission-image">♻️</span>

              <span class="mission-info">
                <strong>Eco Recycling Factory</strong>
                <small>Recycle waste and create useful resources.</small>
              </span>

              <span class="mission-status">
                ${missionStatus(level2Unlocked, level2Completed)}
              </span>
            </button>

            <button
              class="mission-card ${missionClass(level3Unlocked, level3Completed)}"
              id="level-3"
              ${level3Unlocked ? '' : 'disabled'}
            >
              <span class="mission-number">03</span>
              <span class="mission-image">🌱</span>

              <span class="mission-info">
                <strong>Reef Restoration</strong>
                <small>
                  Use recycled resources to restore the underwater environment.
                </small>
              </span>

              <span class="mission-status">
                ${missionStatus(level3Unlocked, level3Completed)}
              </span>
            </button>

            <button
              class="mission-card ${missionClass(level4Unlocked, level4Completed)}"
              id="level-4"
              ${level4Unlocked ? '' : 'disabled'}
            >
              <span class="mission-number">04</span>
              <span class="mission-image">🐢</span>

              <span class="mission-info">
                <strong>Marine Animal Rescue</strong>
                <small>
                  Rescue turtles, dolphins and seals in danger.
                </small>
              </span>

              <span class="mission-status">
                ${missionStatus(level4Unlocked, level4Completed)}
              </span>
            </button>

            <button
              class="mission-card ${missionClass(level5Unlocked, level5Completed)}"
              id="level-5"
              ${level5Unlocked ? '' : 'disabled'}
            >
              <span class="mission-number">05</span>
              <span class="mission-image">🌊</span>

              <span class="mission-info">
                <strong>Deep Sea Guardian</strong>
                <small>
                  Explore deep waters and overcome challenges.
                </small>
              </span>

              <span class="mission-status">
                ${missionStatus(level5Unlocked, level5Completed)}
              </span>
            </button>

          </div>
        </section>

        <section class="home-extra-menu">

          <button class="extra-menu-button" id="my-progress">
            🏆 MY PROGRESS
          </button>

          <button class="extra-menu-button" id="leaderboard">
            🥇 LEADERBOARD
          </button>

          <button class="extra-menu-button" id="how-to-play">
            📖 HOW TO PLAY
          </button>

        </section>

        <div class="home-footer">
          <p>🐢 Every small action makes a big difference!</p>
        </div>

      </div>
    </main>
  `;

  // Log out

  const logoutButton = document.querySelector('#back-to-login');

  logoutButton?.addEventListener('click', async () => {
    // Ask for confirmation before logging out.
    const confirmLogout = await showLogoutConfirmation();

    if (!confirmLogout) {
      return;
    }

    logoutButton.disabled = true;
    logoutButton.innerHTML = '<span>⏳</span> LOGGING OUT...';

    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/logout',
        {
          method: 'POST',
          credentials: 'include'
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to log out.');
      }

      // Reload the application.
      // MongoDB game progress is not reset by logging out.
      window.location.reload();

    } catch (error) {
      console.error('Logout error:', error);

      alert('Unable to log out. Please try again.');

      logoutButton.disabled = false;
      logoutButton.innerHTML = '<span>🚪</span> LOG OUT';
    }
  });

  // Level 1

  document.querySelector('#level-1')
    .addEventListener('click', () => {
      if (!isLevelUnlocked(1)) return;

      showLevel1Page(username, (completed) => {
        if (completed === true) {
          markLevelCompleted(1);
        }

        showHomePage(username);
      });
    });

  // Level 2

  document.querySelector('#level-2')
    .addEventListener('click', () => {
      if (!isLevelUnlocked(2)) return;

      showLevel2Page(username, (completed) => {
        if (completed === true) {
          markLevelCompleted(2);
        }

        showHomePage(username);
      });
    });

  // Level 3

  document.querySelector('#level-3')
    .addEventListener('click', () => {
      if (!isLevelUnlocked(3)) return;

      showLevel3Page(username, (completed) => {
        if (completed === true) {
          markLevelCompleted(3);
        }

        showHomePage(username);
      });
    });

  // Level 4

  document.querySelector('#level-4')
    .addEventListener('click', () => {
      if (!isLevelUnlocked(4)) return;

      showLevel4Page(username, (completed) => {
        if (completed === true) {
          markLevelCompleted(4);
        }

        showHomePage(username);
      });
    });

  // Level 5

  document.querySelector('#level-5')
    .addEventListener('click', () => {
      if (!isLevelUnlocked(5)) return;

      showLevel5Page(
        username,

        // BACK TO MISSIONS:
        // Preserve completed levels and scores.
        () => {
          showHomePage(username);
        },

        // PLAY AGAIN:
        // Reset MongoDB first, then reset frontend data.
        async () => {
          try {
            const response = await fetch(
              'http://localhost:5000/api/game/reset-progress',
              {
                method: 'POST',
                credentials: 'include',
                headers: {
                  'Content-Type': 'application/json'
                }
              }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
              throw new Error(
                data.message || 'Unable to reset game progress.'
              );
            }

            resetLevelProgress();

            console.log('Game progress successfully reset in MongoDB.');
            console.log('Starting a new game from Level 1.');

            await showHomePage(username);

          } catch (error) {
            console.error('Play Again reset error:', error);

            alert('Unable to start a new game. Please try again.');
          }
        },

        // LEVEL 5 COMPLETED.
        () => {
          markLevelCompleted(5);
        }
      );
    });

  // My progress button

  document.querySelector('#my-progress')
    .addEventListener('click', () => {
      showMyProgressModal();
    });

  // How to play button

  document.querySelector('#how-to-play')
    .addEventListener('click', () => {
      showHowToPlayModal();
    });

  // Leaderboard button

  document.querySelector('#leaderboard')
    .addEventListener('click', () => {
      showLeaderboardPage(() => {
        showHomePage(username);
      });
    });
}