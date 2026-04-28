const { saveImage } = require("./lib/image-store");

const MAX_IMAGE_BYTES = 6 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif"
]);

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  try {
    const payload = JSON.parse(event.body || "{}");
    const { name, type, dataUrl } = payload;

    if (!name || !type || !dataUrl) {
      return jsonResponse(400, { error: "Missing required fields" });
    }

    if (!ALLOWED_TYPES.has(type)) {
      return jsonResponse(400, { error: "Unsupported image format" });
    }

    if (!dataUrl.startsWith("data:")) {
      return jsonResponse(400, { error: "Invalid image data" });
    }

    const estimatedBytes = Math.ceil((dataUrl.length * 3) / 4);
    if (estimatedBytes > MAX_IMAGE_BYTES * 1.4) {
      return jsonResponse(400, { error: "Image file is too large" });
    }

    const imageId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const record = {
      id: imageId,
      name: sanitizeName(name),
      type,
      dataUrl,
      uploadedAt: new Date().toISOString()
    };

    await saveImage(record);
    return jsonResponse(200, { ok: true, image: record });
  } catch (error) {
    return jsonResponse(500, { error: "Upload failed", detail: error.message });
  }
};

function sanitizeName(name) {
  return String(name).replace(/[^\w.\-()\u4e00-\u9fa5]/g, "_").slice(0, 80);
}

function jsonResponse(statusCode, data) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8"
    },
    body: JSON.stringify(data)
  };
}
