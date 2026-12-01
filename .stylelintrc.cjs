module.exports = {
  extends: ["stylelint-config-standard-scss"],
  plugins: ["@stylistic/stylelint-plugin"],
  customSyntax: "postcss-scss",
  rules: {
    "selector-class-pattern": null,
    "scss/dollar-variable-pattern": null,
    "no-descending-specificity": null,
    "font-family-name-quotes": null,
    "@stylistic/indentation": "tab",
  },
};
