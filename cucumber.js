const common = {
  import: ['features/support/**/*.js', 'features/steps/**/*.js'],
  paths: ['features/**/*.feature'],
  format: ['progress', 'html:reports/cucumber.html'],
};

// npm test
export default common;

// npm run test:headed – shows the browser and slows it down
export const headed = {
  ...common,
  worldParameters: { headed: true },
};
