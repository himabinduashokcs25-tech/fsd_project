const { MongoClient } = require('mongodb');
const { rooms, alerts, departments, readings, dashboardMetrics } = require('../data/demoData');

let client;
let database;

function isMongoEnabled() {
  return Boolean(process.env.MONGO_URI);
}

async function initializeMongo() {
  if (!isMongoEnabled()) {
    console.log('MongoDB: MONGO_URI not set; using local in-memory store.');
    return false;
  }

  client = new MongoClient(process.env.MONGO_URI);
  await client.connect();
  database = client.db(process.env.MONGO_DB_NAME || 'powershare');

  await loadCollection('rooms', rooms);
  await loadCollection('alerts', alerts);
  await loadCollection('departments', departments);
  await loadCollection('readings', readings);

  const metrics = await database.collection('dashboard_metrics').findOne({ _id: 'current' });
  if (metrics) {
    delete metrics._id;
    Object.assign(dashboardMetrics, metrics);
  } else {
    await persistData();
  }

  console.log(`MongoDB: connected to ${database.databaseName}.`);
  return true;
}

async function loadCollection(name, target) {
  const documents = await database.collection(name).find({}).toArray();
  if (!documents.length) {
    await replaceCollection(name, target);
    return;
  }

  target.splice(0, target.length, ...documents.map(({ _id, ...document }) => ({
    ...document,
    id: document.id || _id
  })));
}

async function replaceCollection(name, documents) {
  const collection = database.collection(name);
  await collection.deleteMany({});
  if (documents.length) {
    await collection.insertMany(documents.map((document) => ({
      ...document,
      _id: document.id
    })));
  }
}

async function persistData() {
  if (!database) return;
  await Promise.all([
    replaceCollection('rooms', rooms),
    replaceCollection('alerts', alerts),
    replaceCollection('departments', departments),
    replaceCollection('readings', readings),
    database.collection('dashboard_metrics').replaceOne(
      { _id: 'current' },
      { _id: 'current', ...dashboardMetrics },
      { upsert: true }
    )
  ]);
}

function mongoStatus() {
  return {
    configured: isMongoEnabled(),
    connected: Boolean(database),
    database: database?.databaseName || null
  };
}

module.exports = { initializeMongo, persistData, mongoStatus };
