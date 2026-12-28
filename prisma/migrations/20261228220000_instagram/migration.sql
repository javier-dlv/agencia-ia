-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "channel" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "noInstagram" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "LeadEvent" ADD COLUMN     "channel" TEXT NOT NULL DEFAULT '';

-- El piloto vuelve a leer una vez las webs ya revisadas, ahora buscando también el Instagram
UPDATE "Lead" SET "webCheckedAt" = NULL WHERE "website" <> '' AND "instagram" = '';
