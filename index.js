#!/usr/bin/env node

import prompts from "prompts";
import { execa } from "execa";
import configureTailwind from "./settings/tailwind.js";
import configureVueRouter from "./settings/routes.js";
import configurePinia from "./settings/pinia.js";
import configurePWA from "./settings/pwa.js";

async function main() {
  console.log("🚀 Criando projeto Vite...");

  const response = await prompts([
    {
      type: "text",
      name: "projectName",
      message: "Nome do projeto (pasta / npm):",
      initial: "adarel-app",
    },
    {
      type: "text",
      name: "projectTitle",
      message: "Nome exibido (título do app):",
      initial: "Adarel App",
    },
    {
      type: "text",
      name: "projectDescription",
      message: "Descrição do projeto:",
      initial: "Meu app perfeito",
    },
    {
      type: "confirm",
      name: "router",
      message: "Usar Router?",
      initial: false,
    },
    {
      type: "confirm",
      name: "pinia",
      message: "Usar Pinia?",
      initial: false,
    },
    {
      type: "confirm",
      name: "tailwind",
      message: "Usar Tailwind?",
      initial: false,
    },
    {
      type: "confirm",
      name: "vueuse",
      message: "Usar Vue Use Core?",
      initial: false,
    },
    {
      type: "confirm",
      name: "pwa",
      message: "Usar PWA?",
      initial: false,
    },
  ]);

  const {
    projectName,
    projectTitle,
    projectDescription,
    tailwind,
    router,
    pinia,
    vueuse,
    pwa,
  } = response;

  // 1. cria projeto vite — responde "n" automaticamente para "install with npm and start now?"
  await execa(
    "npm",
    ["create", "vite@latest", projectName, "--", "--template", "vue"],
    { stdio: "pipe", input: "n\n" },
  );

  const rootDir = process.cwd();
  process.chdir(projectName);

  // 2. instala deps base
  await execa("npm", ["install"], { stdio: "inherit" });

  // 3. instala e configura router
  if (router) {
    console.log("🧭 Instalando Vue Router...");
    await execa("npm", ["install", "vue-router@4"], { stdio: "inherit" });
    console.log("🧭 Configurando o Vue Router...");
    await configureVueRouter();
  }

  // 4. instala e configura tailwind
  if (tailwind) {
    console.log("🎨 Instalando Tailwind...");
    await execa("npm", ["install", "tailwindcss", "@tailwindcss/vite"], {
      stdio: "inherit",
    });
    console.log("🎨 Configurando o Tailwind...");
    await configureTailwind();
  }

  // 5. instala e configura pinia
  if (pinia) {
    console.log("🍍 Instalando Pinia...");
    await execa("npm", ["install", "pinia"], { stdio: "inherit" });
    console.log("🍍 Configurando o pinia...");
    await configurePinia();
  }

  // 6. instala e configura vue use
  if (vueuse) {
    console.log("🫂 Instalando Vue Use Core...");
    await execa("npm", ["install", "@vueuse/core"], { stdio: "inherit" });
  }

  // 7. instala e configura PWA
  if (pwa) {
    console.log("📱 Instalando PWA...");
    await execa(
      "npm",
      ["install", "vite-plugin-pwa@latest", "-D", "--legacy-peer-deps"],
      {
        stdio: "inherit",
      },
    );
    const response = await prompts([
      {
        type: "text",
        name: "logoURL",
        message: "Caminho do Logo",
        initial: "./pwa-icon.png",
      },
      {
        type: "text",
        name: "colorTheme",
        message: "Cor do tema:",
        initial: "#ffffff",
      },
      {
        type: "confirm",
        name: "icons",
        message: "Gerar icones automaticamente?",
        initial: true,
      },
    ]);

    const { logoURL, colorTheme, icons } = response;
    console.log("📱 Configurando PWA");
    await configurePWA(
      projectTitle,
      projectName,
      projectDescription,
      colorTheme,
      logoURL,
      icons,
      rootDir,
    );
  }

  const { run } = await prompts([
    {
      type: "confirm",
      name: "run",
      message: "Rodar projeto?",
      initial: false,
    },
  ]);
  if (run) {
    await execa("npm", ["run", "dev"], { stdio: "inherit" });
  } else console.log("✅ Projeto criado com sucesso!");
}

main();
