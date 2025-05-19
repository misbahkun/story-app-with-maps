export default class AboutPage {
  async render() {
    return `
      <section class="about-container">
        <a href="#main-content" class="skip-link" aria-label="Lewati navigasi dan langsung ke konten utama">Lewati ke konten</a>
        <h1 class="about-title">Tentang StoryShare</h1>
        <div class="about-card fade-in">
          <p>StoryShare adalah platform untuk berbagi cerita dari berbagai tempat dengan foto dan lokasi. Kami memungkinkan pengguna untuk:</p>
          <ul class="about-list">
            <li>Mengunggah cerita dengan foto menggunakan kamera perangkat.</li>
            <li>Menandai lokasi cerita pada peta interaktif.</li>
            <li>Melihat cerita dari pengguna lain di seluruh dunia.</li>
          </ul>
          <p>Aplikasi ini dibuat dengan fokus pada aksesibilitas dan pengalaman pengguna yang mulus menggunakan teknologi modern seperti Single-Page Application dan View Transition API.</p>
          <a href="#/" class="btn btn-primary back-to-home">Kembali ke Beranda</a>
        </div>
      </section>
    `;
  }

  async afterRender() {
    // Aktifkan animasi fade-in
    const aboutCard = document.querySelector('.about-card');
    aboutCard.classList.add('fade-in-active');
  }
}