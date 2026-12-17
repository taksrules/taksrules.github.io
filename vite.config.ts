import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  root: resolve(__dirname, 'src'),
  publicDir: resolve(__dirname, 'public'),
  base: '/',
  build: {
    outDir: resolve(__dirname),
    emptyOutDir: false,
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          material: [
            '@material/web/button/filled-button.js',
            '@material/web/button/filled-tonal-button.js',
            '@material/web/button/outlined-button.js',
            '@material/web/iconbutton/icon-button.js',
            '@material/web/icon/icon.js',
            '@material/web/tabs/tabs.js',
            '@material/web/tabs/primary-tab.js',
            '@material/web/chips/chip-set.js',
            '@material/web/chips/filter-chip.js',
            '@material/web/chips/assist-chip.js',
            '@material/web/dialog/dialog.js',
            '@material/web/progress/linear-progress.js',
            '@material/web/switch/switch.js',
            '@material/web/textfield/outlined-text-field.js',
            '@material/web/fab/fab.js',
            '@material/web/ripple/ripple.js'
          ]
        }
      }
    }
  }
});
