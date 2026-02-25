import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type AppRole = Database["public"]["Enums"]["app_role"];

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Database["public"]["Tables"]["profiles"]["Row"] | null;
  roles: AppRole[];
  isAdmin: boolean;
  isArtist: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  profile: null,
  roles: [],
  isAdmin: false,
  isArtist: false,
  loading: true,
  signOut: async () => {},
});

export { AuthContext };

export type { AuthContextType };

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Database["public"]["Tables"]["profiles"]["Row"] | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (error) {
        console.error('AuthContext: Error fetching profile:', error);
        // Try to create profile if it doesn't exist
        const { data: userData } = await supabase.auth.getUser();
        if (userData.user) {
          const displayName = userData.user.user_metadata?.display_name || userData.user.email || 'User';
          const { data: newProfile, error: createError } = await supabase
            .from("profiles")
            .insert({ user_id: userId, display_name: displayName })
            .select()
            .single();

          if (createError) {
            console.error('AuthContext: Error creating profile:', createError);
            setProfile(null);
          } else {
            setProfile(newProfile);
          }
        } else {
          setProfile(null);
        }
      } else if (data) {
        setProfile(data);
      } else {
        // Profile doesn't exist, try to create it
        const { data: userData } = await supabase.auth.getUser();
        if (userData.user) {
          const displayName = userData.user.user_metadata?.display_name || userData.user.email || 'User';
          const { data: newProfile, error: createError } = await supabase
            .from("profiles")
            .insert({ user_id: userId, display_name: displayName })
            .select()
            .single();

          if (createError) {
            console.error('AuthContext: Error creating profile:', createError);
            setProfile(null);
          } else {
            setProfile(newProfile);
          }
        } else {
          setProfile(null);
        }
      }
    } catch (error) {
      console.error('AuthContext: Exception fetching profile:', error);
      setProfile(null);
    }
  };

  const fetchRoles = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);

      if (error) {
        console.error('AuthContext: Error fetching roles:', error);
        setRoles([]);
      } else {
        const roles = data?.map((r) => r.role) || [];
        setRoles(roles);
      }
    } catch (error) {
      console.error('AuthContext: Exception fetching roles:', error);
      setRoles([]);
    }
  };

  useEffect(() => {
    let mounted = true;

    // Fallback: se o Supabase não responder, não ficar travado eternamente
    const fallbackId = setTimeout(() => {
      if (mounted && loading) {
        console.warn("Auth fallback: marcando como não autenticado após espera.");
        setLoading(false);
        setSession(null);
        setUser(null);
        setProfile(null);
        setRoles([]);
      }
    }, 8000);

    const initializeAuth = async () => {
      try {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          async (_event, session) => {
            if (!mounted) return;

            setSession(session);
            setUser(session?.user ?? null);

            if (session?.user) {
              try {
                await Promise.all([
                  fetchProfile(session.user.id),
                  fetchRoles(session.user.id)
                ]);
              } catch (error) {
                console.error('Error loading user data:', error);
              }
            } else {
              setProfile(null);
              setRoles([]);
            }

            setLoading(false);
          }
        );

        const { data: { session } } = await supabase.auth.getSession();
        if (!mounted) return;

        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          try {
            await Promise.all([
              fetchProfile(session.user.id),
              fetchRoles(session.user.id)
            ]);
          } catch (error) {
            console.error("Error loading initial user data:", error);
          }
        }
        setLoading(false);

        return () => subscription.unsubscribe();
      } catch (error) {
        console.error("Auth initialization error:", error);
        if (mounted) setLoading(false);
      }
    };

    initializeAuth();

    return () => {
      mounted = false;
      clearTimeout(fallbackId);
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        roles,
        isAdmin: roles.includes("admin"),
        isArtist: roles.includes("artist"),
        loading,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
