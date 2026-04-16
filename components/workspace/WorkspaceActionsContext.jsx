"use client";

import { createContext, useContext } from "react";

const WorkspaceActionsContext = createContext(null);

export function WorkspaceActionsProvider({ value, children }) {
  return <WorkspaceActionsContext.Provider value={value}>{children}</WorkspaceActionsContext.Provider>;
}

export function useWorkspaceActions() {
  return useContext(WorkspaceActionsContext);
}
