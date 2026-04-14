import fs from "fs";
import parseContent from "./prettier-parse.js";
import generateIcons from "./icons.js";

function generateManifest({ name, shortName, description, themeColor }) {
  const manifest = {
    name,
    short_name: shortName,
    description,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: themeColor,

    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
  };

  fs.writeFileSync(
    "./public/manifest.webmanifest",
    JSON.stringify(manifest, null, 2),
  );

  console.log("✅ manifest.webmanifest criado!");
}

function injectManifestHTML(color) {
  const indexPath = "./index.html";
  let html = fs.readFileSync(indexPath, "utf-8");

  if (!html.includes('rel="manifest"')) {
    html = html.replace(
      "</head>",
      `  <link rel="manifest" href="/manifest.webmanifest" />
  <meta name="theme-color" content="${color}" />
</head>`,
    );

    fs.writeFileSync(indexPath, html);
  }
}

export default async function configurePWA(
  projectNameTitle,
  projectName,
  projectDescription,
  colorTheme,
  logoUrl,
  icons = true,
  rootDir,
) {
  console.log(
    "📱 PWA pode adicionar dependências com avisos de segurança (normal)",
  );
  if (icons) await generateIcons(true, logoUrl, rootDir);
  generateManifest({
    name: projectNameTitle,
    shortName: projectName,
    description: projectDescription,
    themeColor: colorTheme,
  });
  injectManifestHTML(colorTheme);
  const viteConfigPath = "vite.config.js";

  let content = fs.readFileSync(viteConfigPath, "utf-8");

  // adiciona import
  if (!content.includes("vite-plugin-pwa")) {
    content = content.replace(
      `import { defineConfig } from 'vite'`,
      `import { defineConfig } from 'vite'\nimport { VitePWA } from 'vite-plugin-pwa'`,
    );
  }

  const pwaConfig = {
    registerType: "autoUpdate",
    workbox: {
      runtimeCaching: [
        {
          urlPattern: /^https:\/\/api\./,
          handler: "NetworkFirst",
          options: {
            cacheName: "api-cache",
          },
        },
      ],
    },
    manifest: false,
  };
  // adiciona plugin
  if (!content.includes("VitePWA")) {
    content = content.replace(
      "plugins: [",
      `plugins: [VitePWA(${JSON.stringify(pwaConfig)}), `,
    );
  }
  content = await parseContent(content, "babel");
  fs.writeFileSync(viteConfigPath, content);
}
