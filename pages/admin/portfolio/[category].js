import { useRouter } from "next/router";
import { useEffect, useState, useCallback } from "react";
import { db } from "@/lib/firebase/config";
import { 
  collection, getDocs, query, where, 
  orderBy, deleteDoc, doc, addDoc, serverTimestamp 
} from "firebase/firestore";
import ProtectedRoute from "@/components/admin/ProtectedRoute";
import ImageUpload from "@/components/ui/ImageUpload";
import { ArrowLeft, Trash2, Plus } from "lucide-react";
import Image from "next/image"; // IMPORTED NEXT/IMAGE

export default function CategoryManagement() {
  const router = useRouter();
  const { category } = router.query;

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({ title: "", description: "", price: "", imageUrl: "", videoUrl: "" });

  const fetchItems = useCallback(async () => {
    if (!category) return;
    setLoading(true);
    try {
      const q = query(
        collection(db, "portfolio"),
        where("category", "==", category),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => { 
    fetchItems(); 
  }, [category, fetchItems]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!newItem.imageUrl) {
        alert("Please upload an image first.");
        return;
    }
    try {
      await addDoc(collection(db, "portfolio"), {
        ...newItem,
        category,
        createdAt: serverTimestamp(),
      });
      setNewItem({ title: "", description: "", price: "", imageUrl: "", videoUrl: "" });
      setShowAddForm(false);
      fetchItems();
    } catch (err) {
      alert("Error saving: " + err.message);
    }
  };

  const handleDelete = async (item) => {
    if (!confirm("Delete this item permanently?")) return;
    try {
      await deleteDoc(doc(db, "portfolio", item.id));
      await fetch("/api/upload/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: item.imageUrl, videoUrl: item.videoUrl }),
      });
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <button onClick={() => router.push('/admin/portfolio')} className="flex items-center text-gray-600 hover:text-black transition">
              <ArrowLeft size={20} className="mr-2" /> Back
            </button>
            <h1 className="text-2xl font-bold capitalize">{category?.replace(/-/g, ' ')}</h1>
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-black text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-800 transition"
            >
              <Plus size={18} /> {showAddForm ? "Cancel" : "Add New"}
            </button>
          </div>

          {/* Add Form Section */}
          {showAddForm && (
            <form onSubmit={handleSave} className="bg-white p-6 rounded-xl shadow-sm border mb-8 animate-in fade-in slide-in-from-top-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  className="border p-3 rounded-lg w-full" 
                  placeholder="Project Title" 
                  value={newItem.title} 
                  onChange={e => setNewItem({...newItem, title: e.target.value})} 
                  required
                />
                <input 
                  className="border p-3 rounded-lg w-full" 
                  placeholder="Price (Optional)" 
                  value={newItem.price} 
                  onChange={e => setNewItem({...newItem, price: e.target.value})} 
                />
                <textarea 
                  className="border p-3 rounded-lg w-full md:col-span-2" 
                  placeholder="Project Description" 
                  rows="3"
                  value={newItem.description} 
                  onChange={e => setNewItem({...newItem, description: e.target.value})}
                />
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Cover Image</label>
                  <ImageUpload onUploadSuccess={(url) => setNewItem({...newItem, imageUrl: url})} type="image" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Project Video (Optional)</label>
                  <ImageUpload onUploadSuccess={(url) => setNewItem({...newItem, videoUrl: url})} type="video" />
                </div>
              </div>
              <button className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition">
                Upload & Save Project
              </button>
            </form>
          )}

          {/* Items List */}
          <div className="grid gap-4">
            {loading ? (
              <p className="text-center py-10">Loading portfolio...</p>
            ) : items.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed">
                <p className="text-gray-400">No items found in this category.</p>
              </div>
            ) : (
              items.map(item => (
                <div key={item.id} className="flex flex-col md:flex-row gap-6 items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100 group">
                  
                  {/* FIXED: Replaced <img> with Next.js <Image /> component */}
                  <div className="relative w-full md:w-32 h-32 overflow-hidden rounded-lg">
                    <Image 
                      src={item.imageUrl} 
                      alt={item.title || "Portfolio image"} 
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 128px"
                    />
                  </div>

                  <div className="flex-1 text-center md:text-left">
                    <h3 className="text-xl font-bold">{item.title}</h3>
                    <p className="text-gray-500 text-sm line-clamp-2">{item.description}</p>
                    <p className="text-blue-600 font-medium mt-1">{item.price}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleDelete(item)} className="p-3 text-red-500 hover:bg-red-50 rounded-full transition">
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}