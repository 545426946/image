const fs = require("node:fs/promises");
const path = require("node:path");
const { getStore } = require("@netlify/blobs");

const LOCAL_DB_PATH = path.join(process.cwd(), ".data", "gallery-images.json");

function canUseNetlifyBlobs() {
  return Boolean(process.env.NETLIFY_BLOBS_CONTEXT || (process.env.NETLIFY_SITE_ID && process.env.NETLIFY_AUTH_TOKEN));
}

async function saveImage(record) {
  if (canUseNetlifyBlobs()) {
    try {
      const store = getStore("gallery-images");
      await store.setJSON(`image:${record.id}`, record);
      return;
    } catch (error) {
      if (!shouldFallbackToLocal(error)) {
        throw error;
      }
    }
  }
  const db = await readLocalDb();
  db[record.id] = record;
  await writeLocalDb(db);
}

async function listImages() {
  if (canUseNetlifyBlobs()) {
    try {
      const store = getStore("gallery-images");
      const { blobs } = await store.list({ prefix: "image:" });
      const images = [];
      for (const blob of blobs) {
        const record = await store.get(blob.key, { type: "json" });
        if (record && record.dataUrl) {
          images.push(record);
        }
      }
      return images;
    } catch (error) {
      if (!shouldFallbackToLocal(error)) {
        throw error;
      }
    }
  }
  const db = await readLocalDb();
  return Object.values(db);
}

function shouldFallbackToLocal(error) {
  const message = error && error.message ? String(error.message) : "";
  return message.includes("has not been configured to use Netlify Blobs");
}

async function readLocalDb() {
  try {
    const content = await fs.readFile(LOCAL_DB_PATH, "utf8");
    return JSON.parse(content);
  } catch (error) {
    if (error.code === "ENOENT") {
      return {};
    }
    throw error;
  }
}

async function writeLocalDb(db) {
  await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db), "utf8");
}

module.exports = {
  saveImage,
  listImages
};
