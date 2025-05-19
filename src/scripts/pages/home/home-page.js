import StoryApiService from '../../data/api';
import { MapHelper, truncateText, showFormattedDate } from '../../utils/index';

export default class HomePage {
  async render() {
    return `
      <section class="container">
        <a href="#main-content" class="skip-link">Lewati ke konten</a>
        <h1>Beranda</h1>
        <div class="loading">
          <div class="loading__spinner"></div>
        </div>
        <div class="story-list" role="list"></div>
        <div id="story-map" class="map-container" aria-label="Peta lokasi cerita"></div>
      </section>
    `;
  }

  async afterRender() {
    const loading = document.querySelector('.loading');
    const storyList = document.querySelector('.story-list');

    try {
      // Ambil data cerita
      const stories = await StoryApiService.getStories();
      loading.style.display = 'none';

      if (stories.length === 0) {
        storyList.innerHTML = `
          <div class="empty-state">
            <p>Belum ada cerita yang dibagikan.</p>
            <a href="#/add" class="btn">Tambah Cerita</a>
          </div>
        `;
        return;
      }

      // Tampilkan daftar cerita
      storyList.innerHTML = stories
        .map(
          (story) => `
            <article class="story-item" role="listitem">
            <a href="#/story/${story.id}">
              <img src="${story.photoUrl}" alt="Gambar cerita oleh ${story.name}" class="story-item__image">
            </a>
              <div class="story-item__content">
                <h2 class="story-item__title">
                  <a href="#/story/${story.id}">${story.name}</a>
                </h2>
                <p class="story-item__description">${truncateText(story.description, 100)}</p>
                <div class="story-item__info">
                  <span class="story-item__author"><i class="fas fa-user"></i> ${story.name}</span>
                  <span class="story-item__date"><i class="fas fa-calendar"></i> ${showFormattedDate(story.createdAt)}</span>
                </div>
              </div>
            </article>
          `
        )
        .join('');

      // Inisialisasi peta
      MapHelper.initStoryListMap('story-map', stories);
    } catch (error) {
      loading.style.display = 'none';
      storyList.innerHTML = `
        <div class="error-container">
          <p class="error-message">Gagal memuat cerita: ${error.message}</p>
          <button class="btn" onclick="location.reload()">Coba Lagi</button>
        </div>
      `;
    }
  }
}