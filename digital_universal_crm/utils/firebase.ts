import firebase from "firebase/compat/app";
import "firebase/compat/firestore";

/**
 * Firebase initialization
 * Replace with your actual Firebase config
 */
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-auth-domain",
  projectId: "your-project-id",
  // ... other config
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export default firebase;

