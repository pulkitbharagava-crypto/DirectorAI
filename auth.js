
// DirectorAI Authentication

const client = window.supabaseClient;

if (!client) {
    console.error("Supabase client not found. Check supabase-config.js");

    window.authReady = Promise.reject(
        new Error("Supabase client not initialized.")
    );
} else {

    // Register a new user
    window.registerUser = async function (email, password) {
        const { data, error } = await client.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: new URL("index.html", window.location.href).href
            }
        });

        if (error) throw error;
        return data;
    };

    // Log in an existing user
    window.loginUser = async function (email, password) {
        const { data, error } = await client.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;
        return data;
    };

    // Log out
    window.logoutUser = async function () {
        const { error } = await client.auth.signOut();

        if (error) throw error;

        window.location.replace("login.html");
    };

    // Get currently authenticated user
    window.getCurrentUser = async function () {
        const { data, error } = await client.auth.getUser();

        if (error) throw error;
        return data.user;
    };

    // Send password reset email
    window.resetPassword = async function (email) {
        const { data, error } = await client.auth.resetPasswordForEmail(
            email,
            {
                redirectTo: new URL("login.html", window.location.href).href
            }
        );

        if (error) throw error;
        return data;
    };

    // Authentication initialization
    window.authReady = client.auth.getSession()
        .then(({ data, error }) => {
            if (error) throw error;
            return data.session;
        });

    // Listen for login/logout/session changes
    client.auth.onAuthStateChange((event, session) => {
        window.currentSession = session;
        window.currentUser = session?.user || null;
    });

    console.log("DirectorAI authentication functions loaded.");
}
