import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { config } from './index';

initializeApp({ credential: cert(config.firebase) });

export const firestore = getFirestore();
