import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";

const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
  },
});

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });

  try {
    const { imageUrl, videoUrl } = req.body;
    const urlsToDelete = [imageUrl, videoUrl].filter(Boolean); // Only process URLs that exist

    for (const url of urlsToDelete) {
      // 💡 Better Way: Extract the key by looking for the 'portfolio/' prefix
      // This is much safer than counting slashes
      const urlParts = url.split("portfolio/");
      if (urlParts.length < 2) continue; 
      
      const key = `portfolio/${urlParts[1]}`;

      await r2Client.send(
        new DeleteObjectCommand({
          Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
          Key: key,
        })
      );
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("R2 Delete Error:", error);
    return res.status(500).json({ message: "Delete failed", error: error.message });
  }
}