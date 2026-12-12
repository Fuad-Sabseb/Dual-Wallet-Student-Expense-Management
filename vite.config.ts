import react from '@vitejs/plugin-react'; import { VitePWA } from 'vite-plugin-pwa';
export default { plugins: [react(), VitePWA({ registerType: 'autoUpdate', manifest: {
  name: 'Student Ledger AI', short_name: 'Ledger', theme_color: '#090d24', background_color: '#090d24', display: 'standalone',
  icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' }] } })] };
