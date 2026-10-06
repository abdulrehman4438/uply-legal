'use strict';
// Optional analytics adapter: no tracking request is sent without a configured listener.
function report(name, properties) {
  window.dispatchEvent(new CustomEvent('uply:analytics', {detail: {name, ...properties}}));
}
const captions = {
  schedule: ['01 · Alarm setup screen', 'Uply alarm creation screen with time and mission settings'],
  wash: ['02 · Wash to Wake instruction screen', 'Uply Wash to Wake instructions: wash your face and present it to the camera'],
  home: ['03 · Home screen — review your routine', 'Uply home screen with bedtime countdown and alarm controls']
};
document.querySelectorAll('[data-screen]').forEach(button => {
  button.addEventListener('click', () => {
    const key = button.dataset.screen;
    document.querySelectorAll('[data-screen]').forEach(item => {
      const selected = item === button;
      item.classList.toggle('selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    const image = document.querySelector('.routine-preview img');
    image.src = `assets/screens/${key}.jpg`;
    image.alt = captions[key][1];
    image.classList.remove('screen-in');
    requestAnimationFrame(() => image.classList.add('screen-in'));
    document.getElementById('screen-caption').textContent = captions[key][0];
    report('routine_screen', {screen:key});
  });
});
document.querySelectorAll('[data-download]').forEach(link => {
  link.addEventListener('click', () => report('app_store_click', {placement:link.dataset.download, page:location.pathname}));
});
document.querySelectorAll('details').forEach(detail => {
  detail.addEventListener('toggle', () => {
    if(detail.open) report('faq_open', {question:detail.querySelector('summary').textContent});
  });
});
