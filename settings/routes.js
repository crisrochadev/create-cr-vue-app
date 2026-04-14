import fs from "fs";
import parseContent from "./prettier-parse.js";

export default async function configureVueRouter() {
  let routerIndex = `
        import { createWebHistory, createRouter } from "vue-router";
        import { routes } from "./routes.js";
        export const router = createRouter({
        history: createWebHistory(),
        routes,
        });
    `;

  let routesFile = `
        const modules = import.meta.glob("/src/pages/**/*.vue", {
            eager: true,
        });

        const layouts = import.meta.glob("/src/layouts/*.vue", {
            eager: true,
        });

        const layoutMap = Object.fromEntries(
            Object.entries(layouts).map(([path, module]) => {
                const name = path.replace("/src/layouts/", "").replace(".vue", "");

                return [name, module.default];
            }),
            );

            //Gera as rotas
            function gerarRota(path) {
                let route = path.replace("/src/pages", "").replace(".vue", "");

                route = route.replace(/\\/index$/, "/");
                route = route.replace(/\\[\\.\\.\\.(.*?)\\]/g, ":$1(.*)");
                route = route.replace(/\\[(.*?)\\]/g, ":$1");

                return route.toLowerCase();
            }


            const routes = Object.entries(modules).map(([path, module]) => {
            const component = module.default;

            return {
                path: gerarRota(path),
                component,
                meta: {
                layout: component.layout || "default",
                },
            };
        });

        export { routes, layoutMap };
        `;

  let indexPage = `
        <template>
        <h1>Página Inicial</h1>
        <div>
            Pagina Inicial
        </div>
        </template>
        <script setup>
        </script>
        `;

  let aboutPage = `
        <template>
        <h1>Página Sobre</h1>
        </template>
    `;

  let adminPage = `
        <template>
            <div>
                <h1>Admin Page</h1>
            </div>
        </template>

        <script setup>
        defineOptions({
            layout: 'admin'
        })
        </script>
    `;

  let userPage = `
            <template>
                <div>
                    O id do usuário é {{ $route.params.id }}
                </div>
            </template>

            <<script setup>
            defineOptions({
                layout: 'admin'
            })
            </script>
        `;

  let defaultLayout = `
        <template>
        <div>
            <a href="/">Inicio</a>
            <a href="/about">Sobre</a>
            <a href="admin">Admin</a>
            <slot></slot>
        </div>
        </template>
        `;

  let adminLayout = `
        <template>
        <div>
            <div>
            <a href="/">Inicio</a>
            <a href="/admin/user/25">Usuario id 25</a>
            </div>
            Layout Admin
            <slot></slot>
        </div>
        </template>

        `;

  let appPage = `
        <template>
            <component :is="layout">
                <router-view />
            </component>
        </template>

        <script setup>
            import { useRoute } from 'vue-router'
            import { computed } from 'vue'
            import { layoutMap } from './router/routes' // ajuste o path

            const route = useRoute()

            const layout = computed(() => {
            const name = route.meta.layout || 'default'
            return layoutMap[name] || layoutMap.default
            })
        </script>
        `;

  // criar pastas
  fs.mkdirSync("src/pages/admin", { recursive: true });
  fs.mkdirSync("src/pages/admin/user", { recursive: true });
  fs.mkdirSync("src/layouts", { recursive: true });
  fs.mkdirSync("src/router", { recursive: true });

  // criar layouts
  defaultLayout = await parseContent(defaultLayout);
  fs.writeFileSync("src/layouts/default.vue", defaultLayout);
  adminLayout = await parseContent(adminLayout);
  fs.writeFileSync("src/layouts/admin.vue", adminLayout);

  // criar páginas
  indexPage = await parseContent(indexPage);
  aboutPage = await parseContent(aboutPage);
  adminPage = await parseContent(adminPage);
  userPage = await parseContent(userPage);
  appPage = await parseContent(appPage);
  fs.writeFileSync("src/pages/index.vue", indexPage);
  fs.writeFileSync("src/pages/about.vue", aboutPage);
  fs.writeFileSync("src/pages/admin/index.vue", adminPage);
  fs.writeFileSync("src/pages/admin/user/[id].vue", userPage);
  fs.writeFileSync("src/App.vue", appPage);

  // criar router
  routerIndex = await parseContent(routerIndex, "babel");
  routesFile = await parseContent(routesFile, "babel");

  fs.writeFileSync("src/router/index.js", routerIndex);
  fs.writeFileSync("src/router/routes.js", routesFile);

  // atualizar main

  const mainFile = fs.existsSync("src/main.ts") ? "src/main.ts" : "src/main.js";

  let mainContent = `import { createApp } from 'vue'
        import './style.css'
        import App from './App.vue'
        import { router } from './router'

        const app = createApp(App)
        app.use(router)
        app.mount('#app')
        `;

  mainContent = await parseContent(mainContent, "babel");

  fs.writeFileSync(mainFile, mainContent);
}
