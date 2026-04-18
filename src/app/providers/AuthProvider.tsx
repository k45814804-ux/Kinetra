import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User as FirebaseUser
} from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc
} from "firebase/firestore";
import { auth, db } from "@/core/config/firebase";

export type AppUser = {
  id: string;
  fullName?: string;
  email?: string;
  dateOfBirth?: string;
  role?: "doctor" | "patient";
};

type SignUpInput = {
  fullName: string;
  email: string;
  dateOfBirth: string;
  role: string;
  password: string;
};

export type AuthContextValue = {
  user: AppUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AppUser>;
  signUp: (input: SignUpInput) => Promise<AppUser>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function ensureFirebaseReady() {
  if (!auth) {
    throw new Error("Firebase Auth is not initialized.");
  }

  if (!db) {
    throw new Error("Firestore is not initialized.");
  }

  return { auth, db };
}

async function getUserProfile(uid: string): Promise<AppUser | null> {
  const { db } = ensureFirebaseReady();

  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    return null;
  }

  const data = snap.data() as Record<string, unknown>;

  return {
    id: uid,
    fullName: typeof data.fullName === "string" ? data.fullName : undefined,
    email: typeof data.email === "string" ? data.email : undefined,
    dateOfBirth: typeof data.dateOfBirth === "string" ? data.dateOfBirth : undefined,
    role:
      data.role === "doctor" || data.role === "patient"
        ? data.role
        : undefined
  };
}

function buildAppUser(firebaseUser: FirebaseUser, profile: AppUser | null): AppUser {
  return {
    id: firebaseUser.uid,
    fullName: profile?.fullName,
    email: firebaseUser.email ?? profile?.email,
    dateOfBirth: profile?.dateOfBirth,
    role: profile?.role ?? "doctor"
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { auth } = ensureFirebaseReady();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (!firebaseUser) {
          setUser(null);
          setLoading(false);
          return;
        }

        const profile = await getUserProfile(firebaseUser.uid);
        setUser(buildAppUser(firebaseUser, profile));
      } catch {
        if (firebaseUser) {
          setUser({
            id: firebaseUser.uid,
            email: firebaseUser.email ?? undefined,
            role: "doctor"
          });
        } else {
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  async function signIn(email: string, password: string): Promise<AppUser> {
    const { auth } = ensureFirebaseReady();

    const result = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = result.user;

    const profile = await getUserProfile(firebaseUser.uid);
    const nextUser = buildAppUser(firebaseUser, profile);

    setUser(nextUser);
    return nextUser;
  }

  async function signUp(input: SignUpInput): Promise<AppUser> {
    const { auth, db } = ensureFirebaseReady();

    const result = await createUserWithEmailAndPassword(
      auth,
      input.email,
      input.password
    );

    const firebaseUser = result.user;

    const nextUser: AppUser = {
      id: firebaseUser.uid,
      fullName: input.fullName,
      email: input.email,
      dateOfBirth: input.dateOfBirth,
      role: input.role === "patient" ? "patient" : "doctor"
    };

    await setDoc(doc(db, "users", firebaseUser.uid), {
      fullName: nextUser.fullName,
      email: nextUser.email,
      dateOfBirth: nextUser.dateOfBirth,
      role: nextUser.role,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    setUser(nextUser);
    return nextUser;
  }

  async function logout(): Promise<void> {
    const { auth } = ensureFirebaseReady();
    await signOut(auth);
    setUser(null);
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signIn,
      signUp,
      logout
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}