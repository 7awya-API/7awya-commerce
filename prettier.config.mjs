export default {
  printWidth: 100,
  singleQuote: true,
  trailingComma: 'all',
  overrides: [
    {
      files: '*.js',
      options: {
        trailingComma: 'es5',
        useTabs: true,
      },
    },
  ],
};
