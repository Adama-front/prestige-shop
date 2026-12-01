import { ensureAdminApi } from "@/infrastructure/admin/adminAuth";
import { apiError } from "@/infrastructure/api/responses";
import { uploadProductImage } from "@/infrastructure/storage/cloudinary";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_FILES = 3;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo
const MAX_REQUEST_SIZE_BYTES = MAX_FILES * MAX_FILE_SIZE_BYTES + 256 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif"
]);

class RequestBodyTooLargeError extends Error {}

async function readBoundedBody(request: Request) {
  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_REQUEST_SIZE_BYTES) {
    throw new RequestBodyTooLargeError();
  }

  if (!request.body) return Buffer.alloc(0);

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_REQUEST_SIZE_BYTES) {
        void reader.cancel().catch(() => undefined);
        throw new RequestBodyTooLargeError();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)), totalBytes);
}

function hasValidImageSignature(type: string, buffer: Buffer) {
  if (type === "image/jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (type === "image/png") {
    return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (type === "image/webp") {
    return buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  }
  if (type === "image/gif") {
    const signature = buffer.toString("ascii", 0, 6);
    return signature === "GIF87a" || signature === "GIF89a";
  }
  if (type === "image/avif") {
    const brand = buffer.toString("ascii", 8, 12);
    return buffer.toString("ascii", 4, 8) === "ftyp" && (brand === "avif" || brand === "avis");
  }
  return false;
}

export async function POST(request: Request) {
  try {
    const { error } = await ensureAdminApi();
    if (error) return error;

    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().startsWith("multipart/form-data;")) {
      return apiError("validation_error", "Le formulaire d’images est invalide.", 422);
    }

    const boundedBody = await readBoundedBody(request);
    let formData: FormData;
    try {
      formData = await new Response(boundedBody, {
        headers: { "content-type": contentType }
      }).formData();
    } catch {
      return apiError("validation_error", "Le formulaire d’images est invalide.", 422);
    }
    const rawFiles = formData.getAll("files");
    const files = rawFiles.filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (files.length === 0) {
      return apiError("validation_error", "Aucun fichier image sélectionné.", 422);
    }

    if (files.length > MAX_FILES) {
      return apiError(
        "validation_error",
        `Vous pouvez envoyer au maximum ${MAX_FILES} images à la fois.`,
        422
      );
    }

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return apiError(
          "validation_error",
          "Format non supporté. Utilisez JPG, PNG, WebP, AVIF ou GIF.",
          422
        );
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        return apiError(
          "validation_error",
          "Une image dépasse la taille maximale de 5 Mo.",
          422
        );
      }
    }

    const fileBuffers = await Promise.all(
      files.map(async (file) => ({
        file,
        buffer: Buffer.from(await file.arrayBuffer())
      }))
    );
    const invalidFile = fileBuffers.find(
      ({ file, buffer }) => !hasValidImageSignature(file.type, buffer)
    );
    if (invalidFile) {
      return apiError(
        "validation_error",
        "Le contenu d’une image ne correspond pas à son format déclaré.",
        422
      );
    }

    const urls = await Promise.all(
      fileBuffers.map(({ buffer }) => uploadProductImage(buffer))
    );

    return NextResponse.json({ data: { urls } }, { status: 201 });
  } catch (err) {
    if (err instanceof RequestBodyTooLargeError) {
      return apiError("payload_too_large", "Le formulaire dépasse la limite de 15 Mo.", 413);
    }
    console.error("POST /api/v1/admin/upload failed", err);
    return apiError(
      "service_unavailable",
      "Impossible d'envoyer les images vers Cloudinary.",
      503
    );
  }
}
