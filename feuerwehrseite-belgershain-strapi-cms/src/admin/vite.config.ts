import { mergeConfig, type UserConfig } from 'vite';

export default (config: UserConfig) => {
  // Important: always return the modified config
  return mergeConfig(config, {
    resolve: {
      alias: {
        '@': '/src',
      },
    },
    test: {
      watch: false,
      coverage: {
        provider: 'v8',
        reporter: ['text', 'html', 'lcov'],
        reportOnFailure: true,

        all: true,

        thresholds: {
          branches: 90,
          functions: 90,
        },
      }
    }
  });
};
