import path from 'node:path';
import config from '../upstream/config.js';
import initialize from '../upstream/app/index.js';
import { initializeData } from './dataInit.js';
import { renderTemplate } from './templateEngine.js';
import { TRANSLATIONS } from './generated/bundledAssets.js';
import { createDesktopSession } from './desktopSession.js';
import { createActionsRouter } from './actionsRouter.js';
import { createFeatureStore } from './kbFeatures.js';
import { createFeaturesRouter } from './featuresRouter.js';

const { contentDir, viewsDir, sessionSecret } = await initializeData();
globalThis.__ranetoTranslations = TRANSLATIONS;
const root = process.cwd();
const credentials = [{ username: 'raneto_editor', password: 'Raneto@Dopame2026!' }];
const desktopSession = createDesktopSession(process.env.ACDE_APP_DATA || process.cwd(), credentials);
Object.assign(config, {
  site_title: 'Raneto Knowledge Base', content_dir: contentDir,
  public_dir: path.join(root, 'public'), theme_dir: path.join(root, 'theme'), theme_name: '',
  credentials,
  desktopSession,
  session_secret: sessionSecret, csp_nonce: false, base_url: '',
  templateEngine: renderTemplate, templateViewDir: viewsDir, translations: TRANSLATIONS,
});
config.actionsRouter = createActionsRouter(config);
config.featureStore = createFeatureStore(config);
config.featuresRouter = createFeaturesRouter(config);
const app = initialize(config);
app.listen(Number(process.env.PORT) || 3000, () => console.log('Raneto ready'));
