import StoryApiService from '../../data/api';
import { MapHelper, truncateText, showFormattedDate } from '../../utils/index';
import { getStories, saveStory, deleteStories } from '../../utils/indexed-db';

export default class HomePage {
  async render() {
    return `
      <section class="container">
        <h1>Beranda</h1>
        <div class="loading" aria-label="Sedang memuat daftar cerita">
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
    let errorDiv = null;

    loading.classList.add('active');

    try {
      let stories = [];

      if (navigator.onLine) {
        // Fetch dari API jika online
        stories = await StoryApiService.getStories() || [];

        // Hapus data lama di IndexedDB, lalu simpan data baru
        if (stories.length > 0) {
          await deleteStories();
          await Promise.all(stories.map(story => saveStory(story)));
        }
      } else {
        // Jika offline, ambil dari IndexedDB
        stories = await getStories();
        if (stories.length === 0) {
          window.location.href = '/offline.html';
          return;
        }
      }

      loading.classList.remove('active');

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
      this._renderStories(stories);
      MapHelper.initStoryListMap('story-map', stories);
    } catch (error) {
      loading.classList.remove('active');
      console.error('HomePage afterRender error:', error);

      // Hapus error sebelumnya jika ada
      if (errorDiv) {
        errorDiv.remove();
        errorDiv = null;
      }

      errorDiv = document.createElement('div');
      errorDiv.className = 'error-container';
      errorDiv.innerHTML = `
        <p class="error-message">Gagal memuat cerita: ${error.message}</p>
        <button class="btn" onclick="location.reload()">Coba Lagi</button>
      `;
      storyList.appendChild(errorDiv);
    }
  }

  _renderStories(stories) {
    const storyList = document.querySelector('.story-list');
    storyList.innerHTML = stories
      .map(
        (story) => `
          <article class="story-item" role="listitem">
            <a href="#/story/${story.id}">
              <img src="${story.photoUrl}" alt="Gambar cerita oleh ${story.name || 'Pengguna'}" class="story-item__image">
            </a>
            <div class="story-item__content">
              <h2 class="story-item__title">
                <a href="#/story/${story.id}">${story.name || 'Pengguna'}</a>
              </h2>
              <p class="story-item__description">${truncateText(story.description || '', 100)}</p>
              <div class="story-item__info">
                <span class="story-item__author"><i class="fas fa-user"></i> ${story.name || 'Pengguna'}</span>
                <span class="story-item__date"><i class="fas fa-calendar"></i> ${showFormattedDate(story.createdAt || new Date().toISOString())}</span>
              </div>
            </div>
          </article>
        `
      )
      .join('');
  }
}