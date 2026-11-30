/* Seletor de local no mapa (Leaflet + OpenStreetMap). Fica dentro de uma janela
   para o dedo não "prender" a rolagem da página no celular. */
(() => {
  const campo = document.getElementById('campo-mapa');
  if (!campo) return;
  if (typeof L === 'undefined') { campo.hidden = true; return; } // sem Leaflet, o mapa some e o formulário segue normal

  const CENTRO = [-3.6886, -40.3497];                 // Sobral
  const LIMITES = [[-4.2, -40.9], [-3.2, -39.8]];     // mesma região aceita pelo servidor (mapa.sql)
  const $ = (id) => document.getElementById(id);
  const dlg = $('dlg-mapa');
  const confirmar = $('mapa-confirmar');
  let mapa = null, pino = null, atual = null, salvo = null;

  const icone = L.divIcon({
    className: 'pino-mapa', iconSize: [32, 40], iconAnchor: [16, 40],
    html: '<svg width="32" height="40" viewBox="0 0 24 30" aria-hidden="true"><path d="M12 29S2 19.5 2 11a10 10 0 0 1 20 0c0 8.500-10 18-10 18z" fill="#0a6fd0" stroke="#fff" stroke-width="1.500"/><circle cx="12" cy="11" r="4" fill="#fff"/></svg>',
  });

  function iniciar() {
    if (mapa) return;
    mapa = L.map('mapa', { center: CENTRO, zoom: 14, minZoom: 11, maxBounds: LIMITES, maxBoundsViscosity: 1 });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapa);
    mapa.on('click', (e) => marcar(e.latlng));
  }

  function marcar(pos) {
    atual = L.latLng(pos);
    if (!pino) {
      pino = L.marker(atual, { icon: icone, draggable: true, keyboard: true }).addTo(mapa);
      pino.on('dragend', () => { atual = pino.getLatLng(); });
    } else {
      pino.setLatLng(atual);
    }
    confirmar.disabled = false;
  }

  function abrir() {
    dlg.showModal();
    iniciar();
    setTimeout(() => {                                // o mapa precisa saber o tamanho real da janela
      mapa.invalidateSize();
      if (salvo) { marcar(salvo); mapa.setView(salvo, 17); }       // reabre no ponto já escolhido
      else if (pino) { mapa.removeLayer(pino); pino = null; atual = null; confirmar.disabled = true; mapa.setView(CENTRO, 14); }
    }, 80);
  }

  function aplicar() {
    $('latitude').value = salvo ? salvo.lat.toFixed(5) : '';
    $('longitude').value = salvo ? salvo.lng.toFixed(5) : '';
    $('mapa-texto').textContent = salvo ? 'Local marcado no mapa.' : 'Marque no mapa o local aproximado do problema.';
    $('btn-mapa-texto').textContent = salvo ? 'Alterar no mapa' : 'Escolher no mapa';
    $('btn-mapa-remover').hidden = !salvo;
  }

  $('btn-mapa').addEventListener('click', abrir);
  $('mapa-cancelar').addEventListener('click', () => dlg.close());
  $('mapa-fechar').addEventListener('click', () => dlg.close());
  confirmar.addEventListener('click', () => { salvo = atual; aplicar(); dlg.close(); });
  $('btn-mapa-remover').addEventListener('click', () => { salvo = null; aplicar(); });

  window.limparLocal = () => { salvo = null; aplicar(); };   // chamado depois de enviar o formulário
})();
