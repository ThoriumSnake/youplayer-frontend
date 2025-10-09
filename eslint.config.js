import globals from "globals";
import pluginJs from "@eslint/js";
import pluginVue from "eslint-plugin-vue";

export default [
    pluginJs.configs.recommended,
    ...pluginVue.configs["flat/essential"],
    { files: ["**/*.{js,mjs,cjs,vue}"] },
    {
        languageOptions: {
            globals: {
                ...globals.browser,
                YT: "readonly",
            },
        },
    },
    { rules: { "no-unused-vars": "warn", "vue/multi-word-component-names": "off" } },
];
