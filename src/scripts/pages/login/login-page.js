import StoryApiService from "../../data/api";
import { subscribe } from '../../utils/push-notification';

export default class LoginPage {
  async render() {
    return `
      <section class="login-container">
        <h1 class="login-title">Masuk ke StoryShare</h1>
        <div class="loading-overlay"></div>
        <div class="loading" aria-label="Sedang memproses login">
          <div class="loading__spinner"></div>
        </div>
        <form id="login-form" class="login-form">
          <div class="form-group">
            <label for="email">Email</label>
            <input type="email" id="email" name="email" required aria-required="true">
          </div>
          <div class="form-group">
            <label for="password">Kata Sandi</label>
            <input type="password" id="password" name="password" required aria-required="true">
          </div>
          <button type="submit" class="btn btn-primary">Masuk</button>
          <p>Belum punya akun? <a href="#/register">Daftar di sini</a></p>
        </form>
      </section>
    `;
  }

  async afterRender() {
    const form = document.querySelector('#login-form');
    const loading = document.querySelector('.loading');
    const overlay = document.querySelector('.loading-overlay');
    const submitButton = form.querySelector('button[type="submit"]');
    let errorDiv = null;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      
      // Cek koneksi internet
      if (!navigator.onLine) {
        alert('Anda sedang offline');
        window.location.href = '/offline.html';
        return;
      }

      // Hapus pesan error sebelumnya jika ada
      if (errorDiv) {
        errorDiv.remove();
        errorDiv = null;
      }

      // Tampilkan loading
      loading.classList.add('active');
      overlay.classList.add('active');
      submitButton.disabled = true;
      form.setAttribute('aria-busy', 'true');

      try {
        const email = form.querySelector('#email').value;
        const password = form.querySelector('#password').value;

        // Panggil API login
        await StoryApiService.login({ email, password });

        // subscribe push notification
        try {
          await subscribe();
        } catch (pushError) {
          console.warn('Gagal mengatur push notification:', pushError);
        }

        // Sembunyikan loading
        loading.classList.remove('active');
        overlay.classList.remove('active');
        submitButton.disabled = false;
        form.removeAttribute('aria-busy');

        // Navigasi ke Beranda setelah login berhasil
        window.alert('Login berhasil');
        window.location.hash = '/';
      } catch (error) {
        // Sembunyikan loading
        loading.classList.remove('active');
        overlay.classList.remove('active');
        submitButton.disabled = false;
        form.removeAttribute('aria-busy');

        // Tampilkan pesan error di DOM
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = error.message || 'Login gagal. Silakan coba lagi.';
        form.appendChild(errorDiv);
      }
    });
  }
}