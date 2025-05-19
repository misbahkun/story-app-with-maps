import StoryApiService from '../../data/api';
import { MapHelper, showFormattedDate, truncateText } from '../../utils/index';

export default class StoryDetailPage {
  constructor() {
    this.id = null;
  }

  async render() {
    return `
      <section class="container">
        <a href="#main-content" class="skip-link">Lewati ke konten</a>
        <h1>Detail Cerita</h1>
        <div class="loading">
          <div class="loading__spinner"></div>
        </div>
        <article class="story-detail slide-up" style="display: none;">
          <img src="" alt="" class="story-detail__image">
          <div class="story-detail__content">
            <h2 class="story-detail__title"></h2>
            <div class="story-detail__info">
              <span class="story-detail__author"><i class="fas fa-user"></i> </span>
              <span class="story-detail__date"><i class="fas fa-calendar"></i> </span>
            </div>
            <p class="story-detail__description"></p>
            <div class="story-detail__map">
              <h3>Lokasi Cerita</h3>
              <div id="detail-map" class="map-container" aria-label="Peta lokasi cerita"></div>
            </div>
          </div>
        </article>
      </section>
    `;
  }

  async afterRender() {
    const loading = document.querySelector('.loading');
    const storyDetail = document.querySelector('.story-detail');
    const image = storyDetail.querySelector('.story-detail__image');
    const title = storyDetail.querySelector('.story-detail__title');
    const author = storyDetail.querySelector('.story-detail__author');
    const date = storyDetail.querySelector('.story-detail__date');
    const description = storyDetail.querySelector('.story-detail__description');

    try {
      if (!this.id) throw new Error('ID cerita tidak ditemukan');

      // Ambil detail cerita
      const story = await StoryApiService.getStoryDetail(this.id);
      loading.style.display = 'none';
      storyDetail.style.display = 'block';

      // Isi konten
      image.src = story.photoUrl;
      image.alt = `Gambar cerita oleh ${story.name}`;
      title.textContent = story.name;
      author.textContent = story.name;
      date.textContent = showFormattedDate(story.createdAt);
      description.textContent = story.description;

      // Inisialisasi peta jika ada koordinat
      if (story.lat && story.lon) {
        MapHelper.initDetailMap('detail-map', story);
      } else {
        const mapContainer = document.querySelector('#detail-map');
        mapContainer.innerHTML = '<p>Lokasi tidak tersedia untuk cerita ini.</p>';
      }
    } catch (error) {
      loading.style.display = 'none';
      storyDetail.innerHTML = `
        <div class="error-container">
          <p class="error-message">Gagal memuat detail cerita: ${error.message}</p>
          <a href="#/" class="btn">Kembali ke Beranda</a>
        </div>
      `;
    }
  }
}