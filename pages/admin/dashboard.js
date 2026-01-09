import { useRouter } from 'next/router';
import ProtectedRoute from '../../components/admin/ProtectedRoute';
// Importing professional icons from React Icons (Heroicons set)
import { 
  HiOutlineHome, 
  HiOutlineColorSwatch, 
  HiOutlineCake, 
  HiOutlineSparkles 
} from 'react-icons/hi';

const categories = [
  { 
    id: 'interior-design', 
    name: 'Interior Design', 
    icon: <HiOutlineColorSwatch className="text-4xl text-indigo-600" />, 
    description: 'Manage home and office styling projects' 
  },
  { 
    id: 'real-estate', 
    name: 'Real Estate', 
    icon: <HiOutlineHome className="text-4xl text-blue-600" />, 
    description: 'Manage property and architectural listings' 
  },
  { 
    id: 'food-services', 
    name: 'Food Services', 
    icon: <HiOutlineCake className="text-4xl text-orange-500" />, 
    description: 'Manage catering and restaurant photography' 
  },
  { 
    id: 'laundry-services', 
    name: 'Laundry Services', 
    icon: <HiOutlineSparkles className="text-4xl text-cyan-500" />, 
    description: 'Manage commercial and home laundry portfolios' 
  },
];

export default function AdminDashboard() {
  const router = useRouter();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-5xl mx-auto">
          <header className="mb-12">
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
              Handy Admin Dashboard
            </h1>
            <p className="text-gray-600 mt-2">Select a category to update your website content.</p>
          </header>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => router.push(`/admin/portfolio/${cat.id}`)}
                className="p-8 bg-white rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left border border-gray-100 group flex flex-col h-full"
              >
                <div className="p-3 bg-gray-50 rounded-2xl w-fit mb-6 group-hover:bg-white transition-colors shadow-inner">
                  {cat.icon}
                </div>
                <h2 className="text-xl font-bold text-gray-800 group-hover:text-black mb-2">
                  {cat.name}
                </h2>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {cat.description}
                </p>
                <div className="mt-auto pt-6 flex items-center text-sm font-bold text-gray-400 group-hover:text-black">
                  Manage Content →
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}