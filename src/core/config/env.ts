function getEnv(name: string, required = false): string {
  const value = import.meta.env[name];
  if (required && (!value || String(value).trim() === "")) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? "";
}

export const env = {
  firebaseApiKey: getEnv("VITE_FIREBASE_API_KEY"),
  firebaseAuthDomain: getEnv("VITE_FIREBASE_AUTH_DOMAIN"),
  firebaseProjectId: getEnv("VITE_FIREBASE_PROJECT_ID"),
  firebaseStorageBucket: getEnv("VITE_FIREBASE_STORAGE_BUCKET"),
  firebaseMessagingSenderId: getEnv("VITE_FIREBASE_MESSAGING_SENDER_ID"),
  firebaseAppId: getEnv("VITE_FIREBASE_APP_ID")
};

export function isFirebaseConfigured() {
  return Boolean(
    env.firebaseApiKey &&
      env.firebaseAuthDomain &&
      env.firebaseProjectId &&
      env.firebaseStorageBucket &&
      env.firebaseMessagingSenderId &&
      env.firebaseAppId
  );
}
