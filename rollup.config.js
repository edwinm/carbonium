import { createRequire } from "node:module";
import typescript from "@rollup/plugin-typescript";
import terser from "@rollup/plugin-terser";
import replace from "@rollup/plugin-replace";

const require = createRequire(import.meta.url);
const pkg = require("./package.json");

export default {
  input: "src/carbonium.ts",
  output: [
    {
      file: "dist/bundle.min.js",
      format: "es",
      sourcemap: true,
      plugins: [terser()],
    },
    {
      file: "dist/bundle.js",
      format: "es",
      sourcemap: true,
    },
  ],
  plugins: [
    replace({
      preventAssignment: false,
      __buildVersion__: pkg.version,
    }),
    typescript({ declarationDir: "dist" }),
  ],
};
