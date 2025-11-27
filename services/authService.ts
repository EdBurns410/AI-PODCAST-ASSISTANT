import type { UserProfile, UserCredentials, CurrentUser, OnboardingData } from '../types';
// Note: The supabase client is imported to show how it *would* be used.
// In this demo, we'll mock its behavior with localStorage.
import { supabase } from './supabaseClient';

// --- MOCK DATABASE (using localStorage) ---
// This section simulates a backend database using the browser's localStorage.
// In a real application, you would remove this and use Supabase calls directly.

const USERS_KEY = 'orbit-users';
const CURRENT_USER_KEY = 'orbit-current-user';
const getProfileKey = (email: string) => `orbit-profile-${email}`;

const getMockUsers = (): UserCredentials[] => {
    try {
        return JSON.parse(window.localStorage.getItem(USERS_KEY) || '[]');
    } catch {
        return [];
    }
};

const saveMockUsers = (users: UserCredentials[]) => {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// --- AUTH SERVICE ---

const authService = {
    /**
     * Signs up a new user.
     * In a real app, this would call `supabase.auth.signUp`.
     */
    async signUp(credentials: { email: string; pass: string }, onboardingData: OnboardingData)
        : Promise<{ user: CurrentUser | null, error: string | null }> {
        
        await new Promise(res => setTimeout(res, 500)); // Simulate network delay

        const users = getMockUsers();
        if (users.find(u => u.email === credentials.email)) {
            return { user: null, error: 'An account with this email already exists.' };
        }

        const newUser: UserCredentials = { name: onboardingData.name, ...credentials };
        saveMockUsers([...users, newUser]);
        
        const sessionUser = { name: newUser.name, email: newUser.email };
        window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));
        
        return { user: sessionUser, error: null };
    },

    /**
     * Logs in a user.
     * In a real app, this would call `supabase.auth.signInWithPassword`.
     */
    async login(credentials: { email: string; pass: string })
        : Promise<{ user: CurrentUser | null, error: string | null }> {
        
        await new Promise(res => setTimeout(res, 500)); // Simulate network delay

        const users = getMockUsers();
        const user = users.find(u => u.email === credentials.email);

        if (user && user.pass === credentials.pass) {
            const sessionUser = { name: user.name, email: user.email };
            window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));
            return { user: sessionUser, error: null };
        }

        return { user: null, error: 'Invalid email or password.' };
    },

    /**
     * Logs out the current user.
     * In a real app, this would call `supabase.auth.signOut`.
     */
    async logout(): Promise<void> {
        window.localStorage.removeItem(CURRENT_USER_KEY);
        // In a real app with Supabase, you might not need to remove profile keys manually.
        // For the mock, we clean up everything.
        Object.keys(window.localStorage).forEach(key => {
            if (key.startsWith('orbit-profile-')) {
                window.localStorage.removeItem(key);
            }
        });
        return Promise.resolve();
    },

    /**
     * Gets the current user session.
     * In a real app, this would call `supabase.auth.getSession`.
     */
    getCurrentUser(): CurrentUser | null {
        try {
            return JSON.parse(window.localStorage.getItem(CURRENT_USER_KEY) || 'null');
        } catch {
            return null;
        }
    },

    /**
     * Creates a new user profile.
     * In a real app, this would insert a row into your 'profiles' table.
     */
    async createUserProfile(profile: UserProfile): Promise<void> {
        window.localStorage.setItem(getProfileKey(profile.email), JSON.stringify(profile));
        return Promise.resolve();
    },

    /**
     * Retrieves a user's profile.
     * In a real app, this would query your 'profiles' table.
     * `const { data, error } = await supabase.from('profiles').select('*').eq('email', email).single()`
     */
    async getUserProfile(email: string): Promise<UserProfile | null> {
        try {
            return JSON.parse(window.localStorage.getItem(getProfileKey(email)) || 'null');
        } catch {
            return null;
        }
    },

    /**
     * Updates a user's profile.
     * In a real app, this would update a row in your 'profiles' table.
     * `const { data, error } = await supabase.from('profiles').update(newProfileData).eq('email', email)`
     */
    async updateUserProfile(email: string, updater: UserProfile | ((prevState: UserProfile) => UserProfile | null)): Promise<void> {
        const currentProfile = await this.getUserProfile(email);
        if (!currentProfile) return;

        const newProfile = typeof updater === 'function' ? updater(currentProfile) : updater;

        if (newProfile) {
             window.localStorage.setItem(getProfileKey(email), JSON.stringify(newProfile));
        }
        return Promise.resolve();
    }
};

export default authService;