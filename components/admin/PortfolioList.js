import { useEffect, useState, useCallback } from "react";
import { db } from "../../lib/firebase"; // Matches your file location
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import Image from "next/image"; // IMPORTED NEXT/IMAGE TO FIX WARNING

export default function PortfolioList({ category }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Wrapped in useCallback to satisfy the dependency requirement for useEffect
  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const q = query(
        collection(db, "portfolio"),
        where("category", "==", category),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setItems(data);
    } catch (error) {
      console.error("Error fetching portfolio:", error);
    } finally {
      setLoading(false);
    }
  }, [category]);

  const handleDelete = async (item) => {
    const confirmDelete = confirm(
      "Are you sure you want to delete this item?"
    );
    if (!confirmDelete) return;

    try {
      // Delete Firestore record
      await deleteDoc(doc(db, "portfolio", item.id));

      // Delete image from R2
      if (item.imageUrl) {
        await fetch("/api/upload/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageUrl: item.imageUrl }),
        });
      }

      // Refresh list
      fetchItems();
    } catch (error) {
      console.error("Error deleting item:", error);
      alert("Failed to delete item");
    }
  };

  useEffect(() => {
    if (category) {
      fetchItems();
    }
  }, [category, fetchItems]); 

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <p className="text-sm text-gray-500 animate-pulse">Loading portfolio items...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-10 border-2 border-dashed border-gray-200 rounded-lg">
        <p className="text-sm text-gray-500">No portfolio items found for this category.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex gap-4 items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100 group transition-all hover:shadow-md"
        >
          {/* FIXED: Replaced <img> with Next.js <Image /> component */}
          <div className="relative w-24 h-24 flex-shrink-0 overflow-hidden rounded-lg bg-gray-50">
            <Image
              src={item.imageUrl}
              alt={item.title || "Portfolio item"}
              fill
              className="object-cover"
              sizes="96px"
              priority={false}
            />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 truncate">{item.title}</h3>
            <p className="text-xs text-blue-600 uppercase font-semibold tracking-wider">
              {item.category?.replace(/-/g, ' ')}
            </p>
            {item.price && (
              <p className="text-sm font-medium text-gray-700 mt-1">{item.price}</p>
            )}
          </div>

          <button
            onClick={() => handleDelete(item)}
            className="px-4 py-2 text-red-600 text-sm font-semibold hover:bg-red-50 rounded-lg transition-colors"
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}