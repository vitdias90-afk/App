import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          const indexHtmlPath = path.resolve(distDir, 'index.html');
          if (fs.existsSync(indexHtmlPath)) {
            const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
            const fashionTitle =
              'NANNA · Lojashana — Roupas Femininas do P ao GG';
            const fashionDescription =
              'Roupas femininas, vestidos, conjuntos e macaquinhos do P ao GG. Desconto no Pix, até 10x sem juros e atendimento no WhatsApp.';
            const fashionImage =
              'https://lojananna.vercel.app/assets/aistudio/AISelect_20261222_143507_Instagram_fb979317.jpg';
            const fashionUrl = 'https://lojananna.vercel.app/';
            const fashionJsonLd = JSON.stringify(
              {
                '@context': 'https://schema.org',
                '@type': 'Store',
                name: 'NANNA · Lojashana',
                url: fashionUrl,
                inLanguage: 'pt-BR',
                description: fashionDescription,
                image: fashionImage,
              },
              null,
              2,
            );

            const fashionHtml = baseHtml
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${fashionTitle}</title>`)
              .replace(
                /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="description" content="${fashionDescription}" />`,
              )
              .replace(
                /<meta name="theme-color" content="[^"]*"\s*\/>/,
                `<meta name="theme-color" content="#FAF8F5" />`,
              )
              .replace(
                /<link rel="canonical" href="[^"]*"\s*\/>/,
                `<link rel="canonical" href="${fashionUrl}" />`,
              )
              .replace(
                /<meta property="og:site_name" content="[^"]*"\s*\/>/,
                `<meta property="og:site_name" content="NANNA · Roupas Femininas" />`,
              )
              .replace(
                /<meta property="og:url" content="[^"]*"\s*\/>/,
                `<meta property="og:url" content="${fashionUrl}" />`,
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:title" content="${fashionTitle}" />`,
              )
              .replace(
                /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:description" content="${fashionDescription}" />`,
              )
              .replace(
                /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image" content="${fashionImage}" />`,
              )
              .replace(
                /<meta property="og:image:width" content="[^"]*"\s*\/>/,
                `<meta property="og:image:width" content="1070" />`,
              )
              .replace(
                /<meta property="og:image:height" content="[^"]*"\s*\/>/,
                `<meta property="og:image:height" content="1273" />`,
              )
              .replace(
                /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image:alt" content="Fachada da loja NANNA Roupas Femininas e Acessórios" />`,
              )
              .replace(
                /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:title" content="${fashionTitle}" />`,
              )
              .replace(
                /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:description" content="${fashionDescription}" />`,
              )
              .replace(
                /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:image" content="${fashionImage}" />`,
              )
              .replace(
                /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
                `<script type="application/ld+json">\n${fashionJsonLd}\n    </script>`,
              );

            fs.writeFileSync(
              path.resolve(distDir, 'index-fashion.html'),
              fashionHtml,
              'utf-8',
            );
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
