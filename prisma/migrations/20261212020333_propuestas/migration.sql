-- CreateTable
CREATE TABLE "Proposal" (
    "id" TEXT NOT NULL,
    "leadId" TEXT,
    "business" TEXT NOT NULL,
    "contactName" TEXT NOT NULL DEFAULT '',
    "planId" TEXT NOT NULL,
    "setupUsd" INTEGER NOT NULL,
    "monthlyUsd" INTEGER NOT NULL,
    "rate" INTEGER NOT NULL DEFAULT 0,
    "founder" BOOLEAN NOT NULL DEFAULT false,
    "pains" TEXT NOT NULL DEFAULT '',
    "extras" TEXT NOT NULL DEFAULT '',
    "validDays" INTEGER NOT NULL DEFAULT 7,
    "views" INTEGER NOT NULL DEFAULT 0,
    "viewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Proposal_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Proposal_leadId_idx" ON "Proposal"("leadId");

-- AddForeignKey
ALTER TABLE "Proposal" ADD CONSTRAINT "Proposal_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE SET NULL ON UPDATE CASCADE;
