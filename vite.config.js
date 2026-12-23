import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { localApi } from './server/local.js'
import { sendMail } from './netlify/functions/studio.js'

export default defineConfig(({ mode }) => ({
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.studio/**'] } },
  plugins: [react(), tailwindcss(), {
    name: 'studio-development',
    async configureServer(server) {
      Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
      await localApi(server, '.studio', sendMail)
    }
  }]
}))
