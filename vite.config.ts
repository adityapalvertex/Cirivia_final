import { defineConfig } from 'vite';
// allow the shared packages/domain folder in dev
export default defineConfig({ server: { fs: { allow: ['../..'] } } });
