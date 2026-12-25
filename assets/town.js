(() => {
  const host = document.querySelector('.street__block');
  const dialog = document.querySelector('#town-viewer');
  if (!host || !dialog || typeof dialog.showModal !== 'function') return;

  const open = host.querySelector('.openDetail');
  const artwork = host.querySelector('.street__art');
  const links = host.querySelector('.street__nav');
  const slot = dialog.querySelector('.detail-slot');
  const heading = dialog.querySelector('#fig-name');
  const zoom = dialog.querySelector('.portrait-mode');
  const scenes = [
    ['Greener', 'A bandstand under an old tree.', 'A gardener rakes up leaves as a small dog pounces on the pile.'],
    ['Margin Bell', 'A typewriter house with 45 blue keys.', 'A writer carrying a manuscript climbs the steps.'],
    ['Everyman', 'A cinema with a blue sign.', 'A man holds the door and turns towards his companion, who is holding two tickets.']
  ];
  let active = 1;
  let start = null;

  // Frame each subject in the same coordinate system as the 2172 × 724 print.
  function crop() {
    const writerWidth = Math.min(310, Math.max(222, slot.clientWidth / 1.78));
    const [x, y, w, h] = [
      [220, 556, 285, 166],
      [948 - writerWidth / 2, 480, writerWidth, 218],
      [1692, 455, 258, 165]
    ][active];
    const factor = 724 / w;
    slot.style.setProperty('--zoom', factor);
    slot.style.setProperty('--one-x', -x / 21.72 + '%');
    slot.style.setProperty('--one-y', (362 / factor - y - h / 2) / 7.24 + '%');
    slot.style.setProperty('--frame', [
      y / 7.24, (2172 - w - x) / 21.72, (724 - y - h) / 7.24, x / 21.72
    ].map(n => n + '%').join(' '));
  }
  function show(index) {
    active = (index + scenes.length) % scenes.length;
    const [name, building, person] = scenes[active];
    const closeup = slot.classList.contains('portrait');
    heading.textContent = '0' + (active + 1) + ' / ' + name;
    slot.setAttribute('aria-label', closeup ? person : building + ' ' + person);
    slot.style.setProperty('--scene', active);
    zoom.querySelector('span').textContent = closeup ? 'Full scene' : 'See characters';
    if (closeup) crop();
  }
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      if (dialog.open && slot.classList.contains('portrait')) crop();
    }).observe(slot);
  }
  open.hidden = false;
  open.addEventListener('click', () => {
    if (dialog.open) return;
    host.classList.add('reserved');
    slot.append(artwork);
    slot.classList.remove('portrait');
    show(active);
    dialog.showModal();
    document.documentElement.classList.add('detail-open');
  });
  zoom.addEventListener('click', () => {
    slot.classList.toggle('portrait');
    show(active);
  });
  dialog.querySelector('.shut').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    start = null;
    host.insertBefore(artwork, links);
    host.classList.remove('reserved');
    document.documentElement.classList.remove('detail-open');
    open.focus({preventScroll: true});
  });
  dialog.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => show(active + Number(button.dataset.step)));
  });
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      show(active + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  slot.addEventListener('touchstart', event => {
    const finger = event.touches[0];
    start = event.touches.length === 1 ?
      {x: finger.clientX, y: finger.clientY, id: finger.identifier} : null;
  }, {passive:true});
  slot.addEventListener('touchcancel', () => { start = null; }, {passive:true});
  slot.addEventListener('touchend', event => {
    const finger = event.changedTouches[0];
    const origin = start;
    start = null;
    if (!origin || event.touches.length || event.changedTouches.length !== 1 ||
        finger.identifier !== origin.id) return;
    const dx = finger.clientX - origin.x;
    const dy = finger.clientY - origin.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.25)
      show(active + (dx < 0 ? 1 : -1));
  }, {passive:true});
})();
