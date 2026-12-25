import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
export default defineConfig({
  server:{port:3000,host:'0.0.0.0',allowedHosts:true,hmr:process.env.DISABLE_HMR!=='true'},
  preview:{port:3000,host:'0.0.0.0',allowedHosts:true},
  publicDir:process.env.VITE_FOUR_MENU==='true'?false:'public',
  resolve:{alias:[{find:/^vue$/,replacement:fileURLToPath(new URL('./node_modules/vue/dist/vue.esm.js',import.meta.url))}],dedupe:['vue']},
  optimizeDeps:{include:['vue','vant']},
  build:{emptyOutDir:true,rollupOptions:{output:{manualChunks(id){if(id.includes('/exceljs/'))return 'excel';if(id.includes('node_modules'))return 'vendor';}}}}
});
