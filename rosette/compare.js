const panel = document.querySelector('#compare');
const sky = panel.querySelector('.sky');
const range = sky.querySelector('input');
const choices = panel.querySelectorAll('[data-pos]');
const expand = panel.querySelector('#expand');

function reveal(percent) {
  range.value = percent;
  const amount = range.valueAsNumber;
  range.setAttribute('aria-valuetext', amount + '% two nights, ' + (100 - amount) + '% three nights');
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
  panel.scrollIntoView();
}
expand.onclick = resize;
sky.ondblclick = resize;
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && panel.classList.contains('expanded')) resize();
});
reveal(range.value);
