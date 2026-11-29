// Contact: copy-to-clipboard for the address, and a message form that opens
// the visitor's own mail app with everything filled in (no server needed).

export function initContact() {
  const copy = document.querySelector('[data-copy]');
  copy?.addEventListener('click', async () => {
    const text = copy.dataset.copy;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Fallback for browsers without the async clipboard API.
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      ta.remove();
    }
    copy.textContent = ok ? 'Copied' : 'Copy failed';
    copy.classList.toggle('is-done', ok);
    clearTimeout(copy._t);
    copy._t = setTimeout(() => {
      copy.textContent = 'Copy';
      copy.classList.remove('is-done');
    }, 2000);
  });

  const form = document.querySelector('[data-compose]');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const topic = String(data.get('topic') || '').trim();
    const message = String(data.get('message') || '').trim();
    const subject = [topic, name && `from ${name}`].filter(Boolean).join(' ');
    const body = [message, name && `\n\n${name}`].filter(Boolean).join('');
    const params = new URLSearchParams();
    if (subject) params.set('subject', subject);
    if (body) params.set('body', body);
    // URLSearchParams encodes spaces as "+", which mail apps show literally.
    const query = params.toString().replace(/\+/g, '%20');
    window.location.href = `mailto:${form.dataset.to}${query ? `?${query}` : ''}`;
  });
}
