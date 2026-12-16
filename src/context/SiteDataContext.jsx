import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_CMS_STATE } from '../utils/cmsExport';

const STORAGE_KEY = 'cbit_iete_cms_v1';

const SiteDataContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_CMS_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...INITIAL_CMS_STATE,
      ...parsed,
      campusGallery: parsed.campusGallery || INITIAL_CMS_STATE.campusGallery,
      aboutConfig: {
        ...INITIAL_CMS_STATE.aboutConfig,
        ...(parsed.aboutConfig || {}),
      },
    };
  } catch {
    return INITIAL_CMS_STATE;
  }
}

export function SiteDataProvider({ children }) {
  const [siteData, setSiteData] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(siteData));
    } catch {
      // Ignore quota exceeded if large base64 images are added; state still stays live in session.
    }
  }, [siteData]);

  const updateSection = (key, updater) => {
    setSiteData((prev) => ({
      ...prev,
      [key]: typeof updater === 'function' ? updater(prev[key]) : updater,
    }));
  };

  const replaceAllData = (nextState) => {
    setSiteData({
      ...INITIAL_CMS_STATE,
      ...nextState,
      aboutConfig: {
        ...INITIAL_CMS_STATE.aboutConfig,
        ...(nextState.aboutConfig || {}),
      },
    });
  };

  const resetToDefaults = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSiteData(INITIAL_CMS_STATE);
  };

  return (
    <SiteDataContext.Provider
      value={{
        siteData,
        updateSection,
        replaceAllData,
        resetToDefaults,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteDataProvider');
  }
  return ctx;
}
