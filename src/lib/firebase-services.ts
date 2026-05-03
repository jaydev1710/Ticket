// src/lib/firebase-services.ts
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy,
  getDocs  // Add this import
} from "firebase/firestore";
import { db } from "./firebase";

// --- Generic Service Factory ---
const createService = (collectionName: string) => {
  const collectionRef = collection(db, collectionName);

  return {
    subscribe: (callback: (data: any[]) => void) => {
      const q = query(collectionRef, orderBy("id", "asc"));
      return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          documentId: doc.id,
          ...doc.data()
        }));
        callback(data);
      });
    },
    add: async (data: any) => {
      return await addDoc(collectionRef, data);
    },
    update: async (documentId: string, data: any) => {
      const docRef = doc(db, collectionName, documentId);
      return await updateDoc(docRef, data);
    },
    remove: async (documentId: string) => {
      const docRef = doc(db, collectionName, documentId);
      return await deleteDoc(docRef);
    },
    getAll: async () => {
      const snapshot = await getDocs(collectionRef);
      return snapshot.docs.map(doc => ({
        documentId: doc.id,
        ...doc.data()
      }));
    }
  };
};

export const ticketService = createService("tickets");
export const deviceService = createService("devices");
export const companyService = createService("companies");
export const settingsService = createService("settings");