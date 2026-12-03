
const API_URL = 'http://localhost:5000/api/leaderboard';

// Safely display usernames received from the backend.
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };

    return entities[char];
  });
}

// Medal for each ranking position.
function getRankIcon(rank) {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';

  return `#${rank}`;
}

// Create the Top 3 champion cards.
function createPodium(players) {
  const topThree = players.slice(0, 3);

  // Display second place, first place, then third place.
  const podiumOrder = [
    topThree[1],
    topThree[0],
    topThree[2]
  ].filter(Boolean);

  if (podiumOrder.length === 0) {
    return `
      <div class="ocean-empty-state">
        <span>🐠</span>
        <h3>No Ocean Heroes Yet</h3>
        <p>Complete missions to become one of the first champions!</p>
      </div>
    `;
  }

  return podiumOrder.map((player) => {
    const rank = Number(player.rank);
    const score = Number(player.totalScore) || 0;

    return `
      <article class="ocean-champion-card rank-${rank}">

        <div class="champion-crown">
          ${getRankIcon(rank)}
        </div>

        <div class="champion-avatar">
          🧜
        </div>

        <h3>${escapeHTML(player.username)}</h3>

        <div class="champion-score">
          ${score.toLocaleString()}
        </div>

        <span class="champion-points">OCEAN POINTS</span>

        <div class="champion-platform">
          ${rank === 1 ? 'CHAMPION' : `RANK ${rank}`}
        </div>

      </article>
    `;
  }).join('');
}

// Create the Top 10 ranking list.
function createRankingList(players) {
  if (players.length === 0) {
    return '';
  }

  return `
    <div class="ocean-ranking-table">

      <div class="ocean-ranking-heading">
        <span>RANK</span>
        <span>OCEAN HERO</span>
        <span>SCORE</span>
        <span>MISSIONS</span>
      </div>

      ${players.map((player) => `
        <div class="ocean-ranking-row">

          <span class="ocean-rank">
            ${getRankIcon(Number(player.rank))}
          </span>

          <span class="ocean-player-name">
            🐠 ${escapeHTML(player.username)}
          </span>

          <strong class="ocean-player-score">
            ${(Number(player.totalScore) || 0).toLocaleString()}
          </strong>

          <span class="ocean-player-levels">
            ${Number(player.completedLevels) || 0}/5
          </span>

        </div>
      `).join('')}

    </div>
  `;
}

// Display the leaderboard page.
export async function showLeaderboardPage(onBack = () => {}) {
  const app = document.querySelector('#app');

  if (!app) {
    console.error('Leaderboard container #app was not found.');
    return;
  }

  app.innerHTML = `
    <main class="login-page leaderboard-page">

      <div class="ocean-overlay"></div>

      <div class="leaderboard-container">

        <button
          class="leaderboard-back-button"
          id="leaderboard-back"
          type="button"
        >
          ← Back to Missions
        </button>

        <!-- INTRO / TROPHY PORTAL -->

        <section class="ocean-reveal-intro" id="ocean-reveal-intro">

          <div class="portal-decoration portal-one"></div>
          <div class="portal-decoration portal-two"></div>
          <div class="portal-decoration portal-three"></div>

          <div class="ocean-intro-content">

            <div class="ocean-intro-label">
              ✦ THE DEEP SEA CELEBRATION ✦
            </div>

            <div class="ocean-trophy-portal">

              <div class="portal-ring portal-ring-outer"></div>
              <div class="portal-ring portal-ring-middle"></div>
              <div class="portal-ring portal-ring-inner"></div>

              <div class="portal-light"></div>

              <div class="portal-trophy">
                🏆
              </div>

              <span class="portal-spark spark-one">✦</span>
              <span class="portal-spark spark-two">✧</span>
              <span class="portal-spark spark-three">✦</span>
              <span class="portal-spark spark-four">✧</span>

            </div>

            <h1>
              OCEAN POWER
              <span>CHAMPIONS</span>
            </h1>

            <p class="ocean-intro-description">
              Deep beneath the waves, the greatest Ocean Heroes
              are waiting to be discovered.
            </p>

            <div class="ocean-intro-decoration">
              <span>🌊</span>
              <span>🐬</span>
              <span>🫧</span>
            </div>

            <button
              class="ocean-reveal-button"
              id="reveal-champions"
              type="button"
            >
              <span class="reveal-button-icon">⚡</span>
              REVEAL THE CHAMPIONS
              <span class="reveal-button-arrow">→</span>
            </button>

            <p class="ocean-intro-hint">
              CLICK TO UNLOCK THE OCEAN'S GREATEST HEROES
            </p>

          </div>
        </section>

        <!-- ENERGY CHARGING ANIMATION -->

        <section
          class="ocean-charging-stage"
          id="ocean-charging-stage"
          aria-live="polite"
        >

          <div class="charging-orb">
            <div class="charging-orb-ring"></div>
            <div class="charging-orb-core">🌊</div>
          </div>

          <h2>AWAKENING THE OCEAN...</h2>

          <p>
            Gathering the power of our Ocean Heroes
          </p>

          <div class="charging-progress">
            <div class="charging-progress-fill"></div>
          </div>

          <span class="charging-caption">
            PREPARING THE CHAMPIONS
          </span>

        </section>

        <!-- LIGHT BURST -->

        <div class="ocean-light-burst" id="ocean-light-burst"></div>

        <!-- REVEALED LEADERBOARD -->

        <section
          class="ocean-leaderboard-reveal"
          id="ocean-leaderboard-reveal"
          aria-live="polite"
          hidden
        >

          <header class="ocean-leaderboard-header">

            <div class="ocean-header-eyebrow">
              ✦ THE OCEAN'S FINEST ✦
            </div>

            <div class="ocean-header-trophy">🏆</div>

            <h1>
              HALL OF
              <span>OCEAN HEROES</span>
            </h1>

            <p>
              Celebrating the heroes protecting our oceans,
              one mission at a time.
            </p>

          </header>

          <div class="ocean-leaderboard-panel">

            <div class="ocean-section-title">
              <span>✦</span>
              <div>
                <h2>THE LEGENDARY THREE</h2>
                <p>Our highest-scoring Ocean Guardians</p>
              </div>
              <span>✦</span>
            </div>

            <div
              class="ocean-champion-podium"
              id="leaderboard-podium"
            >
              <p class="ocean-loading-message">
                Loading our Ocean Heroes...
              </p>
            </div>

            <div class="ocean-ranking-section">

              <div class="ocean-section-title ranking-title">
                <span>🐬</span>
                <div>
                  <h2>THE TOP 10 OCEAN HEROES</h2>
                  <p>Ranked by lifetime best score</p>
                </div>
                <span>🌊</span>
              </div>

              <div id="leaderboard-list">
                <p class="ocean-loading-message">
                  Loading the rankings...
                </p>
              </div>

            </div>

            <footer class="ocean-leaderboard-footer">
              <div class="footer-wave">🌊 🐢 🐠 🌊</div>
              <p>EVERY DROP COUNTS. EVERY ACTION MATTERS.</p>
              <span>Keep protecting our beautiful oceans!</span>
            </footer>

          </div>

        </section>

      </div>
    </main>
  `;

  // Return to the Mission Map.
  document.querySelector('#leaderboard-back')
    .addEventListener('click', () => {
      onBack();
    });

  const intro = document.querySelector('#ocean-reveal-intro');
  const charging = document.querySelector('#ocean-charging-stage');
  const reveal = document.querySelector('#ocean-leaderboard-reveal');
  const lightBurst = document.querySelector('#ocean-light-burst');
  const revealButton = document.querySelector('#reveal-champions');

  let revealStarted = false;

  // Start the visual reveal sequence.
  revealButton.addEventListener('click', () => {
    if (revealStarted) return;

    revealStarted = true;
    revealButton.disabled = true;

    intro.classList.add('portal-activated');
    charging.classList.add('charging-active');

    // Reveal the leaderboard after the energy animation.
    window.setTimeout(() => {
      intro.hidden = true;
      charging.classList.remove('charging-active');

      lightBurst.classList.add('burst-active');

      reveal.hidden = false;
      reveal.classList.add('leaderboard-revealed');

      // Remove the temporary flash after its animation.
      window.setTimeout(() => {
        lightBurst.classList.remove('burst-active');
      }, 1100);

    }, 2800);
  });

  // Load real leaderboard data from the backend.
  async function loadLeaderboard() {
    const podium = document.querySelector('#leaderboard-podium');
    const list = document.querySelector('#leaderboard-list');

    try {
      podium.innerHTML = `
        <p class="ocean-loading-message">
          🌊 Loading our Ocean Heroes...
        </p>
      `;

      list.innerHTML = `
        <p class="ocean-loading-message">
          🐬 Gathering the rankings...
        </p>
      `;

      const response = await fetch(API_URL, {
        method: 'GET',
        credentials: 'include'
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Unable to load the leaderboard.'
        );
      }

      if (!Array.isArray(data.leaderboard)) {
        throw new Error('Invalid leaderboard data received.');
      }

      const players = data.leaderboard;

      if (players.length === 0) {
        podium.innerHTML = `
          <div class="ocean-empty-state">
            <span>🐢</span>
            <h3>The Ocean Needs Its First Heroes!</h3>
            <p>Complete a mission to claim your place here.</p>
          </div>
        `;

        list.innerHTML = `
          <p class="ocean-loading-message">
            No rankings are available yet.
          </p>
        `;

        return;
      }

      podium.innerHTML = createPodium(players);
      list.innerHTML = createRankingList(players);

    } catch (error) {
      console.error('Leaderboard loading error:', error);

      const safeMessage = escapeHTML(error.message);

      podium.innerHTML = `
        <div class="ocean-error-state">
          <span>🐢</span>
          <h3>The Ocean Is Temporarily Unavailable</h3>
          <p>${safeMessage}</p>
          <button id="leaderboard-retry" type="button">
            TRY AGAIN
          </button>
        </div>
      `;

      list.innerHTML = '';

      document.querySelector('#leaderboard-retry')
        ?.addEventListener('click', loadLeaderboard);
    }
  }

  // Start fetching while the player watches the intro.
  await loadLeaderboard();
}
