import type { ReactNode } from "react";
import { AssistantFab } from "../../components/AssistantFab";
import "./assistant.css";
import "./citizen.css";
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <AssistantFab />
    </>
  );
}
