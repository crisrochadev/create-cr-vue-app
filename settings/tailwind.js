import fs from "fs";
import parseContent from "./prettier-parse.js";
export default async function configureTailwind() {
  const viteConfigPath = "vite.config.js";

  let content = fs.readFileSync(viteConfigPath, "utf-8");

  // adiciona import
  if (!content.includes("@tailwindcss/vite")) {
    content = content.replace(
      `import { defineConfig } from 'vite'`,
      `import { defineConfig } from 'vite'\nimport tailwindcss from '@tailwindcss/vite'`,
    );
  }

  // adiciona plugin
  if (!content.includes("tailwindcss()")) {
    content = content.replace("plugins: [", "plugins: [tailwindcss(), ");
  }

  content =  await parseContent(content, "babel");
  fs.writeFileSync(viteConfigPath, content);

  // Style
  const stylePath = "src/style.css";

  let styleContent =  await parseContent(`@import "tailwindcss";\n`, "css");
  fs.writeFileSync(stylePath, styleContent);

  // Garante que o main importa style.css
  const mainFile = fs.existsSync("src/main.ts") ? "src/main.ts" : "src/main.js";
  let mainContent = fs.readFileSync(mainFile, "utf-8");

  if (!mainContent.includes("style.css")) {
    mainContent = `import './style.css'\n` + mainContent;
    mainContent =  await parseContent(mainContent, "babel");
    fs.writeFileSync(mainFile, mainContent);
  }

  //Edita as páginas
  const IndexPageExists = fs.existsSync("src/pages/index.vue");
  if (IndexPageExists) {
    const IndexPage = fs.readFileSync("src/pages/index.vue", "utf-8");
    // adiciona plugin
    if (!content.includes("<h1>Página Inicial</h1>")) {
      let newPage = `
            <template>
                <h1 class="text-xl text-center text-blue-600 text-uppercase font-bold">Página Inicial</h1>
                <p class="text-purple-600 text-center my-2">Página estilizada com tailwind</p>
            </template>
            <script setup>

            </script>

        `;
      newPage =  await parseContent(newPage);
      fs.writeFileSync("src/pages/index.vue", newPage);
    }
  }
}
