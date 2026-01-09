import { useState } from "react";
import ImageUpload from "../ui/ImageUpload";
import { db } from "@/lib/firebase/firestore";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const CATEGORIES = [
  "real-estate",
  "interior-decor",
  "food-services",
  "dry-cleaning",
];

export default function PortfolioForm() {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const itemId = Date.now().toString(); // simple unique id

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !imageUrl) {
      alert("Title and image are required");
      return;
    }

    try {
      setLoading(true);

      await addDoc(collection(db, "portfolio"), {
        title,
        category,
        imageUrl,
        createdAt: serverTimestamp(),
      });

      setSuccess(true);
      setTitle("");
      setImageUrl("");
    } catch (error) {
      console.error("Error saving portfolio item:", error);
      alert("Failed to save item");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Add Portfolio Item</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded px-3 py-2"
            placeholder="Enter title"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Image
          </label>

          <ImageUpload
            category={category}
            itemId={itemId}
            onUpload={(url) => setImageUrl(url)}
          />

          {imageUrl && (
            <img
              src={imageUrl}
              alt="Preview"
              className="mt-3 rounded w-full h-48 object-cover"
            />
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white py-2 rounded hover:bg-gray-800 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Portfolio Item"}
        </button>

        {success && (
          <p className="text-green-600 text-sm mt-2">
            Item saved successfully
          </p>
        )}
      </form>
    </div>
  );
}
