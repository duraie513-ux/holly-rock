import { supabase } from "./supabaseClient";

export const signInWithGoogle = async () => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.origin,
    },
  });

  if (error) {
    console.error("Google Login Error:", error.message);
  }

  return { data, error };
};

export const signOut = async () => {
  return await supabase.auth.signOut();
};