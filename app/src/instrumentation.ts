export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { default: client, ensureConnected, ensureIndexes } = await import("@/lib/db");

    await ensureConnected().catch(() => {});
    void ensureIndexes().catch(() => {});

    const shutdown = async () => {
      try {
        await client.close();
      } catch {
        // ignore
      }
      process.exit(0);
    };

    process.on("SIGTERM", () => void shutdown());
    process.on("SIGINT", () => void shutdown());
  }
}