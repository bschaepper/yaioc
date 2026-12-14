"use strict";

const js = require("@eslint/js");
const stylistic = require("@stylistic/eslint-plugin");
const globals = require("globals");

module.exports = [
    { ignores: ["coverage/", "reports/"] },
    js.configs.recommended,
    {
        files: ["**/*.js"],
        languageOptions: {
            sourceType: "commonjs",
            globals: globals.node
        },
        plugins: { "@stylistic": stylistic },
        rules: {
            "complexity": ["error", 5],
            "curly": "error",
            "eqeqeq": "error",
            "max-depth": ["error", 3],
            "max-params": ["error", 5],
            "max-statements": ["error", 10],
            "new-cap": "error",
            "no-bitwise": "error",
            "no-caller": "error",
            "no-extend-native": "error",
            "no-new": "error",
            "no-var": "error",
            "prefer-const": "error",
            "strict": ["error", "global"],
            "@stylistic/eol-last": "error",
            "@stylistic/indent": ["error", 4],
            "@stylistic/max-len": ["error", 120],
            "@stylistic/no-trailing-spaces": "error",
            "@stylistic/quotes": ["error", "double", { avoidEscape: true, allowTemplateLiterals: "always" }],
            "@stylistic/semi": "error"
        }
    },
    {
        files: ["test/**/*.js"],
        languageOptions: { globals: globals.mocha }
    }
];
