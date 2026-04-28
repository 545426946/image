const { listImages } = require("./lib/image-store");

exports.handler = async (event) => {
  if (event.httpMethod !== "GET") {
    return jsonResponse(405, { error: "Method not allowed" });
  }

  try {
    const images = await listImages();

    images.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    return jsonResponse(200, { images });
  } catch (error) {
    return jsonResponse(500, { error: "Failed to read images", detail: error.message });
  }
};

function jsonResponse(statusCode, data) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8"
    },
    body: JSON.stringify(data)
  };
}
