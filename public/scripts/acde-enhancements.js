document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('form.search-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = form.querySelector('input[name="search"]');
      const query = input?.value.trim() || '';
      const action = form.getAttribute('action') || '/';
      if (!query) {
        window.location.assign(action);
        return;
      }
      const sep = action.includes('?') ? '&' : '?';
      window.location.assign(`${action}${sep}search=${encodeURIComponent(query)}`);
    });
  });

  const editorSelector = '.cm-content';
  const labelEditor = (root = document) => {
    root.querySelectorAll?.(editorSelector).forEach((editor) => {
      editor.setAttribute('role', 'textbox');
      editor.setAttribute('aria-multiline', 'true');
      editor.setAttribute('aria-label', 'Markdown editor');
      editor.setAttribute('spellcheck', 'true');
      document.querySelectorAll('[data-format]').forEach((button) => { button.disabled = false; });
    });
  };
  labelEditor();
  new MutationObserver((records) => records.forEach((record) =>
    record.addedNodes.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.matches?.(editorSelector)) labelEditor(node.parentNode);
        labelEditor(node);
      }
    }),
  )).observe(document.documentElement, { childList: true, subtree: true });

  const field = document.getElementById('newCategory');
  const button = document.getElementById('create-category');
  if (!field || !button) return;
  const status = document.getElementById('category-status') || (() => {
    const element = document.createElement('p');
    element.id = 'category-status';
    element.setAttribute('role', 'status');
    element.setAttribute('aria-live', 'polite');
    button.insertAdjacentElement('afterend', element);
    return element;
  })();
  let creating = false;
  const create = async () => {
    const category = field.value.trim().replace(/\s+/g, '-');
    if (!category || creating) return;
    creating = true;
    button.disabled = true;
    status.textContent = '';
    try {
      const response = await fetch('/rn-add-category', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ category }),
      });
      const result = await response.json();
      if (!response.ok || result.status !== 0) throw new Error(result.message || 'Category was not created');
      status.textContent = 'Category created';
      window.location.reload();
    } catch (error) {
      creating = false;
      button.disabled = false;
      status.setAttribute('role', 'alert');
      status.textContent = error.message;
    }
  };
  button.addEventListener('click', create);
  field.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      create();
    }
  }, true);
});
