function comparison(panel, before, after) {
  const sky = panel.querySelector('.sky');
  const range = sky.querySelector('input');
  const choices = panel.querySelectorAll('[data-pos]');
  const expand = panel.querySelector('#expand, .resize');

  function reveal(percent) {
    range.value = percent;
    const amount = range.valueAsNumber;
    range.setAttribute('aria-valuetext', amount + '% ' + before + ', ' + (100 - amount) + '% ' + after);
    sky.style.setProperty('--pos', amount + '%');
    sky.querySelector('.divider').hidden = amount === 0 || amount === 100;
    choices.forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.pos) === amount));
  }
  choices.forEach(button => button.onclick = () => reveal(button.dataset.pos));
  range.oninput = () => reveal(range.value);
  function drag(event) {
    const box = sky.getBoundingClientRect();
    reveal(100 * (event.clientX - box.left) / box.width);
  }
  sky.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    range.focus({preventScroll:true});
    sky.setPointerCapture(event.pointerId);
    drag(event);
  };
  sky.onpointermove = event => {
    if (sky.hasPointerCapture(event.pointerId) && event.isPrimary) drag(event);
  };
  function resize() {
    const large = panel.classList.toggle('expanded');
    expand.textContent = large ? 'Fit' : 'Enlarge';
    expand.setAttribute('aria-pressed', large);
    panel.scrollIntoView({block:'center'});
  }
  expand.onclick = resize;
  sky.ondblclick = resize;
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel.classList.contains('expanded')) resize();
  });
  reveal(range.value);
  return reveal;
}

if(document.querySelector('#compare')) comparison(document.querySelector('#compare'), 'two nights', 'three nights');

(() => {
  const panel = document.querySelector('#closeups');
  if (!panel) return;
  const reveal = comparison(panel, 'four nights', 'five nights');
  // Centers projected onto the three-night finder image using its Dec14 WCS.
  const views = {
    P08: ['South', 4252, 9751, 35, 110],
    P01: ['West', 6715, 4825, 45, 80],
    P11: ['North', 4252, 2364, 45, 105],
    P09: ['Southeast', 1787, 9750, 55, 80],
    full: ['Full mosaic', 0, 0, '12h', '15h 15m']
  };
  const buttons = panel.querySelectorAll('[data-field]');
  const label = panel.querySelector('.loading');
  const marker = panel.querySelector('.finder rect');
  const times = panel.querySelectorAll('.choices small');
  const images = panel.querySelectorAll('.sky img');
  let request = 0;

  async function select(button) {
    const id = ++request;
    const key = button.dataset.field;
    const [name, x, y, earlier, later] = views[key];
    const full = key === 'full';
    const pair = [16, 15].map(day => {
      const image = new Image();
      image.src = 'rosette/night-five/' + key + '-' + day + '.jpg';
      return image;
    });
    label.textContent = 'Loading ' + (full ? 'the mosaic' : key) + '…';
    label.hidden = false;
    try {
      await Promise.all(pair.map(image => image.decode()));
    } catch {
      if (id === request) label.textContent = 'Couldn’t load both photos. Select the field to retry.';
      return;
    }
    // Keep the old pair together until both new images are ready.
    if (id !== request) return;
    label.hidden = true;
    const title = full ? name : key + ' · ' + name;
    images.forEach((image, i) => {
      image.src = pair[i].src;
      image.alt = title + (i ? ' after four nights' : ' after five nights');
    });
    panel.classList.toggle('whole', full);
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
    marker.setAttribute('x', x - 640);
    marker.setAttribute('y', y - 450);
    panel.querySelector('#field-name').textContent = title;
    panel.querySelector('#field-time').textContent = earlier + ' → ' + later + (full ? '' : ' minutes');
    panel.querySelector('#field-note').textContent = full
      ? 'The fifth night brought the total to 183 five-minute exposures across the Rosette.'
      : 'I added ' + (later - earlier) / 5 + ' five-minute exposures here' +
        (key === 'P08' ? ', more than tripling the time spent on this patch of sky.' : '.');
    times[0].textContent = earlier + (full ? '' : ' min');
    times[1].textContent = later + (full ? '' : ' min');
    reveal(50);
  }
  buttons.forEach(button => button.onclick = () => select(button));
})();
