import '../styles/styles.css';
import App from './pages/app';
import StoryApiService from './data/api';

function updateNavigation() {
  const authNavItems = document.querySelectorAll('.auth-nav');
  const logoutNavItem = document.querySelector('.logout-nav');
  const logoutButton = document.querySelector('#logout-button');
  const token = StoryApiService.getToken();

  if (token) {
    // Sembunyikan Login dan Register
    authNavItems.forEach(item => item.style.display = 'none');
    // Tampilkan Logout
    logoutNavItem.style.display = 'block';

    // Tambahkan event listener untuk logout
    logoutButton.addEventListener('click', () => {
      StoryApiService.logout();
      updateNavigation();
      window.location.hash = '/';
    });
  } else {
    // Tampilkan Login dan Register
    authNavItems.forEach(item => item.style.display = 'block');
    // Sembunyikan Logout
    logoutNavItem.style.display = 'none';
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const app = new App({
    content: document.querySelector('#main-content'),
    drawerButton: document.querySelector('#drawer-button'),
    navigationDrawer: document.querySelector('#navigation-drawer'),
  });

  // Perbarui navigasi saat halaman dimuat
  updateNavigation();
  
  await app.renderPage();

  window.addEventListener('hashchange', async () => {
    // Perbarui navigasi saat rute berubah
    updateNavigation();
    await app.renderPage();
  });
});