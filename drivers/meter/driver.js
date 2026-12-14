'use strict';
const Homey = require('homey');
const { randomUUID } = require('node:crypto');

module.exports = class WaterDriver extends Homey.Driver {
  async onPairListDevices() {
    return [{ name: this.homey.__('meter'), data: { id: randomUUID() } }];
  }
};
