-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "email" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "webCheckedAt" TIMESTAMP(3),
ADD COLUMN     "webStatus" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "Autopilot" (
    "id" TEXT NOT NULL DEFAULT 'main',
    "enabled" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Autopilot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AutopilotRun" (
    "id" TEXT NOT NULL,
    "trigger" TEXT NOT NULL DEFAULT 'auto',
    "detail" TEXT NOT NULL DEFAULT '',
    "calls" INTEGER NOT NULL DEFAULT 0,
    "added" INTEGER NOT NULL DEFAULT 0,
    "websChecked" INTEGER NOT NULL DEFAULT 0,
    "emailsFound" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT NOT NULL DEFAULT '',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "AutopilotRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AutopilotRun_startedAt_idx" ON "AutopilotRun"("startedAt");

-- CreateIndex
CREATE INDEX "Lead_webStatus_idx" ON "Lead"("webStatus");
