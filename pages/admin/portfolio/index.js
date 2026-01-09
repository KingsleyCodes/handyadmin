import { useRouter } from 'next/router';

export default function PortfolioManagement() {
  const router = useRouter();
  
  const categories = [
    {
      name: 'Real Estate',
      slug: 'real-estate',
      icon: '🏠',
      description: 'Manage property listings and real estate projects',
      count: 0
    },
    {
      name: 'Interior Design',
      slug: 'interior-design', 
      icon: '🎨',
      description: 'Manage interior design projects and decor work',
      count: 0
    },
    {
      name: 'Food Services',
      slug: 'food-services',
      icon: '🍽️',
      description: 'Manage food dishes and catering services',
      count: 0
    },
    {
      name: 'Laundry Services',
      slug: 'laundry-services',
      icon: '🧼',
      description: 'Manage cleaning services and special care items',
      count: 0
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button 
                onClick={() => router.push('/dashboard')}
                className="mr-4 text-gray-500 hover:text-gray-700 transition-colors"
              >
                ← Back
              </button>
              <h1 className="text-xl font-semibold text-gray-900">Portfolio Management</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Business Categories</h2>
          <p className="text-gray-600">Select a category to manage portfolio items</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((category) => (
            <div
              key={category.slug}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 cursor-pointer hover:shadow-md transition-shadow duration-200"
              onClick={() => router.push(`/admin/portfolio/${category.slug}`)}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <span className="text-2xl mr-3" role="img" aria-label={category.name}>{category.icon}</span>
                  <h3 className="text-lg font-semibold text-gray-800">{category.name}</h3>
                </div>
                <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-sm">
                  {category.count} items
                </span>
              </div>
              <p className="text-gray-600 mb-4">{category.description}</p>
              <div className="flex space-x-3">
                {/* Updated the Add New button with correct JSX comment and propagation fix */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/admin/portfolio/${category.slug}?action=add`);
                  }}
                  className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
                >
                  Add New
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/admin/portfolio/${category.slug}`);
                  }}
                  className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                >
                  View All
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}