document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-format]');
  if (!button) return;
  const formats = { heading: '\n## Heading\n', bold: '**bold**', italic: '*italic*', code: '\n```\ncode\n```\n', link: '[text](url)', checklist: '\n- [ ] Task\n', table: '\n| Column | Column |\n| --- | --- |\n| Value | Value |\n' };
  const text = formats[button.dataset.format];
  if (!text) return;
  const view = window.ranetoCodeMirrorView || window.jQuery?.('#entry-markdown')?.data('cmView');
  if (view) {
    const range = view.state.selection.main;
    view.dispatch({ changes: { from: range.from, to: range.to, insert: text }, selection: { anchor: range.from + text.length }, userEvent: 'input' });
    view.focus();
    return;
  }
  const textarea = document.querySelector('#entry-markdown');
  if (!textarea) return;
  const start = textarea.selectionStart ?? textarea.value.length;
  const end = textarea.selectionEnd ?? start;
  textarea.setRangeText(text, start, end, 'end');
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
});
document.addEventListener('click', (event) => { const button = event.target.closest('.add-page[data-category-slug]'); if (button) document.querySelector('#addModal')?.setAttribute('data-category-slug', button.getAttribute('data-category-slug')); }, true);
document.addEventListener('DOMContentLoaded', () => {
  const api = async (url, body) => fetch(url, { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined }).then(async (r) => { const d = await r.json(); if (!r.ok) throw new Error(d.error?.message || 'Request failed'); return d; });
  document.querySelectorAll('[data-feature-export]').forEach((link) => link.addEventListener('click', async (event) => {
    event.preventDefault();
    const status = document.querySelector('#feature-status');
    try {
      const response = await fetch(link.href);
      if (!response.ok) throw new Error('Export failed');
      const blob = await response.blob();
      const rawDisposition = response.headers.get('Content-Disposition')?.match(/filename="?([^";]+)"?/)?.[1] || 'raneto-export';
      const dotIndex = rawDisposition.lastIndexOf('.');
      const dispBase = dotIndex > 0 ? rawDisposition.slice(0, dotIndex) : rawDisposition;
      const ext = dotIndex > 0 ? rawDisposition.slice(dotIndex) : '';
      const urlObj = new URL(link.href, window.location.origin);
      const slugParam = urlObj.searchParams.get('slug');
      const rawBase = slugParam ? slugParam.split('/').filter(Boolean).pop() || dispBase : dispBase;
      const safeBase = rawBase.replace(/[^\p{L}\p{N}_-]/gu, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'raneto-export';
      const uniqueName = `${safeBase}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
      let fsApi = null;
      try {
        const fsModule = ['acde', 'fs'].join(':');
        const mod = await import(fsModule);
        fsApi = mod?.fs || mod?.default || null;
      } catch {
        fsApi = null;
      }
      if (fsApi?.writeFile) {
        const bytes = new Uint8Array(await blob.arrayBuffer());
        await fsApi.writeFile('downloads', uniqueName, bytes, { create: 'new' });
        if (status) status.textContent = `Export ready — Saved to Downloads: ${uniqueName}`;
        return;
      }
      const objectUrl = URL.createObjectURL(blob);
      const temp = document.createElement('a');
      temp.href = objectUrl;
      temp.download = rawDisposition;
      temp.click();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      if (status) status.textContent = 'Export ready';
    } catch (e) {
      if (status) status.textContent = e.message;
    }
  }));
  const file = document.querySelector('#import-file');
  document.querySelector('#import-submit')?.addEventListener('click', async () => { const status = document.querySelector('#import-status'); try { const f = file.files[0], content = f ? await f.text() : document.querySelector('#import-content').value, filename = f?.name || document.querySelector('#import-name').value; if (!filename || !content) throw new Error('Choose a file or enter a filename and Markdown'); await api('/api/import', { filename, category: document.querySelector('#import-category').value, content }); status.textContent = 'Imported'; location.reload(); } catch (e) { status.textContent = e.message; } });
  document.querySelector('#quick-open')?.addEventListener('click', async () => { const d = document.querySelector('#quick-open-dialog'); d.showModal(); const data = await api('/api/quick-index'); const input = document.querySelector('#quick-open-query'), list = document.querySelector('#quick-open-results'); const draw = () => { list.replaceChildren(...data.articles.filter((x) => `${x.title} ${x.slug}`.toLowerCase().includes(input.value.toLowerCase())).map((x) => { const li = document.createElement('li'), a = document.createElement('a'); a.href = `/${x.slug}`; a.textContent = x.title; li.append(a); return li; })); }; input.oninput = draw; draw(); input.focus(); });
  document.querySelector('#quick-open-close')?.addEventListener('click', () => document.querySelector('#quick-open-dialog').close());
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); document.querySelector('#quick-open')?.click(); } });
  document.querySelectorAll('.trash-restore').forEach((b) => b.addEventListener('click', async () => { try { await api('/api/trash/restore', { slug: b.dataset.slug }); b.closest('article')?.remove(); const status = document.querySelector('#feature-status'); if (status) status.textContent = 'Article restored'; } catch (e) { const status = document.querySelector('#feature-status'); if (status) status.textContent = e.message; } }));
  document.querySelectorAll('.history-restore').forEach((b) => b.addEventListener('click', async () => { try { await api('/api/history/restore', { slug: b.dataset.slug, id: b.dataset.id }); b.disabled = true; b.textContent = 'Revision restored'; const status = document.querySelector('#feature-status'); if (status) status.textContent = 'Revision restored'; } catch (e) { const status = document.querySelector('#feature-status'); if (status) status.textContent = e.message; } }));
});
