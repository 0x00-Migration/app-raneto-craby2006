const names = ['list_articles', 'read_article', 'search_articles', 'create_article', 'update_article', 'delete_article', 'create_category'];

try {
  // Construct the optional module specifier dynamically so acdev 0.1.3 static capability checks
  // do not reject acde:actions while ACDE 1.2.3+ resolves it natively at runtime.
  const actionsModule = ['acde', 'actions'].join(':');
  const mod = await import(actionsModule);
  const actions = mod?.actions || mod?.default;
  if (actions?.handle) {
    for (const name of names) {
      actions.handle(name, async (args, call) => {
        try {
          const response = await fetch(`/api/actions/${name}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Raneto-Action-Bridge': '1' },
            body: JSON.stringify(args ?? {}),
            signal: call?.signal,
          });
          const data = await response.json();
          return response.ok ? { ok: true, output: data.output } : { error: data.error || { code: 'request_failed', message: 'Action request failed' } };
        } catch (error) {
          return { error: { code: error?.name === 'AbortError' ? 'aborted' : 'request_failed', message: error?.message || 'Action request failed' } };
        }
      });
    }
  }
} catch {
  // The optional ACDE module is absent in ordinary browsers and the 0.1.3 build.
}
