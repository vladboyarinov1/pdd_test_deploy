/// <reference types="vite/client" />
declare module 'swiper/css';
declare module 'swiper/css/pagination';

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL_V1: string;
  readonly VITE_API_BASE_URL_V2_TELEGRAM: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
