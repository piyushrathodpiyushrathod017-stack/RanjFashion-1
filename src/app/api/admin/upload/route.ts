export const runtime = "nodejs";

import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { getSession } from "@/lib/session";

const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await getSession();
  if (!session?.user) {
    return json({ error: "Unauthorized" }, 401);
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return json(
      {
        error:
          "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET, or paste an image URL instead.",
      },
      503
    );
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return json({ error: "No file uploaded" }, 400);
  }
  if (!file.type.startsWith("image/")) {
    return json({ error: "Only image files are allowed" }, 400);
  }
  if (file.size > MAX_BYTES) {
    return json({ error: "Image must be 10 MB or smaller" }, 400);
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "ranjfashion/products", resource_type: "image" },
        (error, uploaded) => {
          if (error || !uploaded) reject(error ?? new Error("Upload failed"));
          else resolve(uploaded);
        }
      );
      stream.end(buffer);
    });

    return json({ url: result.secure_url, publicId: result.public_id }, 201);
  } catch (error) {
    return json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      500
    );
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
