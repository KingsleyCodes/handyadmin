import { useState, useEffect } from 'react';
import Image from 'next/image'; // IMPORTED NEXT/IMAGE

export default function ImageUpload({ onUploadSuccess, type = "image" }) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => { 
      if (preview) URL.revokeObjectURL(preview); 
    };
  }, [preview]);

  const handleFileChange = async (e) => {
    e.persist(); 
    const file = e.target.files?.[0];
    if (!file) return;

    // Local preview logic
    if (type === "image") {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }
    
    setUploading(true);

    try {
      // 1. Get the Signed URL from your API
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          fileType: file.type,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Server rejected upload request');
      }

      const { url, publicUrl } = await res.json();

      // 2. The Direct R2 Upload
      const uploadRes = await fetch(url, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      });

      if (!uploadRes.ok) throw new Error('Cloudflare R2 rejected the file');

      // 3. Success Handshake
      if (onUploadSuccess) {
        onUploadSuccess(publicUrl);
      }
      
    } catch (err) {
      console.error("Upload Error:", err);
      if (err.name !== 'AbortError') {
        alert("Upload failed: " + err.message);
      }
      setPreview(null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 bg-white hover:border-black transition-all">
      <input
        type="file"
        id={`file-upload-${type}`}
        className="hidden"
        accept={type === "video" ? "video/*" : "image/*"}
        onChange={handleFileChange}
        disabled={uploading}
      />
      
      <label 
        htmlFor={`file-upload-${type}`} 
        className={`cursor-pointer block ${uploading ? 'pointer-events-none text-gray-400' : ''}`}
      >
        {preview ? (
          <div className="relative w-24 h-24 mx-auto">
            {/* FIXED: Replaced <img> with Next.js <Image /> */}
            {/* unoptimized is required for local blob preview URLs */}
            <Image 
              src={preview} 
              alt="File preview to be uploaded" 
              fill
              className="rounded-lg object-cover border" 
              unoptimized 
            />
            {uploading && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-lg z-10">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-2 text-center">
            <div className="text-2xl mb-1">
              {uploading ? "⏳" : (type === "video" ? "🎥" : "📸")}
            </div>
            <p className="text-xs font-semibold text-gray-700">
              {uploading ? "Uploading File..." : `Select ${type}`}
            </p>
            {!uploading && <p className="text-[10px] text-gray-400 mt-1">Click to browse</p>}
          </div>
        )}
      </label>
    </div>
  );
}