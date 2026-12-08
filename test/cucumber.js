const common = {
  import: ['test/features/support/**/*.js', 'test/features/steps/**/*.js'],
  paths: ['test/features/**/*.feature'],
  format: ['progress', 'html:reports/cucumber.html'],
};

// npm test
export default common;

// npm run test:headed – shows the browser and slows it down
export const headed = {
  ...common,
  worldParameters: { headed: true },
};
