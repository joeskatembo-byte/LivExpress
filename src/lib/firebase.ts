import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  getDocs, 
  collection, 
  query, 
  orderBy, 
  limit, 
  serverTimestamp 
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App and services
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export interface DBOrder {
  id: string; // e.g., LX-5982-DKR
  sender_name: string;
  sender_phone: string;
  receiver_name: string;
  receiver_phone: string;
  package_name: string;
  package_type: string;
  source_neighborhood: string;
  destination_neighborhood: string;
  pickup_address: string;
  delivery_address: string;
  payment_method: string;
  cost: number;
  time_estimate: string;
  status: 'Collecte' | 'Transit' | 'Livré';
  progress: number;
  agent_name: string;
  agent_phone: string;
  agent_vehicle: string;
  current_location: string;
  created_at?: any;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Inserts a shipment record into Firestore
 */
export async function createDelivery(order: DBOrder): Promise<{ success: boolean; data?: DBOrder; error?: string }> {
  const path = `deliveries/${order.id}`;
  try {
    const docRef = doc(db, 'deliveries', order.id);
    const orderData = {
      ...order,
      created_at: serverTimestamp() // Relational server-secure timestamp
    };
    await setDoc(docRef, orderData);
    return { success: true, data: order };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return { success: false, error: String(error) };
  }
}

/**
 * Recalls a shipment tracking detail by ID
 */
export async function getDeliveryById(id: string): Promise<DBOrder | null> {
  const cleanId = id.trim().toUpperCase();
  const path = `deliveries/${cleanId}`;
  try {
    const docRef = doc(db, 'deliveries', cleanId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      return null;
    }
    const rawData = docSnap.data();
    // Convert timestamp to Date if needed, otherwise fall back
    const createdDate = rawData.created_at?.toDate ? rawData.created_at.toDate().toLocaleString() : rawData.created_at;
    return {
      ...rawData,
      created_at: createdDate
    } as DBOrder;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

/**
 * Pulls the latest registered courier tasks in Dakar for our live UI panel
 */
export async function getRecentDeliveries(limitNum: number = 6): Promise<DBOrder[]> {
  const path = 'deliveries';
  try {
    const collRef = collection(db, 'deliveries');
    const q = query(collRef, orderBy('created_at', 'desc'), limit(limitNum));
    const querySnapshot = await getDocs(q);
    const list: DBOrder[] = [];
    querySnapshot.forEach((docSnap) => {
      const rawData = docSnap.data();
      const createdDate = rawData.created_at?.toDate ? rawData.created_at.toDate().toLocaleString() : rawData.created_at;
      list.push({
        ...rawData,
        created_at: createdDate
      } as DBOrder);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}
