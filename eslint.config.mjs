import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // API route handlers follow the project convention of `catch (err: any)`
      // for Mongoose/JWT errors whose shape isn't worth modeling precisely.
      "@typescript-eslint/no-explicit-any": "off",
      // The `mounted` flag set in a no-dependency effect is the intentional
      // SSR/CSR hydration-mismatch guard for auth-conditional UI.
      "react-hooks/set-state-in-effect": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
