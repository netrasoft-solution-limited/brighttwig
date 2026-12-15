-- Kid PIN profiles + live classes (Jitsi-backed)

CREATE TYPE "LiveSessionStatus" AS ENUM ('SCHEDULED', 'LIVE', 'ENDED', 'CANCELED');

ALTER TABLE "Child" ADD COLUMN "pinHash" TEXT;
ALTER TABLE "Child" ADD COLUMN "pinSetAt" TIMESTAMP(3);

CREATE TABLE "LiveSession" (
    "id" UUID NOT NULL,
    "classroomId" UUID NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "durationMinutes" INTEGER NOT NULL DEFAULT 30,
    "roomName" TEXT NOT NULL,
    "status" "LiveSessionStatus" NOT NULL DEFAULT 'SCHEDULED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LiveSession_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LiveSession_roomName_key" ON "LiveSession"("roomName");
CREATE INDEX "LiveSession_classroomId_scheduledAt_idx" ON "LiveSession"("classroomId", "scheduledAt");

ALTER TABLE "LiveSession" ADD CONSTRAINT "LiveSession_classroomId_fkey"
  FOREIGN KEY ("classroomId") REFERENCES "Classroom"("id") ON DELETE CASCADE ON UPDATE CASCADE;
