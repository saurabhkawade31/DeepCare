const STORAGE_KEY = 'dripcare_erp_state_v2';
const LEGACY_KEY = 'dripcare_erp_state_v1';

export const storageService = {
  loadState() {
    try {
      localStorage.removeItem(LEGACY_KEY);
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  },
  clearState() {
    try {
      localStorage.removeItem(LEGACY_KEY);
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  },
};
