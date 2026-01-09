import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

// 1. Initialize S3 client for Cloudflare R2
// We export this specifically so your API routes can use it for Signed URLs
export const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
  },
});

// 2. Upload image to Cloudflare R2
export const uploadToR2 = async (file, category, itemId) => {
  try {
    const fileExtension = file.name.split('.').pop();
    const fileName = `${category}/${itemId}/${Date.now()}.${fileExtension}`;
    
    const params = {
      Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
      Key: fileName,
      Body: file,
      ContentType: file.type,
    };

    // Updated to use s3Client
    await s3Client.send(new PutObjectCommand(params));
    
    // Return public URL (Ensure your bucket is set to 'Public' in Cloudflare dashboard)
    return `https://pub-${process.env.CLOUDFLARE_R2_BUCKET_NAME}.${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.dev/${fileName}`;
  } catch (error) {
    console.error('Error uploading to R2:', error);
    throw error;
  }
};

// 3. Delete image from Cloudflare R2
export const deleteFromR2 = async (imageUrl) => {
  try {
    // Extract key from URL
    // This splits the URL and takes everything after the domain
    const urlParts = imageUrl.split('/');
    const key = urlParts.slice(3).join('/'); 
    
    const params = {
      Bucket: process.env.CLOUDFLARE_R2_BUCKET_NAME,
      Key: key,
    };

    // Updated to use s3Client
    await s3Client.send(new DeleteObjectCommand(params));
  } catch (error) {
    console.error('Error deleting from R2:', error);
    throw error;
  }
};

// 4. Upload multiple images
export const uploadMultipleToR2 = async (files, category, itemId) => {
  const uploadPromises = files.map(file => uploadToR2(file, category, itemId));
  const imageUrls = await Promise.all(uploadPromises);
  return imageUrls;
};

// 5. Delete multiple images
export const deleteMultipleFromR2 = async (imageUrls) => {
  const deletePromises = imageUrls.map(url => deleteFromR2(url));
  await Promise.all(deletePromises);
};