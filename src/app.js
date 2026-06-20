'use strict';

/* ── Date display ──────────────────────────────────────────── */
(function updateDate() {
  const el = document.getElementById('currentDate');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleString('es-MX', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
})();

/* ── Sidebar navigation ────────────────────────────────────── */
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');
  });
});

/* ── Vehicle suggestions ───────────────────────────────────── */
const SUGGESTIONS = [
  'Toyota Corolla 2024', 'Toyota RAV4 2023', 'Toyota Hilux 2024',
  'Chevrolet Spark 2023', 'Chevrolet Tracker 2024',
  'Ford Explorer 2023', 'Ford Mustang 2024', 'Ford F-150 2023',
  'Nissan Versa 2024', 'Nissan X-Trail 2023', 'Nissan Frontier 2024',
  'Volkswagen Jetta 2024', 'Volkswagen Tiguan 2023',
  'Honda Civic 2024', 'Honda CR-V 2023',
  'Kia Sportage 2024', 'Kia Rio 2023',
  'Hyundai Tucson 2024', 'Hyundai Accent 2023',
  'BMW Serie 3 2024', 'Mercedes-Benz Clase C 2023',
];

const input = document.getElementById('vehicleInput');
const suggestionsEl = document.getElementById('searchSuggestions');

input.addEventListener('input', () => {
  const q = input.value.trim().toLowerCase();
  if (!q) { hideSuggestions(); return; }

  const matches = SUGGESTIONS.filter(s => s.toLowerCase().includes(q)).slice(0, 6);
  if (!matches.length) { hideSuggestions(); return; }

  suggestionsEl.innerHTML = matches
    .map(m => `<div class="suggestion-item">${highlight(m, q)}</div>`)
    .join('');
  suggestionsEl.style.display = 'block';

  suggestionsEl.querySelectorAll('.suggestion-item').forEach(item => {
    item.addEventListener('click', () => {
      input.value = item.textContent;
      hideSuggestions();
      input.focus();
    });
  });
});

document.addEventListener('click', e => {
  if (!e.target.closest('.search-box')) hideSuggestions();
});

function hideSuggestions() { suggestionsEl.style.display = 'none'; }

function highlight(text, q) {
  const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return text.replace(re, '<strong style="color:#3d8ef0">$1</strong>');
}

/* ── Cotizar modal ─────────────────────────────────────────── */
const overlay   = document.getElementById('modalOverlay');
const modalBody = document.getElementById('modalBody');
const btnClose  = document.getElementById('modalClose');

document.getElementById('btnCotizar').addEventListener('click', () => {
  const vehicle = input.value.trim();
  if (!vehicle) {
    shakeInput();
    return;
  }
  openModal();
  simulateIA(vehicle);
});

btnClose.addEventListener('click', closeModal);
overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

function openModal() {
  overlay.classList.add('open');
  resetModal();
}

function closeModal() { overlay.classList.remove('open'); }

function resetModal() {
  modalBody.innerHTML = `
    <div class="loading-spinner"></div>
    <p class="loading-text">Procesando con IA...</p>
  `;
}

function simulateIA(vehicle) {
  const insurers = [
    { name: 'GNP Seguros',        price: randomPrice(4200, 6800) },
    { name: 'Qualitas',            price: randomPrice(3900, 6200) },
    { name: 'AXA',                 price: randomPrice(4800, 7500) },
    { name: 'HDI Seguros',         price: randomPrice(3700, 5900) },
    { name: 'Mapfre',              price: randomPrice(4000, 6500) },
    { name: 'Primero Seguros',     price: randomPrice(3500, 5500) },
  ];

  insurers.sort((a, b) => a.price - b.price);

  setTimeout(() => {
    modalBody.innerHTML = `
      <p style="color:var(--text-muted);font-size:12px;margin-bottom:12px;">
        Resultados para: <strong style="color:var(--text-primary)">${escHtml(vehicle)}</strong>
      </p>
      <ul class="result-list">
        ${insurers.map(i => `
          <li>
            <span>${escHtml(i.name)}</span>
            <span class="result-price">$${i.price.toLocaleString('es-MX')}/año</span>
          </li>`).join('')}
      </ul>
      <button class="btn-cta" style="margin-top:20px;width:100%;justify-content:center;"
        onclick="document.getElementById('modalOverlay').classList.remove('open')">
        Seleccionar plan
      </button>
    `;
  }, 1800);
}

function randomPrice(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function escHtml(str) {
  return str.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

/* ── Historial & Busca buttons ─────────────────────────────── */
document.getElementById('btnHistorial').addEventListener('click', () => {
  document.querySelector('[data-section="historial"]')?.click();
});

document.getElementById('btnBusca').addEventListener('click', () => {
  input.focus();
});

/* ── Feature cards ─────────────────────────────────────────── */
document.querySelectorAll('.feature-card').forEach(card => {
  card.addEventListener('click', () => {
    const type = card.dataset.type;
    const sectionMap = {
      auto:      'main-quote',
      manual:    'main-quote',
      cartera:   'cartera',
      dashboard: 'dashboard',
      comunidad: 'leads',
      soporte:   'leads',
    };
    const target = sectionMap[type];
    if (target) document.querySelector(`[data-section="${target}"]`)?.click();
  });
});

/* ── Input shake animation ─────────────────────────────────── */
function shakeInput() {
  const box = document.querySelector('.search-box');
  box.style.animation = 'none';
  box.offsetHeight; // reflow
  box.style.animation = 'shake 0.4s ease';
}

const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%,100%{ transform: translateX(0) }
    20%    { transform: translateX(-8px) }
    40%    { transform: translateX(8px) }
    60%    { transform: translateX(-5px) }
    80%    { transform: translateX(5px) }
  }
`;
document.head.appendChild(shakeStyle);
