/* Mostra o local marcado pelo cidadão nos painéis da equipe (Leaflet + OpenStreetMap). */
let _mapaVer = null, _pinoVer = null;

function mostrarLocal(m) {
  const area = document.getElementById('d-mapa-area');
  if (!area) return;
  if (typeof L === 'undefined' || m.latitude == null || m.longitude == null) { area.hidden = true; return; }

  area.hidden = false;
  const pos = [m.latitude, m.longitude];
  document.getElementById('d-mapa-link').href = 'https://www.google.com/maps?q=' + m.latitude + ',' + m.longitude;

  if (!_mapaVer) {
    _mapaVer = L.map('d-mapa', { center: pos, zoom: 17, scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(_mapaVer);
    const icone = L.divIcon({
      className: 'pino-mapa', iconSize: [32, 40], iconAnchor: [16, 40],
      html: '<svg width="32" height="40" viewBox="0 0 24 30" aria-hidden="true"><path d="M12 29S2 19.5 2 11a10 10 0 0 1 20 0c0 8.500-10 18-10 18z" fill="#0a6fd0" stroke="#fff" stroke-width="1.500"/><circle cx="12" cy="11" r="4" fill="#fff"/></svg>',
    });
    _pinoVer = L.marker(pos, { icon: icone }).addTo(_mapaVer);
  } else {
    _pinoVer.setLatLng(pos);
    _mapaVer.setView(pos, 17);
  }
  setTimeout(() => _mapaVer.invalidateSize(), 80);   // a janela acabou de abrir
}
