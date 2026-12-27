// DirectorAI authentication and protected workspace routing
const client = window.supabaseClient;
const pageName = window.location.pathname.split("/").pop().toLowerCase();
const isWorkspace = pageName === "workspace.html";
const isLogin = pageName === "login.html";
if (isWorkspace) document.documentElement.style.visibility = "hidden";

if (!client) {
  console.error("Supabase client not found. Check supabase-config.js");
  window.authReady = Promise.reject(new Error("Supabase client not initialized."));
} else {
  window.registerUser = async (email, password, captchaToken) => {
    const { data, error } = await client.auth.signUp({
      email, password,
      options: { captchaToken, emailRedirectTo: new URL("workspace.html", window.location.href).href }
    });
    if (error) throw error;
    return data;
  };
  window.loginGuest = async (captchaToken) => {
    const { data, error } = await client.auth.signInAnonymously({ options: { captchaToken } });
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
  window.getAccessToken = async () => {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (!data.session?.access_token) throw new Error('Session expired. Please sign in again.');
    return data.session.access_token;
  };
  window.getCurrentUser = async () => {
    const { data, error } = await client.auth.getUser();
    if (error) throw error;
    return data.user;
  };
  window.resetPassword = async (email, captchaToken) => {
    const { data, error } = await client.auth.resetPasswordForEmail(email, {
      captchaToken, redirectTo: new URL("login.html", window.location.href).href
    });
    if (error) throw error;
    return data;
  };

  window.authReady = client.auth.getSession().then(({ data, error }) => {
    if (error) throw error;
    const session = data.session;
    window.currentSession = session;
    window.currentUser = session?.user || null;
    if (isWorkspace && !session) {
      window.location.replace("login.html");
      return null;
    }
    if (isLogin && session) {
      window.location.replace("workspace.html");
      return session;
    }
    if (isWorkspace) document.documentElement.style.visibility = "visible";
    return session;
  });

  client.auth.onAuthStateChange((event, session) => {
    window.currentSession = session;
    window.currentUser = session?.user || null;
    if (event === "SIGNED_OUT" && isWorkspace) window.location.replace("login.html");
  });
}
