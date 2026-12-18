(() => {
  const get = id => document.getElementById(id);
  const slider = get('progress');
  const play = get('play');
  const fields = rosetteFields;
  const total = fields.length;
  let timer = null;
  let step = 1;
  let fadeTimer;
  let autoHidden = false;
  const outlines = get('outlines');

  function setOverlay(visible) {
    outlines.checked = visible;
    get('build').classList.toggle('clean', !visible);
    const labels = get('field-buttons');
    if (!visible && labels.contains(document.activeElement)) {
      outlines.focus({preventScroll:true});
    }
    labels.inert = !visible;
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = step === total ? '↻ Replay' : '▶ Play';
  }

  const controls = fields.map(({label, fields: outlines}, index) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.setAttribute('aria-label', 'Reveal through ' + label);
    const center = axis => outlines[0].reduce((sum, p) => sum + p[axis], 0) / outlines[0].length;
    button.style.left = 100 * center(0) / get('field-map').viewBox.baseVal.width + '%';
    button.style.top = 100 * center(1) / get('field-map').viewBox.baseVal.height + '%';
    button.onclick = () => show(index + 1);
    get('field-buttons').append(button);
    const polygons = outlines.map(points => {
      const edge = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      edge.setAttribute('points', points.join(' '));
      get('edges').append(edge);
      return edge;
    });
    return { button, polygons };
  });

  function show(value, playing = false) {
    clearTimeout(fadeTimer);
    step = Math.max(1, Math.min(total, value));
    if (step < total && autoHidden) {
      autoHidden = false;
      setOverlay(true);
    }
    if (step === total && outlines.checked) {
      fadeTimer = setTimeout(() => {
        autoHidden = true;
        setOverlay(false);
      }, 1200);
    }
    const photo = get('field-map').querySelector('image');
    if (step === total) photo.removeAttribute('clip-path');
    else photo.setAttribute('clip-path', 'url(#exposed)');
    if (!playing || step === total) stop();
    const current = fields[step - 1];
    slider.value = step;
    slider.setAttribute('aria-valuetext', step + ' of ' + total + ', ' + current.label);
    get('step-name').textContent = current.label + ' · ' + step + ' of ' + total;
    get('step-time').textContent = current.frames + ' frames · ' + current.frames * 5 + ' min';
    get('back').disabled = step === 1;
    get('next').disabled = get('all').disabled = step === total;
    const clip = get('exposed');
    clip.replaceChildren();
    controls.forEach(({button, polygons}, index) => {
      const state = index === step - 1 ? 'current' : index < step ? 'lit' : 'pending';
      button.className = state;
      button.setAttribute('aria-pressed', String(state === 'current'));
      for (const edge of polygons) {
        if (index < step) {
          const shape = edge.cloneNode();
          shape.removeAttribute('class');
          clip.append(shape);
        }
        edge.setAttribute('class', state);
      }
    });
    // Draw the selected outline above the other fields.
    get('edges').append(...controls[step - 1].polygons);
  }

  slider.oninput = () => show(slider.valueAsNumber);
  get('back').onclick = () => show(step - 1);
  get('next').onclick = () => show(step + 1);
  get('all').onclick = () => show(total);
  outlines.onchange = () => {
    clearTimeout(fadeTimer);
    autoHidden = false;
    setOverlay(outlines.checked);
  };
  play.onclick = () => {
    if (timer !== null) return stop();
    if (step === total) show(1);
    play.textContent = 'Ⅱ Pause';
    timer = setInterval(() => show(step + 1, true), 1500);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  show(1);
})();
