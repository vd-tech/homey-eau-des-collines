'use strict';
const Homey = require('homey');
const { apply } = require('../../lib/reading');

module.exports = class WaterMeter extends Homey.Device {
  importReading(text) {
    const job = (this.pending || Promise.resolve()).then(() => apply(this, text));
    this.pending = job.catch(() => {});
    return job;
  }

  async onSettings({ newSettings, changedKeys }) {
    if (changedKeys.includes('snapshot') && newSettings.snapshot.trim()) {
      await this.importReading(newSettings.snapshot);
    }
  }
};
