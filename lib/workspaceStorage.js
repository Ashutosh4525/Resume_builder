export const WORKSPACE_BASE_KEY = "resume_builder_workspace";
export const WORKSPACE_ACTIVE_KEY = `${WORKSPACE_BASE_KEY}_active`;

export function buildWorkspaceStorageKey(userKey) {
  if (!userKey) return WORKSPACE_BASE_KEY;
  return `${WORKSPACE_BASE_KEY}:${encodeURIComponent(String(userKey))}`;
}

export function setActiveWorkspaceKey(storageKey) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WORKSPACE_ACTIVE_KEY, storageKey);
  } catch {
    // ignore
  }
}

export function getActiveWorkspaceKey() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(WORKSPACE_ACTIVE_KEY);
  } catch {
    return null;
  }
}

export function clearActiveWorkspaceKey() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(WORKSPACE_ACTIVE_KEY);
  } catch {
    // ignore
  }
}

