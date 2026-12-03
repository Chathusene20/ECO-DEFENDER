import './style.css';

import { showRegisterPage } from './pages/register.js';
import { showHomePage } from './pages/home.js';
import { startBackgroundMusic } from './audio/backgroundMusic';

// Temporarily store credentials after successful registration.
let registeredCredentials = null;

// Display login page

function showLoginPage(credentials = null) {
    const app = document.querySelector('#app');

    app.innerHTML = `
      <main class="login-page">

        <div class="ocean-overlay"></div>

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

          <section class="login-card">

            <div class="welcome-icon">🐠</div>

            <h2>Welcome Back!</h2>

            <p class="login-subtitle">
              Your ocean adventure starts here.
            </p>

            <form id="login-form">

              <label for="username">Username</label>
              <input
                type="text"
                id="username"
                placeholder="Enter your username"
                required
              />

              <label for="password">Password</label>
              <input
                type="password"
                id="password"
                placeholder="Enter your password"
                required
              />

              <button type="submit" class="login-button">
                DIVE INTO THE OCEAN <span>➜</span>
              </button>

              <p id="login-message" role="alert"></p>

            </form>

            <p class="register-text">
              New to the ocean?
              <a href="#" id="register-link">Create an account</a>
            </p>

          </section>

          <p class="ocean-message">
            🐢 Protect marine life. Keep our oceans clean.
          </p>

        </div>

      </main>
    `;

    // Auto-fill registered credentials

    if (credentials) {
        document.querySelector('#username').value =
            credentials.username;

        document.querySelector('#password').value =
            credentials.password;

        registeredCredentials = null;
    }

    // Login using backend API

    document
        .querySelector('#login-form')
        .addEventListener('submit', async (event) => {

            event.preventDefault();

            const username = document
                .querySelector('#username')
                .value.trim();

            const password = document
                .querySelector('#password')
                .value;

            const button = document.querySelector('.login-button');
            const message = document.querySelector('#login-message');

            button.disabled = true;
            button.textContent = 'PLEASE WAIT...';

            message.textContent = '';
            message.style.color = '';

            try {
                const response = await fetch(
                    'http://localhost:5000/api/auth/login',
                    {
                        method: 'POST',

                        headers: {
                            'Content-Type': 'application/json'
                        },

                        credentials: 'include',

                        body: JSON.stringify({
                            identifier: username,
                            password: password
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || 'Login failed. Please try again.'
                    );
                }

                // Open Home page after successful login.
                await showHomePage(data.user.username);

            } catch (error) {

                console.error('Login error:', error);

                message.textContent =
                    error.message ||
                    'Unable to connect to the server. Please try again.';

                message.style.color = '#dc2626';

            } finally {

                button.disabled = false;

                button.innerHTML =
                    'DIVE INTO THE OCEAN <span>➜</span>';
            }
        });

    // Open registration page

    document
        .querySelector('#register-link')
        .addEventListener('click', (event) => {

            event.preventDefault();

            showRegisterPage();
        });
}

// Return to login after registration

export function returnToLoginAfterRegistration(username, password) {

    registeredCredentials = {
        username,
        password
    };

    showLoginPage(registeredCredentials);
}

// Check existing login session

async function checkLoginSession() {

    try {

        const response = await fetch(
            'http://localhost:5000/api/auth/me',
            {
                method: 'GET',
                credentials: 'include'
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.user) {

            showLoginPage();

            return;
        }

        // Existing login session found.
        // Open Home page without asking the player to log in again.

        console.log('Existing login session found.');

        await showHomePage(data.user.username);

    } catch (error) {

        console.error('Session check error:', error);

        // If the backend cannot be reached,
        // display the login page.

        showLoginPage();
    }
}

// Initialise application

checkLoginSession();

// Start background music after the player's first interaction.
document.addEventListener(
  'pointerdown',
  () => {
    startBackgroundMusic();
  },
  { once: true }
);