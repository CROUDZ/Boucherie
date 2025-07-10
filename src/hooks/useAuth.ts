import { useState, useEffect } from 'react';
import { netlifyIdentity } from '@/lib/netlify-identity';
import { User } from '@/types/admin';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      await netlifyIdentity.init();
      const currentUser = netlifyIdentity.getCurrentUser();
      setUser(currentUser);
      setLoading(false);
    };

    initAuth();

    const unsubscribe = netlifyIdentity.onAuthChange((user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = () => {
    netlifyIdentity.login();
  };

  const logout = () => {
    netlifyIdentity.logout();
  };

  const isAdmin = () => {
    return user?.app_metadata?.roles?.includes('admin') || false;
  };

  return {
    user,
    loading,
    login,
    logout,
    isAdmin: isAdmin(),
    isAuthenticated: !!user
  };
};
