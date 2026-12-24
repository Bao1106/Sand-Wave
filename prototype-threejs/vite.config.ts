import { defineConfig } from 'vite';
// base './' để cùng một bản build chạy được ở bất kỳ thư mục nào, kể cả trong khung của itch.io.
export default defineConfig({ base: './', build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 5000 } });
