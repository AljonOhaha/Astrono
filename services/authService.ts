import { supabase } from './supabase';

export const authService = {
  async register(email: string, password: string) {
    try {
      console.log('Register attempt:', email);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        console.log('Register error:', error);
        return { error: error.message };
      }

      console.log('User created successfully:', data);
      
      // If email confirmation is enabled, session will be null
      if (!data.session) {
        return { 
          success: true, 
          user: data.user, 
          session: null,
          requiresConfirmation: true 
        };
      }
      
      return { success: true, user: data.user, session: data.session };
    } catch (err) {
      console.log('Register exception:', err);
      return { error: 'Something went wrong.' };
    }
  },

  async login(email: string, password: string) {
    try {
      console.log('Login attempt:', email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.log('Login error:', error);
        return { error: error.message };
      }

      console.log('Login successful:', data);
      return { success: true, user: data.user, session: data.session };
    } catch (err) {
      console.log('Login exception:', err);
      return { error: 'Something went wrong.' };
    }
  },

  async logout() {
    try {
      await supabase.auth.signOut();
      return { success: true };
    } catch (err) {
      console.log('Logout exception:', err);
      return { error: 'Something went wrong.' };
    }
  },

  async getSession() {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        console.log('Get session error:', error);
        return { error: error.message };
      }
      return { success: true, session };
    } catch (err) {
      console.log('Get session exception:', err);
      return { error: 'Something went wrong.' };
    }
  },

  onAuthStateChange(callback: (session: any) => void) {
    return supabase.auth.onAuthStateChange((_event, session) => {
      callback(session);
    });
  },
};