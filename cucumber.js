module.exports = {
  default: {
    requireModule: ['ts-node/register'],
    require: [
      'src/support/world.ts',
      'src/support/hooks.ts',
      'src/support/mocks/**/*.ts',
      'src/steps/**/*.ts',
    ],
    paths: ['features/**/*.feature'],
    format: [
      'progress-bar',
      'summary',
      'html:reports/cucumber-report.html',
      'json:reports/cucumber-report.json',
    ],
    formatOptions: {
      snippetInterface: 'async-await',
    },
    parallel: 1,
    retry: 0,
  },
};
