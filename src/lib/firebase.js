import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getStorage, connectStorageEmulator } from 'firebase/storage'
import { getFunctions } from 'firebase/functions'

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
})

// Auth = Firebase real (necesario para que Supabase valide la firma del token).
export const auth = getAuth(app)
export const storage = getStorage(app)
export const functions = getFunctions(app)

// Solo Storage se emula en dev.
if (import.meta.env.VITE_USE_STORAGE_EMULATOR === 'true') {
  connectStorageEmulator(storage, '127.0.0.1', 9199)
}
