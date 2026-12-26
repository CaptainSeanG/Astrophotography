const byId = id => document.getElementById(id);
const detail = byId('detail');
const viewer = byId('viewer');
const stage = byId('stage');
const full = byId('full');
// Keep the processed mosaic editions separate from the automated single-field export.
const editions = {
  "ngc2244": {
    "finished": "2026-12-26T00:26:18-07:00",
    "width": 7339,
    "height": 10032,
    "images": {
      "thumb": "rosette/night-eleven/thumb.webp",
      "preview": "rosette/night-eleven/framed.webp",
      "full": "rosette/night-eleven/full.webp"
    },
    "sha256": "19bb7fee6ce94c0ed24ef12db9d9e5df86f0bcf6594024d2c6cf8eac38bf8edc",
    "equipment": "ES127 · ASI533MC Pro",
    "integrationSeconds": 102600,
    "capturedHours": null,
    "filters": [
      {
        "filter": "L-eXtreme Pro",
        "seconds": 102600,
        "frames": 342
      }
    ],
    "imageNote": "Eleven nights · 14 panels · 28 h 30 min across the mosaic"
  },
  "m33": {
    "finished": "2026-12-25T19:51:19-07:00",
    "width": 6448,
    "height": 6386,
    "images": {
      "thumb": "triangulum/night-eight/thumb.webp",
      "preview": "triangulum/night-eight/framed.webp",
      "full": "triangulum/night-eight/full.webp"
    },
    "sha256": "77bf9ff5f007c2124e179cf8ddc7201673600772e376fb2e7b7b4c9c376b83f0",
    "equipment": "ES127 · ASI533MC Pro",
    "integrationSeconds": 26700,
    "capturedHours": null,
    "filters": [
      {
        "filter": "L-eXtreme Pro",
        "seconds": 26700,
        "frames": 89
      }
    ],
    "imageNote": "Four panels · 7 h 25 min in dual-band light. The project also includes 3 h 40 min of separate IR/Cut data."
  },
  "ngc224": {
    "finished": "2026-12-25T21:19:06-07:00",
    "width": 2944,
    "height": 2944,
    "images": {
      "thumb": "andromeda/p01/thumb.webp",
      "preview": "andromeda/p01/preview.webp",
      "full": "andromeda/p01/full.webp"
    },
    "sha256": "802a4393a7ba545a49c115d7c2bf5d2b6e68a7c45b144238d225263bb5f894b1",
    "equipment": "ES127 · ASI533MC Pro",
    "integrationSeconds": 7200,
    "capturedHours": null,
    "filters": [
      {
        "filter": "L-eXtreme Pro",
        "seconds": 7200,
        "frames": 24
      }
    ],
    "imageNote": "Andromeda · P01 only · 24 five-minute exposures over three nights"
  }
};
const photographs = galleryData.map(target => {
  if (editions[target.id]) target = { ...target, ...editions[target.id] };
  const catalog = targetCatalog[target.id] ?? {};
  const aliases = [target.aliases, catalog.aliases].filter(Boolean).join(', ').split(', ');
  return { ...target, ...catalog, ...(targetDetails[target.id] ?? {}), libraryName: catalog.libraryName ?? target.name, aliases: [...new Set(aliases)].join(', ') };
});
const targets = new Map(photographs.map(target => [target.id, target]));
const asset = (target, variant) => target.images?.[variant] ?? `images/${target.id}-${variant}.webp`;
const hours = seconds => `${(seconds / 3600).toFixed(2)} h`;
const normalize = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');
let selected;
const featured = targets.get('m106') ?? photographs[0];
if (featured) {
  document.querySelector('.hero-photo').src = asset(featured, 'preview');
  const credit = document.querySelector('.hero-credit');
  credit.dataset.target = featured.id;
  credit.firstChild.textContent = featured.name + ' ';
}

function element(tag, value, className) {
  const item = document.createElement(tag);
  if (value) item.textContent = value;
  if (className) item.className = className;
  return item;
}

function objectTypes(target) {
  return new Set([target.type, target.subtype, ...(target.tags ?? [])].filter(Boolean));
}

const typeFilters = [
  ['Galaxy', 'Galaxies'], ['Nebula', 'All nebulae'],
  ['Emission nebula', 'Emission nebulae'], ['Planetary nebula', 'Planetary nebulae'],
  ['Reflection nebula', 'Reflection nebulae'], ['Dark nebula', 'Dark nebulae'],
  ['Supernova remnant', 'Supernova remnants'], ['Globular cluster', 'Globular clusters'],
  ['Open cluster', 'Open clusters'], ['Moon', 'Moon'], ['Comet', 'Comets'], ['Photograph', 'Other photographs']
];
for (const [value, label] of typeFilters) {
  const count = photographs.filter(target => objectTypes(target).has(value)).length;
  if (!count) continue;
  const option = element('option', `${label} (${count})`);
  option.value = value;
  byId('type').append(option);
}

function render() {
  const query = normalize(byId('search').value);
  const type = byId('type').value;
  const order = byId('sort').value;
  const compare = {
    library: (a, b) => a.libraryName.localeCompare(b.libraryName, 'en-US'),
    name: (a, b) => a.name.localeCompare(b.name),
    recent: (a, b) => Date.parse(b.finished) - Date.parse(a.finished),
    hours: (a, b) => (b.integrationSeconds ?? -1) - (a.integrationSeconds ?? -1)
  };
  const matches = photographs.filter(target =>
    (!type || objectTypes(target).has(type)) && normalize(`${target.name} ${target.aliases} ${target.id}`).includes(query)
  ).sort(compare[order]);
  byId('empty').hidden = matches.length > 0;
  byId('archive-collection').hidden = !matches.some(target => target.collection === 'archive');
  const cards = matches.map(target => {
    const card = element('button', '', 'card');
    card.type = 'button';
    card.dataset.target = target.id;
    const image = element('img');
    image.src = asset(target, 'thumb');
    image.alt = '';
    image.loading = 'lazy';
    const copy = element('span', '', 'card-body');
    copy.append(element('span', target.aliases, 'alias'), element('strong', target.name),
      element('span', target.subtype, 'meta'));
    card.append(image, copy);
    if (['ngc2244','m33','ngc224'].includes(target.id)) {
      const tri = target.id === 'm33';
      const m31 = target.id === 'ngc224';
      const summary = element('span', m31 ? 'P01 · 24 exposures · 2 h' : tri ? 'Dual-band · 89 exposures · 7 h 25 min' : '342 exposures · 28 h 30 min', 'meta');
      summary.style.display = 'block';
      summary.style.textWrap = 'balance';
      copy.append(summary);
      const tile = element('div', '', 'rosette-tile');
      tile.dataset.entry = target.id;
      const link = element('a', m31 ? 'P01 and coverage →' : 'Interactive mosaic →');
      link.href = m31 ? 'andromeda.html' : tri ? 'triangulum.html#build' : 'rosette.html#build';
      link.setAttribute('aria-label', m31 ? 'Explore Andromeda P01 and its coverage map' : 'Watch the ' + (tri ? 'Triangulum' : 'Rosette') + ' mosaic come together panel by panel');
      tile.append(card, link);
      return tile;
    }
    return card;
  });
  const archived = card => targets.get(card.dataset.entry || card.dataset.target).collection === 'archive';
  byId('photographs').replaceChildren(...cards.filter(card => !archived(card)));
  byId('archive-photographs').replaceChildren(...cards.filter(archived));
}

function openDetail(target) {
  selected = target;
  const preview = byId('preview');
  preview.alt = target.name;
  preview.src = asset(target, 'preview');
  byId('detail-alias').textContent = target.aliases;
  byId('detail-title').textContent = target.name;
  byId('description').textContent = target.description ?? '';
  byId('rosette-link').hidden = target.id !== 'ngc2244';
  byId('andromeda-link').hidden = target.id !== 'ngc224';
  byId('triangulum-link').hidden = target.id !== 'm33';
  byId('description').hidden = !target.description;
  const source = byId('source');
  source.hidden = !target.source;
  if (target.source) source.href = target.source;
  const magnitudeSource = byId('magnitude-source');
  magnitudeSource.hidden = !target.magnitudeSource;
  if (target.magnitudeSource) magnitudeSource.href = target.magnitudeSource;
  byId('image-note').hidden = !target.imageNote;
  byId('image-note').textContent = target.imageNote ?? '';
  const rows = [
    ['Object type', target.subtype ?? target.type],
    ['Constellation', target.constellation],
    ['Apparent magnitude', target.magnitude ?? 'No verified integrated value'],
    ['Approx. distance', target.distanceText ?? (target.distance ? `${target.distance} light-years` : 'Not verified')],
    ['Equipment', target.equipment],
    ['Integrated exposure', target.integrationSeconds === null ? 'Unverified' : hours(target.integrationSeconds)],
    ['Captured exposure¹', typeof target.capturedHours === 'number' && `${target.capturedHours.toFixed(2)} h`],
    ...target.filters.map(group => [group.filter, `${hours(group.seconds)} · ${group.frames} frames`]),
    ['Full resolution', `${target.width} × ${target.height} pixels`]
  ];
  byId('facts').replaceChildren(...rows.filter(([, value]) => value).flatMap(([key, value]) => [element('dt', key), element('dd', value)]));
  byId('capture-note').hidden = typeof target.capturedHours !== 'number';
  detail.showModal();
}

let zoom = 1;
let x = 0;
let y = 0;
let fitting = true;
const points = new Map();
const fitScale = () => Math.min(stage.clientWidth / selected.width, stage.clientHeight / selected.height, 1);
const clamp = (value, limit) => Math.min(limit, Math.max(-limit, value));

function paint() {
  if (!viewer.open) return;
  x = clamp(x, Math.max(0, (selected.width * zoom - stage.clientWidth) / 2));
  y = clamp(y, Math.max(0, (selected.height * zoom - stage.clientHeight) / 2));
  full.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${zoom})`;
  byId('zoom-status').textContent = `${Math.round(zoom * 100)}% · ${selected.width} × ${selected.height} pixels`;
}

function fit() {
  fitting = true;
  zoom = fitScale();
  x = y = 0;
  paint();
}

function setZoom(next, anchorX = 0, anchorY = 0) {
  fitting = false;
  const value = Math.min(4, Math.max(fitScale(), next));
  x = anchorX + (x - anchorX) * value / zoom;
  y = anchorY + (y - anchorY) * value / zoom;
  zoom = value;
  paint();
}

function openViewer() {
  full.alt = selected.name;
  full.width = selected.width;
  full.height = selected.height;
  full.src = asset(selected, 'full');
  byId('viewer-title').textContent = selected.name;
  viewer.showModal();
  fit();
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-target]');
  if (trigger) openDetail(targets.get(trigger.dataset.target));
});
byId('search').addEventListener('input', render);
for (const id of ['type', 'sort']) byId(id).addEventListener('change', render);
byId('close-detail').onclick = () => detail.close();
byId('enlarge').onclick = openViewer;
byId('close-viewer').onclick = () => viewer.close();
byId('fit').onclick = fit;
byId('actual').onclick = () => setZoom(1);
byId('zoom-in').onclick = () => setZoom(zoom * 1.3);
byId('zoom-out').onclick = () => setZoom(zoom / 1.3);
viewer.addEventListener('close', () => points.clear());
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const modal = viewer.open ? viewer : detail.open ? detail : null;
  if (!modal) return;
  event.preventDefault();
  if (!event.repeat) modal.close();
});
detail.addEventListener('click', event => {
  if (event.target !== detail) return;
  const rect = detail.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) detail.close();
});

function offset(clientX, clientY) {
  const rect = stage.getBoundingClientRect();
  return [clientX - rect.left - rect.width / 2, clientY - rect.top - rect.height / 2];
}

stage.addEventListener('wheel', event => {
  event.preventDefault();
  setZoom(zoom * (event.deltaY < 0 ? 1.16 : 1 / 1.16), ...offset(event.clientX, event.clientY));
}, { passive: false });
stage.addEventListener('pointerdown', event => {
  if (points.size === 2 || event.button !== 0) return;
  stage.setPointerCapture(event.pointerId);
  points.set(event.pointerId, [event.clientX, event.clientY]);
});
stage.addEventListener('pointermove', event => {
  const previous = points.get(event.pointerId);
  if (!previous) return;
  const next = [event.clientX, event.clientY];
  points.set(event.pointerId, next);
  if (points.size === 2) {
    const other = [...points.entries()].find(([id]) => id !== event.pointerId)[1];
    const distance = point => Math.hypot(point[0] - other[0], point[1] - other[1]);
    const oldDistance = distance(previous);
    if (oldDistance > 0) setZoom(zoom * distance(next) / oldDistance,
      ...offset((next[0] + other[0]) / 2, (next[1] + other[1]) / 2));
  } else {
    x += next[0] - previous[0];
    y += next[1] - previous[1];
    paint();
  }
});
stage.addEventListener('lostpointercapture', event => points.delete(event.pointerId));
stage.addEventListener('keydown', event => {
  const moves = { ArrowLeft: [50, 0], ArrowRight: [-50, 0], ArrowUp: [0, 50], ArrowDown: [0, -50] };
  if (Object.hasOwn(moves, event.key)) {
    event.preventDefault();
    const [dx, dy] = moves[event.key];
    x += dx;
    y += dy;
    paint();
  } else if (event.key === '+' || event.key === '=' || event.key === '-') {
    event.preventDefault();
    setZoom(zoom * (event.key === '-' ? 1 / 1.3 : 1.3));
  }
});
new ResizeObserver(() => {
  if (!viewer.open) return;
  if (fitting) fit();
  else if (zoom < fitScale()) setZoom(fitScale());
  else paint();
}).observe(stage);

render();
