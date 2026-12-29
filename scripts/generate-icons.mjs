import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="96" fill="#0d9488"/>
  <text x="256" y="300" font-size="200" text-anchor="middle" fill="white">🏡</text>
</svg>`;

await mkdir("public/icons", { recursive: true });
const buf = Buffer.from(svg);
for (const size of [192, 512]) {
  await sharp(buf).resize(size, size).png().toFile(`public/icons/icon-${size}.png`);
}
await sharp(buf).resize(180, 180).png().toFile("public/apple-touch-icon.png");
console.log("icons ok");