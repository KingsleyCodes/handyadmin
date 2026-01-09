import { useState, useCallback } from "react";
import { db } from "../../lib/firebase/config"; // Points to your config file
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import ImageUpload from "../ui/ImageUpload";
import Image from "next/image"; // IMPORTED NEXT/IMAGE

export default function PortfolioForm({ category, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    imageUrl: "",
    videoUrl: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.imageUrl) {
      alert("Please upload an image first");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, "portfolio"), {
        ...formData,
        category: category,
        createdAt: serverTimestamp(),
      });

      // Reset form
      setFormData({
        title: "",
        description: "",
        price: "",
        imageUrl: "",
        videoUrl: "",
      });

      if (onSuccess) onSuccess();
      alert("Project added successfully!");
    } catch (error) {
      console.error("Error adding project:", error);
      alert("Failed to add project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-semibold text-gray-700">Project Title</label>
          <input
            required
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-black outline-none"
            placeholder="e.g. Modern Kitchen Design"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-semibold text-gray-700">Price / Budget (Optional)</label>
          <input
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-black outline-none"
            placeholder="e.g. ₦250,000"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
          />
        </div>

        <div className="md:col-span-2 space-y-1">
          <label className="text-sm font-semibold text-gray-700">Description</label>
          <textarea
            required
            className="border p-3 rounded-lg w-full focus:ring-2 focus:ring-black outline-none"
            placeholder="Describe the work done..."
            rows="3"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Cover Image</label>
          <ImageUpload 
            type="image" 
            onUploadSuccess={(url) => setFormData({ ...formData, imageUrl: url })} 
          />
          {formData.imageUrl && (
            <div className="mt-2">
              <p className="text-xs text-gray-500 mb-1">Preview:</p>
              {/* FIXED: Replaced <img> with Next.js <Image /> */}
              <div className="relative w-full h-40 rounded-lg overflow-hidden border">
                <Image
                  src={formData.imageUrl}
                  alt="Uploaded preview"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 400px"
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Video Link (Optional)</label>
          <ImageUpload 
            type="video" 
            onUploadSuccess={(url) => setFormData({ ...formData, videoUrl: url })} 
          />
          {formData.videoUrl && (
            <p className="text-xs text-green-600 font-medium">✓ Video uploaded successfully</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className={`w-full py-4 rounded-lg font-bold text-white transition-all ${
          loading ? "bg-gray-400 cursor-not-allowed" : "bg-black hover:bg-gray-800"
        }`}
      >
        {loading ? "Saving to Portfolio..." : "Publish Project"}
      </button>
    </form>
  );
}