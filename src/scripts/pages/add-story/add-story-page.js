import StoryApiService from '../../data/api';
import { CameraHelper, MapHelper } from '../../utils/index';

export default class AddStoryPage {
  async render() {
    return `
      <section class="container">
        <a href="#main-content" class="skip-link">Lewati ke konten</a>
        <h1>Tambah Cerita Baru</h1>
        <div class="form-container fade-in">
          <h2 class="form-title">Bagikan Ceritamu</h2>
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
        alert(error.message);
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
        alert(error.message);
      }
    });

    // Event untuk submit form
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const description = form.querySelector('#description').value;
      const lat = latitudeInput.value;
      const lon = longitudeInput.value;

      if (!photoBlob) {
        alert('Silakan ambil foto terlebih dahuluUITable:.');
        return;
      }

      try {
        await StoryApiService.addStory({
          photo: photoBlob,
          description,
          lat: lat ? parseFloat(lat) : null,
          lon: lon ? parseFloat(lon) : null,
        });
        alert('Cerita berhasil ditambahkan!');
        window.location.hash = '/';
      } catch (error) {
        alert(`Gagal menambahkan cerita: ${error.message}`);
      } finally {
        if (photoBlob) {
          CameraHelper.revokeImageURL(cameraPreview.poster);
        }
      }
    });

    // Hentikan kamera saat halaman ditinggalkan
    window.addEventListener('hashchange', () => {
      CameraHelper.stopCamera();
    });
  }
}