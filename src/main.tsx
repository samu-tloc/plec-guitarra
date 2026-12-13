import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { createIndexedDbRepositories } from './services/storage/indexedDb';
import { BRAND } from './config/brand';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource/barlow-condensed/600.css';
import '@fontsource/barlow-condensed/800.css';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './styles/tokens.css';
import './styles/global.css';
import './components/ui/ui.css';

document.title = `${BRAND.appName} · ${BRAND.appTagline}`;
const repos = createIndexedDbRepositories();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App repos={repos} />
  </StrictMode>,
);
