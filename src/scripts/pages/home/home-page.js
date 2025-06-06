import StoryApiService from '../../data/api';
import { MapHelper, truncateText, showFormattedDate } from '../../utils/index';
import { getStories, saveStory, deleteStory } from '../../utils/indexed-db';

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
      } else {
        window.location.href = '/offline.html';
        return;
      }

      // Ambil data bookmark dari IndexedDB untuk memeriksa status
      const bookmarkedStories = await getStories();
      // Tandai cerita yang sudah di-bookmark
      stories = stories.map((story) => {
        const bookmarked = bookmarkedStories.find((b) => b.id === story.id);
        return { ...story, isBookmarked: bookmarked ? bookmarked.isBookmarked : false };
      });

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

      // Tambahkan event listener untuk tombol bookmark
      this._setupBookmarkListeners(stories);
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
              <button class="bookmark-btn btn" data-story-id="${story.id}">
                <i class="fas ${story.isBookmarked ? 'fa-trash' : 'fa-bookmark'}"></i>
                ${story.isBookmarked ? 'Remove from Bookmark' : 'Save to Bookmark'}
              </button>
            </div>
          </article>
        `
      )
      .join('');
  }

  _setupBookmarkListeners(stories) {
    const bookmarkButtons = document.querySelectorAll('.bookmark-btn');
    bookmarkButtons.forEach((button) => {
      button.addEventListener('click', async (e) => {
        e.preventDefault();
        const storyId = button.dataset.storyId;
        const storyIndex = stories.findIndex((s) => s.id === storyId);
        const story = stories[storyIndex];
        if (story) {
          try {
            if (story.isBookmarked) {
              // Hapus dari bookmark
              await deleteStory(storyId);
              stories[storyIndex].isBookmarked = false;
              alert('Cerita berhasil dihapus dari bookmark!');
            } else {
              // Tambah ke bookmark
              story.isBookmarked = true;
              await saveStory(story);
              alert('Cerita berhasil disimpan ke bookmark!');
            }
            // Perbarui tampilan tombol
            this._renderStories(stories);
            // Tambahkan ulang event listener setelah render ulang
            this._setupBookmarkListeners(stories);
          } catch (error) {
            alert(`Gagal memproses bookmark: ${error.message}`);
          }
        }
      });
    });
  }
}