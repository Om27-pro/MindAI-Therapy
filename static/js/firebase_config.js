// Firebase Globals
let app;
let auth;
let isSignInMode = true; // State tracker: true = Login, false = Sign Up

// Selectors for elements in login.html
const authMessage = document.getElementById('auth-message');
const authButton = document.getElementById('main-auth-btn');
const toggleLink = document.getElementById('toggle-auth');
const titleElement = document.querySelector('h1'); 

// Load backend-injected variables
// NOTE: These variables are printed by the Flask template in login.html
const firebaseConfig = typeof __firebase_config !== "undefined" ? JSON.parse(__firebase_config) : null;
const initialAuthToken = typeof __initial_auth_token !== "undefined" ? __initial_auth_token : null;

// Initialize Firebase
function initializeFirebase() {
    try {
        if (!firebaseConfig) {
            console.error("Firebase configuration is missing or invalid.");
            displayAuthMessage("Firebase configuration error. Cannot connect to service.", true);
            return;
        }

        // Initialize Firebase app and Auth service
        app = firebase.initializeApp(firebaseConfig);
        auth = firebase.auth();

        // Check for existing session token and auto-login if available
        if (initialAuthToken) {
            auth.signInWithCustomToken(initialAuthToken)
                .then(() => {
                    console.log("Signed in with custom token.");
                    redirectToLanding(); // Redirect to the landing page after successful auth
                })
                .catch(error => {
                    console.error("Custom token sign-in failed:", error);
                    // Fallback to anonymous sign-in or manual login if token fails
                    auth.signInAnonymously()
                        .then(() => console.log("Signed in anonymously."))
                        .catch(e => console.error("Anonymous sign-in failed:", e));
                });
        }
    } catch (e) {
        console.error("Error during Firebase initialization:", e);
        displayAuthMessage("Error initializing Firebase. Check console for details.", true);
    }
}

function displayAuthMessage(message, isError) {
    authMessage.textContent = message;
    authMessage.classList.remove('hidden');
    authMessage.classList.toggle('text-red-600', isError);
    authMessage.classList.toggle('text-green-600', !isError);
}

function redirectToLanding() {
    // CRITICAL FIX: Redirects to the Marketing Landing Page (the root route) after successful authentication
    window.location.href = "/"; 
}

// Toggles the UI between Login and Sign Up modes
window.toggleAuthMode = function() {
    isSignInMode = !isSignInMode;
    
    // Changes the button and text based on the mode
    if (isSignInMode) {
        titleElement.textContent = "MindAI Login";
        authButton.textContent = "Log In";
        toggleLink.textContent = "Need an account? Sign Up";
    } else {
        titleElement.textContent = "Create Account";
        authButton.textContent = "Sign Up";
        toggleLink.textContent = "Already have an account? Log In";
    }
    authMessage.classList.add("hidden");
};

// Handles the main Login/Sign Up button click
window.handleAuth = function() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    authMessage.classList.add("hidden");

    if (isSignInMode) {
        // Sign In (Login)
        auth.signInWithEmailAndPassword(email, password)
            .then(() => {
                displayAuthMessage("Login successful. Redirecting...", false);
                redirectToLanding();
            })
            .catch(error => {
                console.error("Login failed:", error);
                displayAuthMessage("Login failed: " + error.message, true);
            });
    } else {
        // Sign Up (Registration)
        auth.createUserWithEmailAndPassword(email, password)
            .then(() => {
                displayAuthMessage("Account created successfully. Redirecting...", false);
                redirectToLanding();
            })
            .catch(error => {
                console.error("Registration failed:", error);
                displayAuthMessage("Registration failed: " + error.message, true);
            });
    }
};

// Handles the Anonymous Login button click
window.signInAnonymouslyAndRedirect = function() {
    auth.signInAnonymously()
        .then(userCredential => {
            // Check if the user object exists after signing in
            if (userCredential.user) {
                console.log("Signed in anonymously. User ID:", userCredential.user.uid);
                redirectToLanding(); // Redirects to the root route / (Landing Page)
            } else {
                displayAuthMessage("Anonymous sign-in failed: User object not received.", true);
            }
        })
        .catch(error => {
            console.error("Anonymous sign-in failed:", error);
            displayAuthMessage("Anonymous sign-in failed: " + error.message, true);
        });
};