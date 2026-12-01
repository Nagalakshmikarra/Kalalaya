const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let type = 'All', q = '', timer;

async function loadTypes() {
  const types = await (await fetch('/api/types')).json();
  $('#chips').innerHTML = ['All', ...types].map(t =>
    `<button class="chip ${t === type ? 'on' : ''}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
}

async function load() {
  const params = new URLSearchParams({ q, type: type === 'All' ? '' : type });
  const list = await (await fetch('/api/drawings?' + params)).json();
  $('#empty').hidden = list.length > 0;
  $('#grid').innerHTML = list.map(d => `
    <div class="card">
      <img src="${esc(d.url)}" alt="${esc(d.title)}" loading="lazy" data-src="${esc(d.url)}">
      <div class="meta">
        <div><b>${esc(d.title)}</b><small>${esc(d.type)}</small></div>
        <button class="like ${d.liked ? 'liked' : ''}" data-id="${d.id}" aria-label="Like">
          <svg viewBox="0 0 24 24"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>
          <span>${d.likes}</span>
        </button>
      </div>
    </div>`).join('');
}

document.addEventListener('click', async e => {
  const like = e.target.closest('.like'), chip = e.target.closest('.chip'), img = e.target.closest('.card img');
  if (like) {
    const r = await (await fetch(`/api/drawings/${like.dataset.id}/like`, { method: 'POST' })).json();
    like.classList.toggle('liked', r.liked);
    like.querySelector('span').textContent = r.likes;
  } else if (chip) {
    type = chip.dataset.t; await loadTypes(); load();
  } else if (img) {
    $('#view img').src = img.dataset.src; $('#view').style.display = 'flex';
  }
});
$('#view').onclick = () => { $('#view').style.display = 'none'; };
$('#q').addEventListener('input', e => {
  clearTimeout(timer);
  timer = setTimeout(() => { q = e.target.value; load(); }, 250);
});

loadTypes(); load();