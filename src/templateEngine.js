import Mustache from 'mustache';
import { TEMPLATES } from './generated/bundledAssets.js';

export function renderTemplate(templateName, options, callback) {
  try {
    const name = templateName.replaceAll('\\', '/').split('/').at(-1);
    const template = TEMPLATES[name];
    if (!template) throw new Error(`Unknown template ${name}`);
    const partials = Object.fromEntries(Object.entries(TEMPLATES).filter(([key]) => key.startsWith('partials/')).map(([key, value]) => [key.slice(9).replace(/\.html$/, ''), value]));
    const rendered = Mustache.render(template, options, partials);
    const layoutName = options.layout === null ? null : (options.layout || 'layout.html');
    const layout = layoutName && TEMPLATES[layoutName];
    callback(null, layout ? Mustache.render(layout, { ...options, yield: rendered }, partials) : rendered);
  } catch (error) { callback(error); }
}
