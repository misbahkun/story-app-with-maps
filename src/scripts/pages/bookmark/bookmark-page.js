import { MapHelper, truncateText, showFormattedDate } from '../../utils/index';
import { getStories, deleteStory } from '../../utils/indexed-db';

export default class BookmarkPage {
  async render() {
    return `
      <section class="container">
        <h1>Bookmark</h1>
        <div class="loading" aria-label="Sedang memuat daftar cerita yang di-bookmark">
          <div class="loading__spinner"></div>
        </div>
        <div class="bookmark-list" role="list"></div>
        <div id="bookmark-map" class="map-container" aria-label="Peta lokasi cerita yang di-bookmark"></div>
      </section>
    `;
  }

  async afterRender() {
    const loading = document.querySelector('.loading');
    const bookmarkList = document.querySelector('.bookmark-list');
    let errorDiv = null;

    loading.classList.add('active');

    try {
      // Ambil cerita yang di-bookmark dari IndexedDB
      const allStories = await getStories();
      const bookmarkedStories = allStories.filter((story) => story.isBookmarked);

      loading.classList.remove('active');

      if (bookmarkedStories.length === 0) {
        bookmarkList.innerHTML = `
          <div class="empty-state">
            <p>Belum ada cerita yang di-bookmark.</p>
            <a href="#/" class="btn">Kembali ke Beranda</a>
          </div>
        `;
        return;
      }

      // Tampilkan daftar cerita yang di-bookmark
      this._renderBookmarkedStories(bookmarkedStories);
      MapHelper.initStoryListMap('bookmark-map', bookmarkedStories);

      // Tambahkan event listener untuk tombol hapus bookmark
      const removeButtons = document.querySelectorAll('.remove-bookmark-btn');
      removeButtons.forEach((button) => {
        button.addEventListener('click', async (e) => {
          e.preventDefault();
          const storyId = button.dataset.storyId;
          try {
            // Hapus cerita dari IndexedDB
            await deleteStory(storyId);
            alert('Cerita berhasil dihapus dari bookmark!');
            // Perbarui daftar tanpa reload halaman
            const updatedStories = (await getStories()).filter((s) => s.isBookmarked);
            if (updatedStories.length === 0) {
              bookmarkList.innerHTML = `
                <div class="empty-state">
                  <p>Belum ada cerita yang di-bookmark.</p>
                  <a href="#/" class="btn">Kembali ke Beranda</a>
                </div>
              `;
            } else {
              this._renderBookmarkedStories(updatedStories);
              MapHelper.initStoryListMap('bookmark-map', updatedStories);
            }
          } catch (error) {
            alert(`Gagal menghapus bookmark: ${error.message}`);
          }
        });
      });
    } catch (error) {
      loading.classList.remove('active');
      console.error('BookmarkPage afterRender error:', error);

      if (errorDiv) {
        errorDiv.remove();
        errorDiv = null;
      }

      errorDiv = document.createElement('div');
      errorDiv.className = 'error-container';
      errorDiv.innerHTML = `
        <p class="error-message">Gagal memuat cerita yang di-bookmark: ${error.message}</p>
        <button class="btn" onclick="location.reload()">Coba Lagi</button>
      `;
      bookmarkList.appendChild(errorDiv);
    }
  }

  _renderBookmarkedStories(stories) {
    const bookmarkList = document.querySelector('.bookmark-list');
    bookmarkList.innerHTML = stories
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
              <button class="remove-bookmark-btn btn" data-story-id="${story.id}">
                <i class="fas fa-trash"></i> Remove from Bookmark
              </button>
            </div>
          </article>
        `
      )
      .join('');
  }
}