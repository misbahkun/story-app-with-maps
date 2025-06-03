import StoryApiService from '../../data/api';
import { CameraHelper, MapHelper } from '../../utils/index';

export default class AddStoryPage {
  async render() {
    return `
      <section class="container">
        <h1>Tambah Cerita Baru</h1>
        <div class="form-container fade-in">
          <h2 class="form-title">Bagikan Ceritamu</h2>
          <!-- Loading overlay & spinner -->
          <div class="loading-overlay"></div>
          <div class="loading" aria-label="Sedang memproses">
            <div class="loading__spinner"></div>
          </div>
          <form id="add-story-form">
            <div class="form-group">
              <label for="description" class="form-label">Deskripsi Cerita</label>
              <textarea
                id="description"
                name="description"
                class="form-textarea"
                required
                aria-describedby="description-hint"
              ></textarea>
              <p id="description-hint" class="form-hint">Masukkan deskripsi cerita Anda.</p>
            </div>
            <div class="form-group">
              <label for="cameraPreview" class="form-label">Ambil Foto</label>
              <video id="cameraPreview" class="camera-container" autoplay aria-label="Pratinjau kamera"></video>
              <div class="camera-actions">
                <button type="button" id="startCamera" class="btn btn-secondary">Nyalakan Kamera</button>
                <button type="button" id="takePhoto" class="btn btn-secondary" disabled>Ambil Foto</button>
              </div>
            </div>
            <div class="form-group">
              <label for="locationMap" class="form-label">Pilih Lokasi</label>
              <div id="locationMap" class="map-container" aria-label="Peta pemilihan lokasi"></div>
              <p id="locationPreview" class="location-preview">Belum ada lokasi yang dipilih.</p>
              <input type="hidden" id="latitude" name="latitude">
              <input type="hidden" id="longitude" name="longitude">
            </div>
            <button type="submit" class="btn btn-block">Tambah Cerita</button>
          </form>
        </div>
      </section>
    `;
  }

  async afterRender() {
    // Periksa apakah token tersedia
    const token = StoryApiService.getToken();
    if (!token) {
      alert('Silakan login terlebih dahulu untuk menambah cerita.');
      window.location.hash = '/login';
      return;
    }

    const form = document.querySelector('#add-story-form');
    const startCameraBtn = document.querySelector('#startCamera');
    const takePhotoBtn = document.querySelector('#takePhoto');
    const cameraPreview = document.querySelector('#cameraPreview');
    const locationPreview = document.querySelector('#locationPreview');
    const latitudeInput = document.querySelector('#latitude');
    const longitudeInput = document.querySelector('#longitude');
    const loading = document.querySelector('.loading');
    const overlay = document.querySelector('.loading-overlay');
    const submitButton = form.querySelector('button[type="submit"]');
    let photoBlob = null;

    // Inisialisasi peta untuk memilih lokasi
    MapHelper.initLocationPickerMap('locationMap', ({ lat, lon }) => {
      locationPreview.textContent = `Lokasi: Latitude ${lat.toFixed(6)}, Longitude ${lon.toFixed(6)}`;
      latitudeInput.value = lat;
      longitudeInput.value = lon;
    });

    // Event untuk menyalakan kamera
    startCameraBtn.addEventListener('click', async () => {
      try {
        await CameraHelper.startCamera(cameraPreview);
        startCameraBtn.disabled = true;
        takePhotoBtn.disabled = false;
      } catch (error) {
        alert(`Gagal menyalakan kamera: ${error.message}`);
      }
    });

    // Event untuk mengambil foto
    takePhotoBtn.addEventListener('click', async () => {
      try {
        photoBlob = await CameraHelper.takePhoto(cameraPreview);
        CameraHelper.stopCamera();
        cameraPreview.srcObject = null;
        cameraPreview.poster = CameraHelper.createImageURL(photoBlob);
        takePhotoBtn.disabled = true;
        startCameraBtn.disabled = false;
      } catch (error) {
        alert(`Gagal mengambil foto: ${error.message}`);
      }
    });

    // Event untuk submit form
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const description = form.querySelector('#description').value;
      const lat = latitudeInput.value;
      const lon = longitudeInput.value;

      if (!photoBlob) {
        alert('Silakan ambil foto terlebih dahulu.');
        return;
      }

      // Cek koneksi internet
      if (!navigator.onLine) {
        alert('Anda sedang offline');
        window.location.href = '/offline.html';
        return;
      }

      // Tampilkan loading
      loading.classList.add('active');
      overlay.classList.add('active');
      submitButton.disabled = true;
      form.setAttribute('aria-busy', 'true');

      try {
        const response = await StoryApiService.addStory({
          photo: photoBlob,
          description,
          lat: lat ? parseFloat(lat) : null,
          lon: lon ? parseFloat(lon) : null,
        });

        if (response.error) {
          throw new Error(response.message || 'Gagal menambahkan cerita');
        }

        await StoryApiService.getStories() || [];

        alert('Cerita berhasil ditambahkan!');
        window.location.hash = '/';
      } catch (error) {
        alert(`Gagal menambahkan cerita: ${error.message}`);
      } finally {
        // Sembunyikan loading
        loading.classList.remove('active');
        overlay.classList.remove('active');
        submitButton.disabled = false;
        form.removeAttribute('aria-busy');
        if (photoBlob) {
          CameraHelper.revokeImageURL(cameraPreview.poster);
          photoBlob = null;
        }
      }
    });

    // Hentikan kamera saat halaman ditinggalkan
    window.addEventListener('hashchange', () => {
      CameraHelper.stopCamera();
    });
  }
}