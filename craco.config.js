module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      const eslintPlugin = webpackConfig.plugins.find(
        (p) => p?.constructor?.name === "ESLintWebpackPlugin",
      );
      if (eslintPlugin?.options) {
        // Avoid stale ESLint results in `npm start` after file fixes
        eslintPlugin.options.cache = false;
      }
      // @reown/* and similar packages ship source maps pointing at unpublished .ts paths
      webpackConfig.ignoreWarnings = [
        ...(webpackConfig.ignoreWarnings || []),
        /Failed to parse source map/,
      ];
      return webpackConfig;
    },
  },
};
