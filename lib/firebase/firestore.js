import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc,
  query,
  where,
  orderBy 
} from 'firebase/firestore';
import { db } from './config';

// Add portfolio item to Firestore
export const addPortfolioItem = async (category, itemData) => {
  try {
    const docRef = await addDoc(collection(db, 'portfolioItems'), {
      title: itemData.title,
      description: itemData.description,
      price: itemData.price || '',
      images: itemData.images || [],
      category: category,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    return { id: docRef.id, ...itemData };
  } catch (error) {
    console.error('Error adding portfolio item:', error);
    throw error;
  }
};

// Get portfolio items by category
export const getPortfolioItems = async (category) => {
  try {
    const q = query(
      collection(db, 'portfolioItems'),
      where('category', '==', category),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const items = [];
    
    querySnapshot.forEach((doc) => {
      items.push({ 
        id: doc.id, 
        title: doc.data().title,
        description: doc.data().description,
        price: doc.data().price,
        images: doc.data().images || [],
        category: doc.data().category,
        createdAt: doc.data().createdAt
      });
    });
    
    return items;
  } catch (error) {
    console.error('Error getting portfolio items:', error);
    return [];
  }
};

// Delete portfolio item
export const deletePortfolioItem = async (itemId) => {
  try {
    await deleteDoc(doc(db, 'portfolioItems', itemId));
  } catch (error) {
    console.error('Error deleting portfolio item:', error);
    throw error;
  }
};

// Get all portfolio items count by category
export const getPortfolioCounts = async () => {
  try {
    const counts = {
      'real-estate': 0,
      'interior-decor': 0,
      'food-services': 0,
      'dry-cleaning': 0
    };

    const categories = Object.keys(counts);
    
    for (const category of categories) {
      const q = query(
        collection(db, 'portfolioItems'),
        where('category', '==', category)
      );
      
      const querySnapshot = await getDocs(q);
      counts[category] = querySnapshot.size;
    }
    
    return counts;
  } catch (error) {
    console.error('Error getting portfolio counts:', error);
    return {};
  }
};