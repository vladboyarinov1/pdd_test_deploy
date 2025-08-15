import { createRoot } from 'react-dom/client';
import '@/shared/styles/index.scss';

import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';

import { imagesToPreload } from '@/shared/assets/icons';
import { preloadImages } from '@/shared/utils/preload-images';
import 'normalize.css';

import { App } from './app';
import { store } from './store';

const container = document.getElementById('root')!;

preloadImages(imagesToPreload)
  .catch((src) => console.warn('Не удалось загрузить картинку:', src))
  .finally(() => {
    createRoot(container).render(
      <Provider store={store}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Provider>
    );
  });
