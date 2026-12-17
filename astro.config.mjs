import { defineConfig } from 'astro/config'

export default defineConfig({
  vite: {
    server: {
      // A custom deny list replaces the Vite 8 defaults. Keep those exclusions too.
      fs: { deny: [
        '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**',
        '**/local/**',
      ] },
      watch: { ignored: ['**/local/**'] },
    },
  },
})
