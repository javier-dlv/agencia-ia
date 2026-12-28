// Corre una vez por día desde el servicio "piloto" de Railway (cron).
import { prisma } from "../src/lib/prisma";
import { executeRun, isEnabled, startRun, webSummary } from "../src/lib/autopilot";

async function main() {
  if (!(await isEnabled())) return console.log("[piloto] En pausa: no hace nada.");
  const id = await startRun("auto");
  if (!id) return console.log("[piloto] Ya hay una corrida en marcha.");
  await executeRun(id);
  console.log(`[piloto] totales ${JSON.stringify(await webSummary())}`);
}

main()
  .catch((e) => {
    console.error("[piloto] ERROR", e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
