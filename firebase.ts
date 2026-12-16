import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
const e = import.meta.env;
const app = initializeApp({ apiKey: e.VITE_API_KEY, authDomain: e.VITE_AUTH_DOMAIN, projectId: e.VITE_PROJECT_ID, appId: e.VITE_APP_ID });
export const auth = getAuth(app);
export const db = getFirestore(app);
