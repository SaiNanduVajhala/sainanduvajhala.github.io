import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

function resumeTextureSyncPlugin(): Plugin {
  const pdfFile = resolve('public/Vajhala_Sai_Nandu_AI_ML_Engineer_Resume.pdf')
  const syncScript = resolve('scripts/sync-resume-texture.mjs')
  return {
    name: 'resume-texture-sync',
    configureServer(server) {
      server.watcher.add(pdfFile)
      const onPdfChange = (changedPath: string) => {
        if (resolve(changedPath) === pdfFile) {
          try {
            execFileSync('node', [syncScript], { stdio: 'inherit' })
            server.ws.send({ type: 'full-reload' })
          } catch {
            // Keep dev server running if sync script warns
          }
        }
      }
      server.watcher.on('change', onPdfChange)
      server.watcher.on('add', onPdfChange)
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), resumeTextureSyncPlugin()],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react')) return 'vendor-react';
            if (id.includes('framer-motion')) return 'vendor-motion';
            if (id.includes('three')) return 'vendor-three';
            return 'vendor-libs';
          }
        }
      }
    }
  }
})
