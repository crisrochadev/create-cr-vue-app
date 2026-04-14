import fs from "fs";
import parseContent from "./prettier-parse.js";

export default async function configurePinia() {
  const mainFile = fs.existsSync("src/main.ts") ? "src/main.ts" : "src/main.js";
  let mainContent = fs.readFileSync(mainFile, "utf-8");
  if (!mainContent.includes("app.use(pinia)")) {
    mainContent = mainContent.replace(
      `import App from './App.vue'`,
      `import App from './App.vue'\nimport { createPinia } from 'pinia'`,
    );
    mainContent = mainContent.replace(
      `const app = createApp(App)`,
      `const pinia = createPinia()\nconst app = createApp(App)`,
    );
    mainContent = mainContent.replace(
      `app.mount('#app')`,
      `app.use(pinia)\napp.mount('#app')`,
    );
    // 💅 FORMATA AUTOMATICAMENTE
    mainContent = await parseContent(mainContent, 'babel')

    fs.writeFileSync(mainFile, mainContent);
  }

  //criar a store
  let storeContent = `
import { defineStore } from "pinia";
import { computed, ref } from "vue";

export const useCounterStore = defineStore("counter", () => {
  const count = ref(0);
  const name = ref("Adarel");
  const doubleCount = computed(() => count.value * 2);
  function increment() {
    count.value++;
  }

  return { count, name, doubleCount, increment };
});

  `;

  //criar pasta stores
  fs.mkdirSync("src/store", { recursive: true });
  // 💅 FORMATA AUTOMATICAMENTE

  //criar arquivo
  storeContent = await parseContent(storeContent, "babel");

  fs.writeFileSync("src/store/store-exemple.js", storeContent);

  //Editar página inicial
  let indexContent = `
<template>
  <h1 class="text-xl text-center text-blue-600 text-uppercase font-bold">Página Inicial</h1>
  <div id="contador" class="w-full flex item-center justify-center flex-col">
    <h3 class="font-bold uppercase text-4xl text-cyan-600 text-center">Contador de {{ name }}</h3>
    <p class="font-extrabold text-3xl text-cyan-800 text-center my-4">{{ count }} Adarel{{ count.length && 's' }}</p>
    <p class="text-center text-lg text-gray-700 my-4">{{ doubleCount }} é o dobro de {{ count }} Adarel{{ count.length && 's' }}</p>
    <button class="p-2 rounded shadow uppercase text-white cursor-pointer w-55 mx-auto bg-cyan-600 hover:bg-cyan-800 " @click="store.increment">Adicionar Adarel</button>
  </div>
</template>
<script setup>
    import { computed } from 'vue';
    import { useCounterStore } from '../store/store-exemple';

    const store = useCounterStore();
    const count = computed(() => store.count);
    const name = computed(() => store.name);
    const doubleCount = computed(() => store.doubleCount);
</script>

   `;
  indexContent = await parseContent(indexContent);

  fs.writeFileSync("src/pages/index.vue", indexContent);
}
