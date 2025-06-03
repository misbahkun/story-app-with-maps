import StoryApiService from '../../data/api';
import { MapHelper, showFormattedDate } from '../../utils/index';
import { getStoryById, saveStory, deleteStory } from '../../utils/indexed-db';

export default class StoryDetailPage {
  constructor(id) {
    this.id = id;
  }

  async render() {
    return `
      <section class="container">
        <h1>Detail Cerita</h1>
        <div class="loading" aria-label="Sedang memuat detail cerita">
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
            <button class="btn btn-secondary delete-story" style="display: none;" aria-label="Hapus cerita ini dari penyimpanan lokal">Hapus Cerita</button>
          </div>
        </article>
      </section>
    `;
  }

  async afterRender() {
    const loading = document.querySelector('.loading');
    const storyDetail = document.querySelector('.story-detail');
    const appContainer = document.querySelector('#app');
    const image = storyDetail.querySelector('.story-detail__image');
    const title = storyDetail.querySelector('.story-detail__title');
    const author = storyDetail.querySelector('.story-detail__author');
    const date = storyDetail.querySelector('.story-detail__date');
    const description = storyDetail.querySelector('.story-detail__description');
    const deleteButton = storyDetail.querySelector('.delete-story');

    try {
      if (!this.id) throw new Error('ID cerita tidak ditemukan');

      let story = await getStoryById(this.id);
      let isFromCache = !!story;

      if (!story) {
        if (!navigator.onLine) {
          window.location.href = '/offline.html';
          return;
        }

        try {
          story = await StoryApiService.getStoryDetail(this.id);
          if (!story) {
            throw new Error('Cerita tidak ditemukan', { cause: { status: 404 } });
          }
          await saveStory(story);
        } catch (apiError) {
          // Normalize error object
          const error = apiError instanceof Error ? apiError : new Error('Unknown error');
          error.status = apiError.status || (apiError.cause?.status) || 500;
          if (error.status === 404) {
            throw new Error('Cerita tidak ditemukan', { cause: { status: 404 } });
          }
          throw error;
        }
      }

      // Sembunyikan loading dan tampilkan konten
      loading.style.display = 'none';
      storyDetail.style.display = 'block';

      // Isi konten
      image.src = story.photoUrl;
      image.alt = `Gambar cerita oleh ${story.name || 'Pengguna'}`;
      title.textContent = story.name || 'Pengguna';
      author.textContent = story.name || 'Pengguna';
      date.textContent = showFormattedDate(story.createdAt || new Date().toISOString());
      description.textContent = story.description || '';

      // Inisialisasi peta jika ada koordinat
      if (story.lat && story.lon) {
        MapHelper.initDetailMap('detail-map', story);
      } else {
        const mapContainer = document.querySelector('#detail-map');
        mapContainer.innerHTML = '<p>Lokasi tidak tersedia untuk cerita ini.</p>';
      }

      // Tampilkan tombol hapus hanya jika cerita berasal dari IndexedDB
      if (isFromCache) {
        deleteButton.style.display = 'block';
        deleteButton.addEventListener('click', async () => {
          if (confirm('Apakah Anda yakin ingin menghapus cerita ini dari penyimpanan lokal?')) {
            try {
              await deleteStory(this.id);
              alert('Cerita berhasil dihapus dari penyimpanan lokal.');
              window.location.hash = '/';
            } catch (error) {
              console.error('Failed to delete story:', error);
              alert(`Gagal menghapus cerita: ${error.message}`);
            }
          }
        });
      }
    } catch (error) {
      console.error('StoryDetailPage afterRender error:', error);

      if (appContainer) {
        appContainer.innerHTML = `
          <div class="container">
            <div class="error-container">
              <p class="error-message">
                ${error.status === 404 || error.message === 'ID cerita tidak ditemukan' 
                  ? 'Halaman tidak ditemukan' 
                  : `Gagal memuat detail cerita: ${error.message || 'Terjadi kesalahan'}`}
              </p>
              <a href="#/" class="btn">Kembali ke Beranda</a>
            </div>
          </div>
        `;
        loading.style.display = 'none';
      } else {
        console.error('App container (#app) not found in DOM');
      }
    }
  }
}