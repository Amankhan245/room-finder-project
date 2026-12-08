const app = require('../server');
const { connectDB } = require('../config/db');
const { seedDatabase } = require('../utils/seedData');

let ready;

async function prepareBackend() {
  if (!ready) {
    ready = (async () => {
      await connectDB();
      await seedDatabase();
    })();
  }
  await ready;
}

module.exports = async (req, res) => {
  await prepareBackend();
  return app(req, res);
};
