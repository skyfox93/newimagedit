import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Library build: React, MUI and Emotion are peer dependencies and stay external,
// so the host app supplies a single copy of each.
const external = [/^react($|\/)/, /^react-dom($|\/)/, /^@mui\//, /^@emotion\//]

// Inlines the extracted CSS into the JS bundle as a <style> tag, so consumers
// don't need to import a separate stylesheet.
function injectCss() {
  return {
    name: 'inject-css',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const cssFiles = Object.keys(bundle).filter((f) => f.endsWith('.css'))
      const css = cssFiles.map((f) => bundle[f].source).join('\n')
      cssFiles.forEach((f) => delete bundle[f])
      if (!css) return
      const snippet =
        `(function(){if(typeof document==='undefined')return;` +
        `var id='react-image-mask-editor-styles';if(document.getElementById(id))return;` +
        `var s=document.createElement('style');s.id=id;s.textContent=${JSON.stringify(css)};` +
        `document.head.appendChild(s);})();\n`
      for (const chunk of Object.values(bundle)) {
        if (chunk.type === 'chunk' && chunk.isEntry) {
          chunk.code = chunk.format === 'cjs' || chunk.fileName.endsWith('.cjs')
            ? chunk.code.replace(/^("use strict";\n)?/, (m) => m + snippet)
            : snippet + chunk.code
        }
      }
    },
  }
}

export default defineConfig({
  // Classic JSX runtime (React.createElement) so the bundle works on React 17, whose
  // package has no exports map and breaks strict-ESM imports of 'react/jsx-runtime'.
  plugins: [react({ jsxRuntime: 'classic' }), injectCss()],
  build: {
    lib: {
      entry: 'src/index.js',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
    },
    rollupOptions: { external, output: { exports: 'named' } },
    sourcemap: true,
  },
})
