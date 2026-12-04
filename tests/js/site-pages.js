// Pages compared by the shared header/footer tests.
module.exports = [
  'front_end/index.html',
  'front_end/tools/index.html',
  ...['job-description-bias-checker','resume-job-match','pay-transparency-checker',
    'headline-about-writer','interview-kit','linkedin-post-writer','resume-builder']
    .map(dir=>`front_end/${dir}/index.html`),
  ...require('./fixtures/templates.json').map(page=>page.page),
  ...require('./fixtures/reading.json').map(page=>page.page),
];
