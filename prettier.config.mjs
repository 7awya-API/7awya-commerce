export default {
  printWidth: 100,
  singleQuote: true,
  trailingComma: 'all',
  overrides: [
    {
      files: '*.js',
      options: {
        printWidth: 80,
        trailingComma: 'es5',
        useTabs: true,
      },
    },
    {
      files: 'wp-content/themes/gt-marketplace-theme/assets/js/communications.js',
      options: {
        printWidth: 80,
        trailingComma: 'es5',
        useTabs: true,
      },
    },
  ],
};
