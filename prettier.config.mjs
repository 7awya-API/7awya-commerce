export default {
  printWidth: 100,
  singleQuote: true,
  trailingComma: 'all',
  overrides: [
    {
      files: 'wp-content/**/*.js',
      options: {
        printWidth: 80,
        trailingComma: 'es5',
        useTabs: true,
      },
    },
  ],
};
