import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: process.env.PROFILE_BASE_PATH || '/eswarb-dev/',
});
