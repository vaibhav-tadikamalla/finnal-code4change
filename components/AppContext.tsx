'use client';

import React, { createContext, useContext, useState } from 'react';

type AppContextType = {
  isSafetyHubOpen: boolean;
  toggleSafetyHub: () => void;
  activeMode: 'navigation' | 'social' | 'emergency';
  setActiveMode: (mode: 'navigation' | 'social' | 'emergency') => void;
  triggerFakeLogin: () => void;
  isLoggedIn: boolean;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isSafetyHubOpen, setHubOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeMode, setActiveMode] = useState<'navigation' | 'social' | 'emergency'>(
    'navigation'
  );

  const toggleSafetyHub = () => setHubOpen((prev) => !prev);

  const triggerFakeLogin = () => {
    setIsLoggedIn(true);
    alert('Welcome back, Priya! You are now connected to the Safety Network.');
  };

  return (
    <AppContext.Provider
      value={{
        isSafetyHubOpen,
        toggleSafetyHub,
        activeMode,
        setActiveMode,
        triggerFakeLogin,
        isLoggedIn,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
