-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'SCHOOL_ADMIN';

-- CreateEnum
CREATE TYPE "SchoolStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "SchoolPricingModel" AS ENUM ('FLAT_SEAT_LIMIT', 'PER_CHILD');

-- CreateEnum
CREATE TYPE "BillingPeriod" AS ENUM ('MONTHLY', 'TERMLY', 'ANNUAL');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED');

-- CreateTable
CREATE TABLE "School" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "contactEmail" TEXT NOT NULL,
    "status" "SchoolStatus" NOT NULL DEFAULT 'PENDING',
    "pricingModel" "SchoolPricingModel" NOT NULL DEFAULT 'FLAT_SEAT_LIMIT',
    "seatLimit" INTEGER,
    "flatPriceKobo" INTEGER,
    "pricePerChildKobo" INTEGER,
    "billingPeriod" "BillingPeriod" NOT NULL DEFAULT 'TERMLY',
    "currentPeriodEnd" TIMESTAMP(3),
    "manualOverride" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "School_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeacherInvite" (
    "id" UUID NOT NULL,
    "schoolId" UUID NOT NULL,
    "classroomId" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "acceptedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeacherInvite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" UUID NOT NULL,
    "schoolId" UUID NOT NULL,
    "reference" TEXT NOT NULL,
    "amountKobo" INTEGER NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TeacherInvite_tokenHash_key" ON "TeacherInvite"("tokenHash");

-- CreateIndex
CREATE INDEX "TeacherInvite_schoolId_idx" ON "TeacherInvite"("schoolId");

-- CreateIndex
CREATE INDEX "TeacherInvite_classroomId_idx" ON "TeacherInvite"("classroomId");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_reference_key" ON "Payment"("reference");

-- CreateIndex
CREATE INDEX "Payment_schoolId_idx" ON "Payment"("schoolId");

-- AlterTable: User gains schoolId
ALTER TABLE "User" ADD COLUMN "schoolId" UUID;
CREATE INDEX "User_schoolId_idx" ON "User"("schoolId");
ALTER TABLE "User" ADD CONSTRAINT "User_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterTable: Classroom gains schoolId, teacherId becomes nullable
ALTER TABLE "Classroom" ADD COLUMN "schoolId" UUID;
CREATE INDEX "Classroom_schoolId_idx" ON "Classroom"("schoolId");
ALTER TABLE "Classroom" ADD CONSTRAINT "Classroom_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Classroom" ALTER COLUMN "teacherId" DROP NOT NULL;

-- AlterTable: Child gains schoolId/familyCode/claimedAt, parentId becomes nullable with SetNull on delete
ALTER TABLE "Child" ADD COLUMN "schoolId" UUID;
ALTER TABLE "Child" ADD COLUMN "familyCode" TEXT;
ALTER TABLE "Child" ADD COLUMN "claimedAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "Child_familyCode_key" ON "Child"("familyCode");
CREATE INDEX "Child_schoolId_idx" ON "Child"("schoolId");
ALTER TABLE "Child" ADD CONSTRAINT "Child_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Child" ALTER COLUMN "parentId" DROP NOT NULL;
ALTER TABLE "Child" DROP CONSTRAINT "Child_parentId_fkey";
ALTER TABLE "Child" ADD CONSTRAINT "Child_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey: TeacherInvite -> School, Classroom
ALTER TABLE "TeacherInvite" ADD CONSTRAINT "TeacherInvite_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeacherInvite" ADD CONSTRAINT "TeacherInvite_classroomId_fkey" FOREIGN KEY ("classroomId") REFERENCES "Classroom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey: Payment -> School
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
