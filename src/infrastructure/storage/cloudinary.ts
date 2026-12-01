import { v2 as cloudinary } from "cloudinary";

let isConfigured = false;

function ensureCloudinaryConfigured() {
  if (isConfigured) return;

  const url = process.env.CLOUDINARY_URL;
  if (url) {
    const parsed = new URL(url);
    cloudinary.config({
      cloud_name: parsed.hostname,
      api_key: decodeURIComponent(parsed.username),
      api_secret: decodeURIComponent(parsed.password),
      secure: true
    });
    isConfigured = true;
    return;
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Configuration Cloudinary manquante (CLOUDINARY_URL).");
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true
  });
  isConfigured = true;
}

export async function uploadProductImage(buffer: Buffer): Promise<string> {
  ensureCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "prestigeshop/products",
        resource_type: "image",
        unique_filename: true,
        transformation: [{ quality: "auto", fetch_format: "auto" }]
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(error ?? new Error("Échec de l'upload vers Cloudinary."));
          return;
        }
        resolve(result.secure_url);
      }
    );

    stream.end(buffer);
  });
}
