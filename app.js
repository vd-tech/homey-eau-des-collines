'use strict';
const Homey = require('homey');

module.exports = class WaterApp extends Homey.App {
  async onInit() {
    this.homey.flow.getActionCard('import_reading').registerRunListener(
      async ({ device, snapshot }) => {
        await device.importReading(snapshot);
        return true;
      }
    );
  }
};
