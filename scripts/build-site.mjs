import { copyFile, mkdir } from "node:fs/promises"

const source = new URL("../preview/", import.meta.url)
const output = new URL("../dist/", import.meta.url)

await mkdir(output, { recursive: true })
for (const file of ["index.html", "hero.js"]) {
  await copyFile(new URL(file, source), new URL(file, output))
}
