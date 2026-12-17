import { copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const source = join(root, "node_modules", "three", "examples", "jsm", "libs", "draco");
const destination = join(root, "public", "draco");
const decoderFiles = ["draco_decoder.wasm", "draco_wasm_wrapper.js", "draco_decoder.js"];

await mkdir(destination, { recursive: true });
for (const file of decoderFiles) {
  await copyFile(join(source, file), join(destination, file));
}
await copyFile(join(root, "third_party", "draco", "LICENSE"), join(destination, "LICENSE"));
console.log("Prepared local Draco decoders in public/draco.");
