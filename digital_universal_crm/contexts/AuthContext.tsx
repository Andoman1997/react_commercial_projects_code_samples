import { FC, ReactNode, createContext, useEffect, useReducer } from "react";
import firebase from "../utils/firebase";
import "firebase/compat/firestore";

/**
 * Firebase Authentication Context with Reducer Pattern
 * 
 * Features:
 * - useReducer for predictable state updates
 * - Automatic auth state synchronization
 * - User profile enrichment from Firestore
 * - Type-safe context API
 */

interface AuthState {
  isInitialized: boolean;
  isAuthenticated: boolean;
  user: any | null;
}

interface AuthContextValue extends AuthState {
  method: "Firebase";
  createUserWithEmailAndPassword: (
    email: string,
    password: string
  ) => Promise<any>;
  signInWithEmailAndPassword: (email: string, password: string) => Promise<any>;
  signInWithGoogle: () => Promise<any>;
  logout: () => Promise<void>;
}

interface AuthProviderProps {
  children: ReactNode;
}

type AuthStateChangedAction = {
  type: "AUTH_STATE_CHANGED";
  payload: {
    isAuthenticated: boolean;
    user: any | null;
  };
};

type Action = AuthStateChangedAction;

const initialAuthState: AuthState = {
  isAuthenticated: false,
  isInitialized: false,
  user: null,
};

/**
 * Reducer for auth state management
 * Ensures predictable state transitions
 */
const reducer = (state: AuthState, action: Action): AuthState => {
  if (action.type === "AUTH_STATE_CHANGED") {
    const { isAuthenticated, user } = action.payload;
    return {
      ...state,
      isAuthenticated,
      isInitialized: true,
      user,
    };
  }
  return state;
};

export const AuthContext = createContext<AuthContextValue>({
  ...initialAuthState,
  method: "Firebase",
  createUserWithEmailAndPassword: () => Promise.resolve(),
  signInWithEmailAndPassword: () => Promise.resolve(),
  signInWithGoogle: () => Promise.resolve(),
  logout: () => Promise.resolve(),
});

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialAuthState);

  /**
   * Enriches Firebase user with additional profile data from Firestore
   * Fetches user profile from staff collection based on Firebase UID
   */
  async function getUserInfo(user: firebase.User) {
    firebase
      .firestore()
      .collection("staff")
      .where("user_uid", "==", user?.uid)
      .get()
      .then((snapshot) => {
        const items = snapshot.docs.map((doc) => ({
          ...doc.data(),
        }));
        
        if (items.length > 0) {
          const profile = items[0];
          dispatch({
            type: "AUTH_STATE_CHANGED",
            payload: {
              isAuthenticated: true,
              user: {
                id: user?.uid,
                company_id: profile?.company_id,
                full_name: profile?.staff_fullName,
                email: profile?.staff_email,
                user_id: profile?.id,
                role: profile?.staff_role,
                superuser: profile?.superuser,
                avatar: profile?.avatar,
              },
            },
          });
        }
      });
  }

  /**
   * Listens to Firebase auth state changes
   * Automatically syncs authentication status
   */
  useEffect(
    () =>
      firebase.auth().onAuthStateChanged(async (user) => {
        if (user) {
          // Dispatch initial state, then enrich with profile data
          dispatch({
            type: "AUTH_STATE_CHANGED",
            payload: {
              isAuthenticated: true,
              user: {
                id: user?.uid,
                company_id: "",
                full_name: "",
                email: "",
                user_id: "",
                role: "",
                superuser: "",
                avatar: "",
              },
            },
          });
          // Enrich with Firestore profile
          getUserInfo(user);
        } else {
          dispatch({
            type: "AUTH_STATE_CHANGED",
            payload: {
              isAuthenticated: false,
              user: null,
            },
          });
        }
      }),
    []
  );

  const signInWithEmailAndPassword = (
    email: string,
    password: string
  ): Promise<any> => firebase.auth().signInWithEmailAndPassword(email, password);

  const signInWithGoogle = (): Promise<any> => {
    const provider = new firebase.auth.GoogleAuthProvider();
    return firebase.auth().signInWithPopup(provider);
  };

  const createUserWithEmailAndPassword = async (
    email: string,
    password: string
  ): Promise<any> =>
    firebase.auth().createUserWithEmailAndPassword(email, password);

  const logout = async (): Promise<void> => {
    await firebase.auth().signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        method: "Firebase",
        createUserWithEmailAndPassword,
        signInWithEmailAndPassword,
        signInWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const AuthConsumer = AuthContext.Consumer;

