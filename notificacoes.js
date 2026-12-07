/* Minhas manifestações neste aparelho: sino no topo + janela com protocolo e código.
   Tudo fica SÓ no navegador da pessoa (localStorage). Nada daqui vai para o servidor
   e o aparelho não é identificado de nenhuma forma. */
(() => {
  const CHAVE = 'fc_minhas_v1';
  const MAX = 10;                       // guarda as 10 mais recentes

  const ler = () => {
    try { const v = JSON.parse(localStorage.getItem(CHAVE) || '[]'); return Array.isArray(v) ? v : []; }
    catch { return []; }
  };
  const gravar = (lista) => { try { localStorage.setItem(CHAVE, JSON.stringify(lista.slice(0, MAX))); } catch { /* modo privado */ } };

  /* ---------- API usada pelas outras páginas ---------- */
  window.Minhas = {
    listar: ler,
    salvar(item) {
      const lista = ler().filter((x) => x.protocolo !== item.protocolo);
      lista.unshift({
        protocolo: item.protocolo, codigo: item.codigo, titulo: item.titulo || '',
        criadaEm: new Date().toISOString(), novo: true, avisado: false,
      });
      gravar(lista);
      desenhar();
    },
    remover(protocolo) { gravar(ler().filter((x) => x.protocolo !== protocolo)); desenhar(); },
  };

  /* ---------- Sino no topo (só em páginas com menu) ---------- */
  const nav = document.querySelector('.nav');
  const btnMenu = document.getElementById('menu-btn');
  let sino, badge, dlg, listaEl, toast;

  if (nav && btnMenu) {
    const acoes = document.createElement('div');
    acoes.className = 'nav-acoes';
    sino = document.createElement('button');
    sino.type = 'button'; sino.className = 'sino'; sino.hidden = true;
    sino.innerHTML =
      '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.700 21a2 2 0 0 1-3.400 0"/></svg>' +
      '<span class="sino-badge" hidden aria-hidden="true">!</span>';
    badge = sino.querySelector('.sino-badge');
    nav.insertBefore(acoes, btnMenu);
    acoes.append(sino, btnMenu);          // o botão do menu continua funcionando (só mudou de lugar)

    /* ---------- Janela "Suas manifestações" ---------- */
    dlg = document.createElement('dialog');
    dlg.className = 'dlg-minhas';
    dlg.setAttribute('aria-labelledby', 'minhas-titulo');
    dlg.innerHTML =
      '<div class="minhas-topo"><h2 id="minhas-titulo">Suas manifestações</h2>' +
      '<button type="button" class="minhas-x" aria-label="Fechar">&times;</button></div>' +
      '<p class="minhas-intro">Guardamos o protocolo e o código só <strong>neste aparelho</strong>, para você acompanhar sem precisar anotar.</p>' +
      '<ul class="minhas-lista"></ul>' +
      '<p class="minhas-aviso">Não use isto em aparelho compartilhado ou de outra pessoa: quem abrir o site aqui verá estes dados.</p>';
    document.body.appendChild(dlg);
    listaEl = dlg.querySelector('.minhas-lista');
    dlg.querySelector('.minhas-x').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

    /* Aviso curto que aponta para o sino, mostrado uma vez por manifestação nova */
    toast = document.createElement('div');
    toast.className = 'toast-sino'; toast.setAttribute('role', 'status'); toast.hidden = true;
    toast.innerHTML = '<span>Guardamos o protocolo e o código da sua manifestação aqui.</span><button type="button">Ver</button>';
    document.body.appendChild(toast);
    toast.querySelector('button').addEventListener('click', () => { toast.hidden = true; abrir(); });

    sino.addEventListener('click', abrir);
  }

  function abrir() {
    // abrir a janela = a pessoa já viu a novidade
    gravar(ler().map((x) => ({ ...x, novo: false, avisado: true })));
    desenhar();
    desenharLista();
    if (!dlg.open) dlg.showModal();
  }

  /* ---------- Desenho ---------- */
  function desenhar() {
    if (!sino) return;
    const lista = ler();
    const temNovo = lista.some((x) => x.novo);
    sino.hidden = lista.length === 0;
    badge.hidden = !temNovo;
    sino.classList.toggle('pulsa', temNovo);
    sino.setAttribute('aria-label', 'Suas manifestações (' + lista.length + ')' + (temNovo ? ', há novidade' : ''));
    if (dlg.open) desenharLista();
  }

  function campoCopiavel(rotulo, valor) {
    const linha = document.createElement('div');
    linha.className = 'minhas-campo';
    const r = document.createElement('strong'); r.textContent = rotulo + ':';
    const v = document.createElement('span'); v.textContent = valor;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'minhas-copiar'; b.textContent = 'Copiar';
    b.setAttribute('aria-label', 'Copiar ' + rotulo.toLowerCase());
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(valor); b.textContent = 'Copiado'; }
      catch { b.textContent = 'Selecione e copie'; }
      setTimeout(() => { b.textContent = 'Copiar'; }, 1500);
    });
    linha.append(r, v, b);
    return linha;
  }

  function desenharLista() {
    listaEl.innerHTML = '';
    const lista = ler();
    if (!lista.length) {
      const vazio = document.createElement('li');
      vazio.className = 'minhas-vazio'; vazio.textContent = 'Nenhuma manifestação guardada neste aparelho.';
      listaEl.appendChild(vazio);
      return;
    }
    lista.forEach((m) => {
      const li = document.createElement('li');
      li.className = 'minhas-item';
      const titulo = document.createElement('p');
      titulo.className = 'minhas-titulo-item'; titulo.textContent = m.titulo || 'Manifestação';
      const data = document.createElement('p');
      data.className = 'minhas-data';
      data.textContent = 'Enviada em ' + new Date(m.criadaEm).toLocaleDateString('pt-BR');

      const botoes = document.createElement('div');
      botoes.className = 'minhas-botoes';
      const acompanhar = document.createElement('button');
      acompanhar.type = 'button'; acompanhar.className = 'minhas-acompanhar'; acompanhar.textContent = 'Acompanhar';
      acompanhar.addEventListener('click', () => {
        try { sessionStorage.setItem('fc_prefill', JSON.stringify({ protocolo: m.protocolo, codigo: m.codigo })); } catch { /* segue sem preencher */ }
        window.location.href = 'acompanhar.html';
      });
      const remover = document.createElement('button');
      remover.type = 'button'; remover.className = 'minhas-remover'; remover.textContent = 'Remover deste aparelho';
      remover.addEventListener('click', () => {
        if (confirm('Remover só deste aparelho? A manifestação continua registrada, mas você perde o acesso se não tiver anotado o protocolo e o código.')) {
          window.Minhas.remover(m.protocolo);
        }
      });
      botoes.append(acompanhar, remover);

      li.append(titulo, campoCopiavel('Protocolo', m.protocolo), campoCopiavel('Código', m.codigo), data, botoes);
      listaEl.appendChild(li);
    });
  }

  /* ---------- Início: mostra o sino e, se houver manifestação nova, o aviso ---------- */
  function iniciar() {
    desenhar();
    if (!toast) return;
    const lista = ler();
    if (lista.some((x) => x.novo && !x.avisado) && !document.getElementById('modal')) { // não aparece por cima do modal do formulário
      toast.hidden = false;
      gravar(lista.map((x) => ({ ...x, avisado: true })));
      setTimeout(() => { toast.hidden = true; }, 9000);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
