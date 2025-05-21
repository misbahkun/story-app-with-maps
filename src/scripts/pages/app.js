import routes from '../routes/routes';
import { getActiveRoute, parseActivePathname } from '../routes/url-parser';

class App {
  #content = null;
  #drawerButton = null;
  #navigationDrawer = null;

  constructor({ navigationDrawer, drawerButton, content }) {
    this.#content = content;
    this.#drawerButton = drawerButton;
    this.#navigationDrawer = navigationDrawer;

    this._setupDrawer();
    this._setupSkipLink();
  }

  _setupDrawer() {
    this.#drawerButton.addEventListener('click', () => {
      this.#navigationDrawer.classList.toggle('open');
    });

    document.body.addEventListener('click', (event) => {
      if (!this.#navigationDrawer.contains(event.target) && !this.#drawerButton.contains(event.target)) {
        this.#navigationDrawer.classList.remove('open');
      }

      this.#navigationDrawer.querySelectorAll('a').forEach((link) => {
        if (link.contains(event.target)) {
          this.#navigationDrawer.classList.remove('open');
        }
      });
    });
  }

  _setupSkipLink() {
    const skipLink = document.querySelector('.skip-link');
    const mainContent = document.querySelector('#main-content');
    const currentRoute = getActiveRoute();

    if (!skipLink) {
      console.warn('Skip link (.skip-link) not found in DOM');
      return;
    }
    if (!mainContent) {
      console.warn('Main content (#main-content) not found in DOM');
      return;
    }

    // Nonaktifkan skip link untuk /login dan /register
    if (currentRoute === '/login' || currentRoute === '/register') {
      console.log('Skip link disabled for route:', currentRoute);
      skipLink.removeEventListener('click', this._handleSkipLinkClick);
      skipLink.removeEventListener('focus', this._handleSkipLinkFocus);
      return;
    }

    // Hapus event listener sebelumnya
    skipLink.removeEventListener('click', this._handleSkipLinkClick);
    skipLink.removeEventListener('focus', this._handleSkipLinkFocus);

    this._handleSkipLinkClick = (event) => {
      event.preventDefault();
      mainContent.focus();
      mainContent.scrollIntoView({ behavior: 'smooth' });
      console.log('Skip link clicked, focus moved to #main-content');
    };

    this._handleSkipLinkFocus = () => {
      console.log('Skip link focused');
    };

    skipLink.addEventListener('click', this._handleSkipLinkClick);
    skipLink.addEventListener('focus', this._handleSkipLinkFocus);
  }

  async renderPage() {
    try {
      const url = getActiveRoute();
      const page = routes[url];

      // Atur kelas body untuk rute
      document.body.className = '';
      document.body.classList.add(`route-${url.replace(/[:/]/g, '-') || 'home'}`);

      if (!page) {
        this.#content.innerHTML = `
          <div class="container">
            <div class="error-container">
              <p class="error-message">Halaman tidak ditemukan</p>
              <a href="#/" class="btn">Kembali ke Beranda</a>
            </div>
          </div>
        `;
        this._setupSkipLink();
        return;
      }

      const urlParams = parseActivePathname();
      if (url === '/story/:id' && urlParams.id) {
        routes[url].id = urlParams.id;
      }

      if (document.startViewTransition) {
        document.startViewTransition(async () => {
          this.#content.innerHTML = await page.render();
          await page.afterRender();
          this._setupSkipLink();
        });
      } else {
        this.#content.innerHTML = await page.render();
        await page.afterRender();
        this._setupSkipLink();
      }
    } catch (error) {
      console.error('Error rendering page:', error);
      document.body.className = 'route-error';
      this.#content.innerHTML = `
        <div class="container">
          <div class="error-container">
            <p class="error-message">Terjadi kesalahan saat memuat halaman. Silakan coba lagi.</p>
            <button class="btn" id="retryButton">Coba Lagi</button>
          </div>
        </div>
      `;
      const retryButton = document.getElementById('retryButton');
      retryButton.addEventListener('click', () => {
        this.renderPage();
      });
      this._setupSkipLink();
    }
  }
}

export default App;