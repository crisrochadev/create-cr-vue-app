import sharp from "sharp";
import fs from "fs";
import path from "path";

export default async function generateIcons(pwa = false, urlIcon,rootDir) {
  const input = urlIcon
    ? path.resolve(rootDir, urlIcon) // 👈 usa root original
    : path.resolve(rootDir, "pwa-icon.png");
  const outputDir = "./public/icons";

  if (!fs.existsSync(urlIcon)) {
    console.log("⚠️ Logo não encontrado, usando fallback padrão...");

    urlIcon = "./public/icons";
  }

  if (!fs.existsSync(input)) {
    console.log("⚠️ pwa-icon.png não encontrado, pulando geração de ícones");
    return;
  }

  fs.mkdirSync(outputDir, { recursive: true });

  if (pwa) {
    const sizes = [64, 128, 192, 256, 384, 512];

    for (const size of sizes) {
      await sharp(input)
        .resize(size, size)
        .toFile(`${outputDir}/icon-${size}.png`);
    }
    await sharp(input)
      .resize(512, 512)
      .extend({
        top: 80,
        bottom: 80,
        left: 80,
        right: 80,
        background: { r: 255, g: 255, b: 255, alpha: 1 },
      })
      .toFile(`${outputDir}/icon-512-maskable.png`);
  } else {
    await sharp(input).resize(1024, 1024).toFile(`${outputDir}/icon.png`);
    await sharp(input).resize(32, 32).toFile("./public/favicon.png");
  }
  console.log("✅ Ícones PWA gerados com sucesso!");
}
