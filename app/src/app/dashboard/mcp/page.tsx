import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import McpKeyManager from "@/components/mcp/McpKeyManager";

export default async function McpPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  return (
    <div className="dashboard-layout">
      <main className="dashboard-content">
        <div className="dashboard-header">
          <div>
            <h1>AI Agent &amp; MCP</h1>
            <p>Manage your MCP keys.</p>
          </div>
        </div>
        <McpKeyManager />
      </main>
    </div>
  );
}