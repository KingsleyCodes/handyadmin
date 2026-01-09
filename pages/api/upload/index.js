import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client } from "../../../lib/cloudflare/r2";

// 1. Config to allow large photography files
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '50mb', 
    },
  },
};

export default async function handler(req, res) {
  // 2. Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const { fileName, fileType } = req.body;

    if (!fileName || !fileType) {
      return res.status(400).json({ message: "Missing file metadata" });
    }

    // 3. Create a unique key (path) for the file in R2
    const timestamp = Date.now();
    const cleanFileName = fileName.replace(/\s+/g, "-").toLowerCase();
    const key = `portfolio/${timestamp}-${cleanFileName}`;

    // 4. Set up the Command for Cloudflare R2
    const command = new PutObjectCommand({
      Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
      Key: key,
      ContentType: fileType,
    });

    // 5. Generate the Presigned URL (This allows the browser to upload safely)
    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

    // 6. Construct the final public URL for your database
    const publicUrl = `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${key}`;

    return res.status(200).json({
      url: signedUrl,
      publicUrl: publicUrl,
      key: key
    });

  } catch (error) {
    console.error("R2 Upload Error:", error);
    return res.status(500).json({ error: "Failed to generate upload URL" });
  }
}