import StoryApiService from "../../data/api";

export default class RegisterPage {
  async render() {
    return `
      <section class="register-container">
        <h1 class="register-title">Daftar ke StoryShare</h1>
        <div class="loading-overlay"></div>
        <div class="loading" aria-label="Sedang memproses registrasi">
          <div class="loading__spinner"></div>
        </div>
        <form id="register-form" class="register-form">
          <div class="form-group">
            <label for="name">Nama</label>
            <input type="text" id="name" name="name" required aria-required="true">
          </div>
          <div class="form-group">
            <label for="email">Email</label>
            <input type="email" id="email" name="email" required aria-required="true">
          </div>
          <div class="form-group">
            <label for="password">Kata Sandi</label>
            <input type="password" id="password" name="password" required aria-required="true">
          </div>
          <button type="submit" class="btn btn-primary">Daftar</button>
          <p>Sudah punya akun? <a href="#/login">Masuk di sini</a></p>
        </form>
      </section>
    `;
  }

  async afterRender() {
    const form = document.querySelector('#register-form');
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
        const name = form.querySelector('#name').value;
        const email = form.querySelector('#email').value;
        const password = form.querySelector('#password').value;

        // Panggil API register
        await StoryApiService.register({ name, email, password });

        // Sembunyikan loading
        loading.classList.remove('active');
        overlay.classList.remove('active');
        submitButton.disabled = false;
        form.removeAttribute('aria-busy');

        // Navigasi ke Login setelah register berhasil
        window.alert('Register berhasil')
        window.location.hash = '/login';
      } catch (error) {
        // Sembunyikan loading
        loading.classList.remove('active');
        overlay.classList.remove('active');
        submitButton.disabled = false;
        form.removeAttribute('aria-busy');

        // Tampilkan pesan error di DOM
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = error.message || 'Registrasi gagal. Silakan coba lagi.';
        form.appendChild(errorDiv);
      }
    });
  }
}