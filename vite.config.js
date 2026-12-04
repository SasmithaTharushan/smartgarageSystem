import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Keeps the variable names already set on the hosting service working.
  envPrefix: ['VITE_', 'REACT_APP_'],
  build: { outDir: 'build' },
  test: { environment: 'jsdom' },
});
