import '../styles/styles.css';
import App from './pages/app';
import StoryApiService from './data/api';
import { registerServiceWorker } from './utils';

function updateNavigation() {
  const authNavItems = document.querySelectorAll('.auth-nav');
  const logoutNav = document.querySelector('.logout-nav');
  const token = StoryApiService.getToken();

  if (token) {
    authNavItems.forEach(item => item.style.display = 'none');
    logoutNav.style.display = 'block';
  } else {
    window.location.hash = '/login';
    authNavItems.forEach(item => item.style.display = 'block');
    logoutNav.style.display = 'none';
  }
}

function initLogoutButton() {
  const logoutButton = document.querySelector('#logout-button');
  if (logoutButton) {
    // Hapus event listener lama jika ada
    logoutButton.removeEventListener('click', handleLogout);
    logoutButton.addEventListener('click', handleLogout);
  }
}

async function handleLogout() {
  try {
    await StoryApiService.logout();
    updateNavigation();
    window.location.hash = '/login';
  } catch (error) {
    console.error('Gagal logout:', error);
    alert('Gagal logout. Silakan coba lagi.');
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const app = new App({
    content: document.querySelector('#main-content'),
    drawerButton: document.querySelector('#drawer-button'),
    navigationDrawer: document.querySelector('#navigation-drawer'),
  });

  updateNavigation();
  initLogoutButton();

  app.renderPage();

  await registerServiceWorker();

  window.addEventListener('hashchange', async () => {
    updateNavigation();
    initLogoutButton();
    await app.renderPage();
  });
});