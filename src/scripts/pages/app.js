// pages/app.js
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
      })
    });
  }

  async renderPage() {
    try {
      // Check parameter route
      const url = getActiveRoute();
      const page = routes[url];
      
      if (!page) {
        this.#content.innerHTML = `
          <div class="container">
            <div class="error-container">
              <p class="error-message">Halaman tidak ditemukan</p>
              <a href="#/" class="btn">Kembali ke Beranda</a>
            </div>
          </div>
        `;
        return;
      }
      
      // Parse active URL for route with parameters
      const urlParams = parseActivePathname();
      
      // Inject parameters to page that needs it (like story detail)
      if (url === '/story/:id' && urlParams.id) {
        routes[url].id = urlParams.id;
      }
      
      // Check for View Transitions API support
      if (document.startViewTransition) {
        // Use View Transitions API
        document.startViewTransition(async () => {
          this.#content.innerHTML = await page.render();
          await page.afterRender();
        });
      } else {
        // Fallback jika View Transitions API tidak didukung
        this.#content.innerHTML = await page.render();
        await page.afterRender();
      }
    } catch (error) {
      console.error('Error rendering page:', error);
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
    }
  }
}

export default App;