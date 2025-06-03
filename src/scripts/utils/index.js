import L from 'leaflet';
import CONFIG from '../config';

export function isServiceWorkerAvailable() {
  return 'serviceWorker' in navigator;
}

export async function registerServiceWorker() {
  if (!isServiceWorkerAvailable()) {
    console.log('Service Worker API unsupported');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register('/service-worker.js');
    console.log('Service worker telah terpasang', registration);
  } catch (error) {
    console.log('Failed to install service worker:', error);
  }
}

export function convertBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const showFormattedDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('id-ID', options);
};

export const CameraHelper = {
  async startCamera(videoElement) {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoElement.srcObject = stream;
    return stream;
  },

  async takePhoto(videoElement) {
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
    canvas.getContext('2d').drawImage(videoElement, 0, 0);
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/jpeg');
    });
  },

  stopCamera() {
    const videoElement = document.querySelector('#cameraPreview');
    if (videoElement && videoElement.srcObject) {
      videoElement.srcObject.getTracks().forEach(track => track.stop());
      videoElement.srcObject = null;
    }
  },

  createImageURL(blob) {
    return URL.createObjectURL(blob);
  },

  revokeImageURL(url) {
    URL.revokeObjectURL(url);
  },
};

export const MapHelper = {
  initStoryListMap(elementId, stories) {
    const map = L.map(elementId).setView(CONFIG.MAP.DEFAULT_CENTER, CONFIG.MAP.DEFAULT_ZOOM);

    // Tile Layer: OpenStreetMap
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    });

    // Tile Layer: MapTiler Satellite
    const mapTilerLayer = L.tileLayer(`https://api.maptiler.com/maps/satellite/{z}/{x}/{y}.jpg?key=${CONFIG.MAP.MAPTILER_API_KEY}`, {
      attribution: '&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a>',
    });

    // Default layer
    osmLayer.addTo(map);

    // Layer Control
    const baseLayers = {
      'OpenStreetMap': osmLayer,
      'Satellite (MapTiler)': mapTilerLayer,
    };
    L.control.layers(baseLayers).addTo(map);

    // Tambahkan marker untuk setiap cerita
    stories.forEach((story) => {
      if (story.lat && story.lon) {
        const marker = L.marker([story.lat, story.lon]).addTo(map);
        marker.bindPopup(`
          <h3>${story.name}</h3>
          <p>${truncateText(story.description, 50)}</p>
          <a href="#/story/${story.id}" class="map-popup-link">Lihat Detail</a>
        `);
      }
    });
  },

  initDetailMap(elementId, story) {
    const map = L.map(elementId).setView([story.lat, story.lon], 15);

    // Tile Layer: OpenStreetMap
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    });

    // Tile Layer: MapTiler Satellite
    const mapTilerLayer = L.tileLayer(`https://api.maptiler.com/maps/satellite/{z}/{x}/{y}.jpg?key=${CONFIG.MAP.MAPTILER_API_KEY}`, {
      attribution: '&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a>',
    });

    // Default layer
    osmLayer.addTo(map);

    // Layer Control
    const baseLayers = {
      'OpenStreetMap': osmLayer,
      'Satellite (MapTiler)': mapTilerLayer,
    };
    L.control.layers(baseLayers).addTo(map);

    // Tambahkan marker
    const marker = L.marker([story.lat, story.lon]).addTo(map);
    marker.bindPopup(`
      <h3>${story.name}</h3>
      <p>${truncateText(story.description, 50)}</p>
    `);
  },

  initLocationPickerMap(elementId, callback) {
    const map = L.map(elementId).setView(CONFIG.MAP.DEFAULT_CENTER, CONFIG.MAP.DEFAULT_ZOOM);

    // Tile Layer: OpenStreetMap
    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    });

    // Tile Layer: MapTiler Satellite
    const mapTilerLayer = L.tileLayer(`https://api.maptiler.com/maps/satellite/{z}/{x}/{y}.jpg?key=${CONFIG.MAP.MAPTILER_API_KEY}`, {
      attribution: '&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a>',
    });

    // Default layer
    osmLayer.addTo(map);

    // Layer Control
    const baseLayers = {
      'OpenStreetMap': osmLayer,
      'Satellite (MapTiler)': mapTilerLayer,
    };
    L.control.layers(baseLayers).addTo(map);

    // Event klik untuk memilih lokasi
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      L.marker([lat, lng]).addTo(map);
      callback({ lat, lon: lng });
    });
  },
};