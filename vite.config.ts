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
          const srcImages = path.resolve(__dirname, 'src/assets/images');
          const distImages = path.resolve(distDir, 'src/assets/images');
          const unbundledStringRefs = [
            'ps5_slim_studio_1797872312833.jpg',
            'mentoria_hero_mobile_1798009335387.jpg',
            'mentoria_termux_lab_1798009334268.jpg',
            'mentoria_apps_showcase_1798009334266.jpg',
            'login_workspace_hero_1797828580695.jpg',
            'device_iphone_showcase_1797828643340.jpg',
            'shana_vestido_babados_1797957714239.jpg',
            'shana_vestido_vermelho_fenda_1797957716063.jpg',
            'shana_vestido_drapeado_1797957715412.jpg',
            'shana_macaquinho_babados_1797957715024.jpg',
            'shana_conjunto_floral_corset_1797957715213.jpg',
            'shana_trijunto_dubai_1797957717455.jpg',
          ];
          if (fs.existsSync(distDir) && fs.existsSync(srcImages)) {
            fs.mkdirSync(distImages, {recursive: true});
            for (const file of unbundledStringRefs) {
              const from = path.join(srcImages, file);
              if (fs.existsSync(from)) {
                fs.copyFileSync(from, path.join(distImages, file));
              }
            }
          }

          const indexHtmlPath = path.resolve(distDir, 'index.html');
          if (fs.existsSync(indexHtmlPath)) {
            const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
            const fashionTitle = 'doceflorloja — Roupas Femininas do P ao GG';
            const fashionDescription =
              'Roupas femininas, vestidos, conjuntos e macaquinhos do P ao GG. Desconto no Pix, até 10x sem juros e atendimento no WhatsApp.';
            const fashionImage = 'https://doceflorloja.vercel.app/og-nanna-loja.jpg';
            const fashionUrl = 'https://doceflorloja.vercel.app/';
            const fashionJsonLd = JSON.stringify(
              {
                '@context': 'https://schema.org',
                '@type': 'Store',
                name: 'doceflorloja',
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
                `<meta property="og:site_name" content="doceflorloja" />`,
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
                `<meta property="og:image:width" content="900" />`,
              )
              .replace(
                /<meta property="og:image:height" content="[^"]*"\s*\/>/,
                `<meta property="og:image:height" content="1071" />`,
              )
              .replace(
                /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image:alt" content="Fachada da loja doceflorloja — Roupas Femininas" />`,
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

            const bielcellTitle = 'bielcell.oficial — iPhones e Smartphones Apple';
            const bielcellDescription =
              'Especialistas em smartphones Apple (iOS). Aparelhos originais com garantia, nota fiscal e parcelamento em até 12x. Atendimento WhatsApp @bielcell.oficial.';
            const bielcellImage = 'https://bielcell-oficial.vercel.app/og-bielcell.jpg';
            const bielcellUrl = 'https://bielcell-oficial.vercel.app/';
            const bielcellJsonLd = JSON.stringify(
              {
                '@context': 'https://schema.org',
                '@type': 'Store',
                name: 'bielcell.oficial',
                url: bielcellUrl,
                inLanguage: 'pt-BR',
                description: bielcellDescription,
                image: bielcellImage,
              },
              null,
              2,
            );

            const bielcellHtml = baseHtml
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${bielcellTitle}</title>`)
              .replace(
                /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="description" content="${bielcellDescription}" />`,
              )
              .replace(
                /<meta name="theme-color" content="[^"]*"\s*\/>/,
                `<meta name="theme-color" content="#070706" />`,
              )
              .replace(
                /<link rel="canonical" href="[^"]*"\s*\/>/,
                `<link rel="canonical" href="${bielcellUrl}" />`,
              )
              .replace(
                /<meta property="og:site_name" content="[^"]*"\s*\/>/,
                `<meta property="og:site_name" content="bielcell.oficial" />`,
              )
              .replace(
                /<meta property="og:url" content="[^"]*"\s*\/>/,
                `<meta property="og:url" content="${bielcellUrl}" />`,
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:title" content="${bielcellTitle}" />`,
              )
              .replace(
                /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:description" content="${bielcellDescription}" />`,
              )
              .replace(
                /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image" content="${bielcellImage}" />`,
              )
              .replace(
                /<meta property="og:image:width" content="[^"]*"\s*\/>/,
                `<meta property="og:image:width" content="1200" />`,
              )
              .replace(
                /<meta property="og:image:height" content="[^"]*"\s*\/>/,
                `<meta property="og:image:height" content="630" />`,
              )
              .replace(
                /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image:alt" content="Vitrine de smartphones Apple da bielcell.oficial" />`,
              )
              .replace(
                /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:title" content="${bielcellTitle}" />`,
              )
              .replace(
                /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:description" content="${bielcellDescription}" />`,
              )
              .replace(
                /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:image" content="${bielcellImage}" />`,
              )
              .replace(
                /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
                `<script type="application/ld+json">\n${bielcellJsonLd}\n    </script>`,
              );

            fs.writeFileSync(
              path.resolve(distDir, 'index-bielcell.html'),
              bielcellHtml,
              'utf-8',
            );

            const mentoriaTitle = 'Código Zero Mentoria — Sites, Apps e Termux pelo Celular';
            const mentoriaDescription =
              'Aprenda do zero pelo celular a dominar o Termux, criar sites, painéis admin e apps até a Play Store, usar GitHub e Vercel grátis, estudar defesa contra phishing e vender com marketing digital.';
            const mentoriaImage = 'https://segredodosdevs.vercel.app/og-mentoria.jpg';
            const mentoriaUrl = 'https://segredodosdevs.vercel.app/';
            const mentoriaJsonLd = JSON.stringify(
              {
                '@context': 'https://schema.org',
                '@type': 'Course',
                name: 'Código Zero Mentoria',
                url: mentoriaUrl,
                inLanguage: 'pt-BR',
                description: mentoriaDescription,
                image: mentoriaImage,
              },
              null,
              2,
            );

            const mentoriaHtml = baseHtml
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${mentoriaTitle}</title>`)
              .replace(
                /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="description" content="${mentoriaDescription}" />`,
              )
              .replace(
                /<meta name="theme-color" content="[^"]*"\s*\/>/,
                `<meta name="theme-color" content="#12141A" />`,
              )
              .replace(
                /<link rel="canonical" href="[^"]*"\s*\/>/,
                `<link rel="canonical" href="${mentoriaUrl}" />`,
              )
              .replace(
                /<meta property="og:site_name" content="[^"]*"\s*\/>/,
                `<meta property="og:site_name" content="Código Zero Mentoria" />`,
              )
              .replace(
                /<meta property="og:url" content="[^"]*"\s*\/>/,
                `<meta property="og:url" content="${mentoriaUrl}" />`,
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:title" content="${mentoriaTitle}" />`,
              )
              .replace(
                /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:description" content="${mentoriaDescription}" />`,
              )
              .replace(
                /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image" content="${mentoriaImage}" />`,
              )
              .replace(
                /<meta property="og:image:width" content="[^"]*"\s*\/>/,
                `<meta property="og:image:width" content="1200" />`,
              )
              .replace(
                /<meta property="og:image:height" content="[^"]*"\s*\/>/,
                `<meta property="og:image:height" content="675" />`,
              )
              .replace(
                /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image:alt" content="Código Zero Mentoria — desenvolvimento de sites e aplicativos pelo celular" />`,
              )
              .replace(
                /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:title" content="${mentoriaTitle}" />`,
              )
              .replace(
                /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:description" content="${mentoriaDescription}" />`,
              )
              .replace(
                /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:image" content="${mentoriaImage}" />`,
              )
              .replace(
                /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
                `<script type="application/ld+json">\n${mentoriaJsonLd}\n    </script>`,
              );

            fs.writeFileSync(
              path.resolve(distDir, 'index-mentoria.html'),
              mentoriaHtml,
              'utf-8',
            );

            const servicosTitle = 'Victor Dias — Criação de Sites e Robô WhatsApp 24h';
            const servicosDescription =
              'Desenvolvedor certificado: sites rápidos para empresas integrados a robô no WhatsApp que responde valores, qualifica leads e gera vendas 24h.';
            const servicosImage = 'https://nexus-prime-store.vercel.app/og-servicos.jpg';
            const servicosUrl = 'https://nexus-prime-store.vercel.app/servicos';
            const servicosJsonLd = JSON.stringify(
              {
                '@context': 'https://schema.org',
                '@type': 'ProfessionalService',
                name: 'Victor Dias — Engenharia Web & Automação WhatsApp',
                url: servicosUrl,
                inLanguage: 'pt-BR',
                description: servicosDescription,
                image: servicosImage,
                areaServed: 'BR',
              },
              null,
              2,
            );

            const servicosHtml = baseHtml
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${servicosTitle}</title>`)
              .replace(
                /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="description" content="${servicosDescription}" />`,
              )
              .replace(
                /<meta name="theme-color" content="[^"]*"\s*\/>/,
                `<meta name="theme-color" content="#0B1220" />`,
              )
              .replace(
                /<link rel="canonical" href="[^"]*"\s*\/>/,
                `<link rel="canonical" href="${servicosUrl}" />`,
              )
              .replace(
                /<meta property="og:site_name" content="[^"]*"\s*\/>/,
                `<meta property="og:site_name" content="Victor Dias · Engenharia Web" />`,
              )
              .replace(
                /<meta property="og:url" content="[^"]*"\s*\/>/,
                `<meta property="og:url" content="${servicosUrl}" />`,
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:title" content="${servicosTitle}" />`,
              )
              .replace(
                /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:description" content="${servicosDescription}" />`,
              )
              .replace(
                /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image" content="${servicosImage}" />`,
              )
              .replace(
                /<meta property="og:image:width" content="[^"]*"\s*\/>/,
                `<meta property="og:image:width" content="1200" />`,
              )
              .replace(
                /<meta property="og:image:height" content="[^"]*"\s*\/>/,
                `<meta property="og:image:height" content="630" />`,
              )
              .replace(
                /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image:alt" content="Victor Dias — Criação de sites empresariais com robô de atendimento no WhatsApp 24h" />`,
              )
              .replace(
                /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:title" content="${servicosTitle}" />`,
              )
              .replace(
                /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:description" content="${servicosDescription}" />`,
              )
              .replace(
                /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:image" content="${servicosImage}" />`,
              )
              .replace(
                /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
                `<script type="application/ld+json">\n${servicosJsonLd}\n    </script>`,
              );

            fs.writeFileSync(
              path.resolve(distDir, 'index-servicos.html'),
              servicosHtml,
              'utf-8',
            );

            const academiaTitle = 'Código Zero Pro — Sites, Bots Pix e Apps pelo Celular';
            const academiaDescription =
              'Aprenda em 30 dias pelo celular: Termux, sites comerciais, bots de atendimento que geram pagamento Pix e aplicativos Android para Play Store.';
            const academiaImage = 'https://formacaopro.vercel.app/og-academia.jpg';
            const academiaUrl = 'https://formacaopro.vercel.app/';
            const academiaJsonLd = JSON.stringify(
              {
                '@context': 'https://schema.org',
                '@type': 'Course',
                name: 'Código Zero Academia Pro',
                url: academiaUrl,
                inLanguage: 'pt-BR',
                description: academiaDescription,
                image: academiaImage,
              },
              null,
              2,
            );

            const academiaHtml = baseHtml
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${academiaTitle}</title>`)
              .replace(
                /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="description" content="${academiaDescription}" />`,
              )
              .replace(
                /<meta name="theme-color" content="[^"]*"\s*\/>/,
                `<meta name="theme-color" content="#090B10" />`,
              )
              .replace(
                /<link rel="canonical" href="[^"]*"\s*\/>/,
                `<link rel="canonical" href="${academiaUrl}" />`,
              )
              .replace(
                /<meta property="og:site_name" content="[^"]*"\s*\/>/,
                `<meta property="og:site_name" content="Código Zero · Academia Pro" />`,
              )
              .replace(
                /<meta property="og:url" content="[^"]*"\s*\/>/,
                `<meta property="og:url" content="${academiaUrl}" />`,
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:title" content="${academiaTitle}" />`,
              )
              .replace(
                /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:description" content="${academiaDescription}" />`,
              )
              .replace(
                /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image" content="${academiaImage}" />`,
              )
              .replace(
                /<meta property="og:image:width" content="[^"]*"\s*\/>/,
                `<meta property="og:image:width" content="1200" />`,
              )
              .replace(
                /<meta property="og:image:height" content="[^"]*"\s*\/>/,
                `<meta property="og:image:height" content="630" />`,
              )
              .replace(
                /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image:alt" content="Código Zero Pro — Programação de sites, bots Pix e apps Android pelo celular" />`,
              )
              .replace(
                /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:title" content="${academiaTitle}" />`,
              )
              .replace(
                /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:description" content="${academiaDescription}" />`,
              )
              .replace(
                /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:image" content="${academiaImage}" />`,
              )
              .replace(
                /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
                `<script type="application/ld+json">\n${academiaJsonLd}\n    </script>`,
              );

            fs.writeFileSync(
              path.resolve(distDir, 'index-academia.html'),
              academiaHtml,
              'utf-8',
            );

            const miranteTitle = 'Mirante — Camisas Polo Piquet Masculina e Feminina';
            const miranteDescription =
              'Natal Mirante: Polos Piquet Fio 30.1 no varejo e atacado a partir de 10 peças com até 35% OFF + 10% OFF com o cupom NATALMIRANTE. Nota 5,0 em 4.248 avaliações.';
            const miranteImage = 'https://nexus-prime-store.vercel.app/og-mirante.jpg';
            const miranteUrl = 'https://nexus-prime-store.vercel.app/mirante';
            const miranteJsonLd = JSON.stringify(
              {
                '@context': 'https://schema.org',
                '@type': 'Store',
                name: 'Mirante · Polos Piquet Profissionais',
                url: miranteUrl,
                inLanguage: 'pt-BR',
                description: miranteDescription,
                image: miranteImage,
              },
              null,
              2,
            );

            const miranteHtml = baseHtml
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${miranteTitle}</title>`)
              .replace(
                /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="description" content="${miranteDescription}" />`,
              )
              .replace(
                /<meta name="theme-color" content="[^"]*"\s*\/>/,
                `<meta name="theme-color" content="#081b33" />`,
              )
              .replace(
                /<link rel="canonical" href="[^"]*"\s*\/>/,
                `<link rel="canonical" href="${miranteUrl}" />`,
              )
              .replace(
                /<meta property="og:site_name" content="[^"]*"\s*\/>/,
                `<meta property="og:site_name" content="Mirante Oficial" />`,
              )
              .replace(
                /<meta property="og:url" content="[^"]*"\s*\/>/,
                `<meta property="og:url" content="${miranteUrl}" />`,
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:title" content="${miranteTitle}" />`,
              )
              .replace(
                /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:description" content="${miranteDescription}" />`,
              )
              .replace(
                /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image" content="${miranteImage}" />`,
              )
              .replace(
                /<meta property="og:image:width" content="[^"]*"\s*\/>/,
                `<meta property="og:image:width" content="1200" />`,
              )
              .replace(
                /<meta property="og:image:height" content="[^"]*"\s*\/>/,
                `<meta property="og:image:height" content="630" />`,
              )
              .replace(
                /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image:alt" content="Catálogo Mirante — Camisas Polo Piquet Masculina e Feminina" />`,
              )
              .replace(
                /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:title" content="${miranteTitle}" />`,
              )
              .replace(
                /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:description" content="${miranteDescription}" />`,
              )
              .replace(
                /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:image" content="${miranteImage}" />`,
              )
              .replace(
                /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
                `<script type="application/ld+json">\n${miranteJsonLd}\n    </script>`,
              );

            fs.writeFileSync(
              path.resolve(distDir, 'index-mirante.html'),
              miranteHtml,
              'utf-8',
            );

            fs.writeFileSync(
              path.resolve(distDir, 'index-noticias.html'),
              baseHtml,
              'utf-8',
            );

            const psOdontoTitle = 'Dr. Arrhenius Lima — Cirurgião-Dentista · Harmonização Orofacial';
            const psOdontoDescription =
              'Dr. Arrhenius Lima — Cirurgião-Dentista com atuação em Harmonização Orofacial, Skinbooster e Odontologia Integrada em Teixeira de Freitas - BA. Agende pelo WhatsApp.';
            const psOdontoImage = 'https://psodonto.vercel.app/og-dr-arrhenius-3d.jpg';
            const psOdontoIcon = 'https://psodonto.vercel.app/icon-dr-arrhenius-3d.jpg';
            const psOdontoUrl = 'https://psodonto.vercel.app/';
            const psOdontoJsonLd = JSON.stringify(
              {
                '@context': 'https://schema.org',
                '@type': 'Dentist',
                name: 'Dr. Arrhenius Lima — Cirurgião-Dentista · Harmonização Orofacial',
                url: psOdontoUrl,
                inLanguage: 'pt-BR',
                description: psOdontoDescription,
                image: psOdontoImage,
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: 'Travessa Princesa Isabel, 133, Centro',
                  addressLocality: 'Teixeira de Freitas',
                  addressRegion: 'BA',
                  postalCode: '45985-184',
                  addressCountry: 'BR',
                },
              },
              null,
              2,
            );

            const psOdontoHtml = baseHtml
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${psOdontoTitle}</title>`)
              .replace(
                /<link rel="icon" href="[^"]*"\s*\/>/,
                `<link rel="icon" type="image/jpeg" href="${psOdontoIcon}" />\n    <link rel="apple-touch-icon" href="${psOdontoIcon}" />`,
              )
              .replace(
                /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="description" content="${psOdontoDescription}" />`,
              )
              .replace(
                /<meta name="theme-color" content="[^"]*"\s*\/>/,
                `<meta name="theme-color" content="#0F1117" />`,
              )
              .replace(
                /<link rel="canonical" href="[^"]*"\s*\/>/,
                `<link rel="canonical" href="${psOdontoUrl}" />`,
              )
              .replace(
                /<meta property="og:site_name" content="[^"]*"\s*\/>/,
                `<meta property="og:site_name" content="Dr. Arrhenius Lima" />`,
              )
              .replace(
                /<meta property="og:url" content="[^"]*"\s*\/>/,
                `<meta property="og:url" content="${psOdontoUrl}" />`,
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:title" content="${psOdontoTitle}" />`,
              )
              .replace(
                /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:description" content="${psOdontoDescription}" />`,
              )
              .replace(
                /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image" content="${psOdontoImage}" />`,
              )
              .replace(
                /<meta\s+property="og:image:secure_url"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image:secure_url" content="${psOdontoImage}" />`,
              )
              .replace(
                /<meta property="og:image:width" content="[^"]*"\s*\/>/,
                `<meta property="og:image:width" content="1200" />`,
              )
              .replace(
                /<meta property="og:image:height" content="[^"]*"\s*\/>/,
                `<meta property="og:image:height" content="630" />`,
              )
              .replace(
                /<meta\s+property="og:image:alt"\s+content="[\s\S]*?"\s*\/>/,
                `<meta property="og:image:alt" content="Dr. Arrhenius Lima — Cirurgião-Dentista e Harmonização Orofacial" />`,
              )
              .replace(
                /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:title" content="${psOdontoTitle}" />`,
              )
              .replace(
                /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:description" content="${psOdontoDescription}" />`,
              )
              .replace(
                /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:image" content="${psOdontoImage}" />`,
              )
              .replace(
                /<meta\s+name="twitter:image:alt"\s+content="[\s\S]*?"\s*\/>/,
                `<meta name="twitter:image:alt" content="Dr. Arrhenius Lima — Cirurgião-Dentista e Harmonização Orofacial" />`,
              )
              .replace(
                /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
                `<script type="application/ld+json">\n${psOdontoJsonLd}\n    </script>`,
              );

            fs.writeFileSync(
              path.resolve(distDir, 'index-psodonto.html'),
              psOdontoHtml,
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
    build: {
      sourcemap: false,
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
