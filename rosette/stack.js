(() => {
  const get = id => document.getElementById(id);
  const canvas = get('dust');
  const ctx = canvas.getContext('2d');
  const frames = new Image();
  const range = get('depth');
  const count = Number(range.max);
  const play = get('stack-play');
  const status = get('stack-status');
  let timer = null;

  function pause() {
    clearInterval(timer);
    timer = null;
    play.textContent = range.valueAsNumber === count ? '↻ Replay' : '▶ Play';
  }

  function draw(n, running = false) {
    range.value = n;
    if (!running || n === count) pause();
    const {width, height} = canvas;
    ctx.drawImage(frames, 0, (n - 1) * height, width, height, 0, 0, width, height);
    get('subs').textContent = n + ' of ' + count + ' subs';
    get('minutes').textContent = n * 5 + ' minutes';
    range.setAttribute('aria-valuetext', n + ' of ' + count + ' exposures, ' + n * 5 + ' minutes');
  }

  play.onclick = () => {
    if (timer !== null) return pause();
    if (range.valueAsNumber === count) draw(1);
    play.textContent = 'Ⅱ Pause';
    timer = setInterval(() => draw(range.valueAsNumber + 1, true), 900);
  };
  get('single').onclick = () => draw(1);
  get('deep').onclick = () => draw(count);
  range.oninput = () => draw(range.valueAsNumber);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  frames.onerror = () => { status.textContent = 'The exposures could not load. Refresh to try again.'; };
  frames.onload = () => {
    if (frames.naturalHeight !== canvas.height * count || frames.naturalWidth !== canvas.width) {
      frames.onerror();
      return;
    }
    draw(1);
    status.hidden = true;
    for (const control of [play, range, get('single'), get('deep')]) control.disabled = false;
  };
  function load() {
    frames.src = canvas.dataset.series || 'rosette/stack.png';
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    }, {rootMargin: '500px'});
    observer.observe(canvas);
  } else load();
})();
