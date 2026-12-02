document.addEventListener('DOMContentLoaded', () => {
  const field = document.getElementById('newCategory');
  const button = document.getElementById('create-category');
  if (!field || !button) return;
  const create = async () => {
    const category = field.value.trim().replace(/\s+/g, '-');
    if (!category) return;
    button.disabled = true;
    try {
      const response = await fetch('/rn-add-category', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ category }),
      });
      const result = await response.json();
      if (!response.ok || result.status !== 0) throw new Error(result.message || 'Category was not created');
      window.location.reload();
    } catch (error) {
      button.disabled = false;
      const status = document.getElementById('category-status') || document.createElement('p');
      status.id = 'category-status';
      status.setAttribute('role', 'alert');
      status.textContent = error.message;
      button.insertAdjacentElement('afterend', status);
    }
  };
  button.addEventListener('click', create);
  field.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') { event.preventDefault(); event.stopPropagation(); create(); }
  }, true);
});
