import React, { useContext } from "react";
import { AuthContext } from "./AuthContext";

/**
 * Example: Using AuthContext
 * 
 * Demonstrates:
 * - Accessing auth state
 * - Using auth methods
 * - Handling loading states
 */
function LoginForm() {
  const {
    isAuthenticated,
    isInitialized,
    user,
    signInWithEmailAndPassword,
    signInWithGoogle,
    logout,
  } = useContext(AuthContext);

  const handleEmailLogin = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(email, password);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Google login failed:", error);
    }
  };

  if (!isInitialized) {
    return <div>Loading...</div>;
  }

  if (isAuthenticated) {
    return (
      <div>
        <p>Welcome, {user?.full_name}!</p>
        <p>Role: {user?.role}</p>
        <button onClick={logout}>Logout</button>
      </div>
    );
  }

  return (
    <div>
      <h2>Login</h2>
      <button onClick={() => handleEmailLogin("user@example.com", "password")}>
        Email Login
      </button>
      <button onClick={handleGoogleLogin}>Google Login</button>
    </div>
  );
}

export default LoginForm;

