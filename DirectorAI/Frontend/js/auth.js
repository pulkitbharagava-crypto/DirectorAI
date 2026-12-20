// DirectorAI authentication and page protection.
(() => {
  "use strict";

  // Hide the document immediately; this works whether the script loads in <head> or at the end of <body>.
  document.documentElement.style.visibility = "hidden";

  const client = window.supabaseClient;

  if (!client) {
    console.error("Supabase client not found. Check supabase-config.js");
    document.addEventListener("DOMContentLoaded", () => {
      const page = window.location.pathname.split("/").pop().toLowerCase();
      const isLoginPage = page === "login.html" || page === "";
      if (!isLoginPage) window.location.replace("login.html");
      else document.documentElement.style.visibility = "visible";
    });
    return;
  }

  window.registerUser = async (email, password) => {
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: new URL("index.html", window.location.href).href }
    });
    if (error) throw error;
    return data;
  };

  window.loginUser = async (email, password) => {
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  window.logoutUser = async () => {
    const { error } = await client.auth.signOut();
    if (error) throw error;
    window.location.replace("login.html");
  };

  window.getCurrentUser = async () => {
    const { data, error } = await client.auth.getUser();
    if (error) throw error;
    return data.user;
  };

  window.resetPassword = async (email) => {
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: new URL("login.html", window.location.href).href
    });
    if (error) throw error;
  };

  window.authReady = client.auth.getSession().then(({ data, error }) => {
    if (error) throw error;
    return data.session;
  });

  client.auth.onAuthStateChange((event, session) => {
    window.currentSession = session;
    window.currentUser = session?.user || null;
  });

  // Enforce authentication on the app page and keep signed-in users out of login.
  document.addEventListener("DOMContentLoaded", async () => {
    const page = window.location.pathname.split("/").pop().toLowerCase();
    const isLoginPage = page === "login.html" || page === "";
    try {
      const session = await window.authReady;
      if (!session && !isLoginPage) {
        window.location.replace("login.html");
      } else if (session && isLoginPage) {
        window.location.replace("index.html");
      } else {
        document.documentElement.style.visibility = "visible";
      }
    } catch (error) {
      console.error("Could not verify authentication session:", error);
      if (!isLoginPage) window.location.replace("login.html");
      else document.documentElement.style.visibility = "visible";
    }
  });

  console.log("DirectorAI authentication loaded.");
})();
