import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Remplace 'duty-roster-2027' par le nom exact de ton dépôt GitHub si différent
export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/duty-roster-2027/' : '/',
});
