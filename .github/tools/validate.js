'use strict';
const { App } = require('homey-lib');
new App(process.cwd()).validate({ level: 'publish' }).then(() => {
  console.log('Homey publish validation passed');
}).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
