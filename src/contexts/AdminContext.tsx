import { createContext, useContext, useState, ReactNode } from 'react';

interface AdminContextType {
  globalSaving: boolean;
  setGlobalSaving: (saving: boolean) => void;
  lastSaved: Date | null;
  setLastSaved: (date: Date) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [globalSaving, setGlobalSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  return (
    <AdminContext.Provider value={{
      globalSaving,
      setGlobalSaving,
      lastSaved,
      setLastSaved
    }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
}
