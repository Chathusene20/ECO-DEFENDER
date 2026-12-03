import { returnToLoginAfterRegistration } from '../main.js';

export function showRegisterPage() {
  const app = document.querySelector('#app');

  app.innerHTML = `
    <main class="login-page">

      <div class="ocean-overlay"></div>

      <!-- Animated underwater creatures -->
      <div class="ocean-creatures">
        <span class="swimming-fish fish-one">🐠</span>
        <span class="swimming-fish fish-two">🐟</span>
        <span class="swimming-fish fish-three">🐡</span>
        <span class="swimming-turtle">🐢</span>
      </div>

      <div class="login-container">

        <div class="game-logo">
          <span class="logo-icon">🌊</span>
          <h1>ECO-<span>DEFENDER</span></h1>
          <p>Every drop counts. Every action matters.</p>
        </div>

        <section class="login-card register-card">

          <div class="welcome-icon">🐬</div>

          <h2>Join the Ocean Team!</h2>

          <p class="login-subtitle">
            Create your account and become an ocean hero.
          </p>

          <form id="register-form">

            <label for="register-username">Username</label>
            <input
              type="text"
              id="register-username"
              placeholder="Choose a username"
              required
              minlength="3"
            />

            <label for="register-email">Email Address</label>
            <input
              type="email"
              id="register-email"
              placeholder="Enter your email address"
              required
            />

            <label for="register-password">Password</label>
            <input
              type="password"
              id="register-password"
              placeholder="Create a password"
              required
              minlength="8"
            />

            <label for="confirm-password">Confirm Password</label>
            <input
              type="password"
              id="confirm-password"
              placeholder="Enter your password again"
              required
              minlength="8"
            />

            <p id="register-message" class="register-message"></p>

            <button type="submit" class="login-button">
              CREATE ACCOUNT <span>➜</span>
            </button>

          </form>

          <p class="register-text">
            Already have an account?
            <a href="#" id="back-to-login">Login here</a>
          </p>

        </section>

        <p class="ocean-message">
          🐢 Protect marine life. Keep our oceans clean.
        </p>

      </div>

    </main>
  `;

  // Get form elements

  const registerForm = document.querySelector('#register-form');
  const message = document.querySelector('#register-message');

  const registerButton = registerForm.querySelector(
    'button[type="submit"]'
  );

  // Registration form submission

  registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const username = document
      .querySelector('#register-username')
      .value.trim();

    const email = document
      .querySelector('#register-email')
      .value.trim();

    const password = document
      .querySelector('#register-password')
      .value;

    const confirmPassword = document
      .querySelector('#confirm-password')
      .value;

    // Frontend validation

    if (username.length < 3) {
      message.textContent =
        'Username must contain at least 3 characters.';

      message.className = 'register-message error';
      return;
    }

    if (password.length < 8) {
      message.textContent =
        'Password must contain at least 8 characters.';

      message.className = 'register-message error';
      return;
    }

    if (password !== confirmPassword) {
      message.textContent =
        'Passwords do not match. Please try again.';

      message.className = 'register-message error';
      return;
    }

    // Send registration data to backend

    try {
      registerButton.disabled = true;
      registerButton.textContent = 'CREATING ACCOUNT...';

      message.textContent =
        'Creating your ocean hero account...';

      message.className = 'register-message';

      const response = await fetch(
        'http://localhost:5000/api/auth/register',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          credentials: 'include',

          body: JSON.stringify({
            username,
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'Registration failed. Please try again.'
        );
      }

      // Registration success

      message.textContent =
        'Account created successfully! Redirecting to login...';

      message.className = 'register-message success';

      // Automatically return to login with both credentials
      setTimeout(() => {
        returnToLoginAfterRegistration(username, password);
      }, 1500);

    } catch (error) {

      console.error('Registration error:', error);

      message.textContent =
        error.message ||
        'Unable to connect to the server. Please try again.';

      message.className = 'register-message error';

      registerButton.disabled = false;

      registerButton.innerHTML =
        'CREATE ACCOUNT <span>➜</span>';
    }
  });

  // Return to login page

  document
    .querySelector('#back-to-login')
    .addEventListener('click', (event) => {

      event.preventDefault();

      returnToLoginAfterRegistration('', '');

    });
}