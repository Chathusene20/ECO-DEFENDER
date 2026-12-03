
import backgroundMusic from '../assets/sounds/background.mp3';

const music = new Audio(backgroundMusic);

music.loop = true;
music.volume = 0.15;

let musicStarted = false;

export function startBackgroundMusic() {
  if (musicStarted) {
    return;
  }

  musicStarted = true;

  music.play().catch(() => {
    musicStarted = false;
  });
}
