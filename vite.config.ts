import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  // Production build is served from https://samborvadym.github.io/word-builder/
  base: command === 'build' ? '/word-builder/' : '/',
  plugins: [react(), tailwindcss()],
}));
