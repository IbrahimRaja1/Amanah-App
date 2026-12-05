const db = new Dexie('CharityDB');

// Back to simple, unencrypted schema
db.version(5).stores({
  transactions: 'id, type, date, name, createdAt',
  settings: 'key',
  security: 'key'
});

// Clear out the old encryption keys if they exist
db.on('ready', async () => {
  try {
    await db.security.clear();
  } catch (e) {}
});

async function getSetting(key, fallback = null) {
  const row = await db.settings.get(key);
  return row ? row.value : fallback;
}

async function setSetting(key, value) {
  await db.settings.put({ key, value });
}