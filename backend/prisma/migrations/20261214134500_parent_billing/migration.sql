-- AlterTable: parent billing fields on User
ALTER TABLE "User" ADD COLUMN "subscriptionActive" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "User" ADD COLUMN "subscriptionPeriodEnd" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "trialEndsAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "ParentPlan" (
    "id" TEXT NOT NULL DEFAULT 'global',
    "priceKobo" INTEGER NOT NULL DEFAULT 0,
    "billingPeriod" "BillingPeriod" NOT NULL DEFAULT 'MONTHLY',
    "trialDays" INTEGER,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ParentPlan_pkey" PRIMARY KEY ("id")
);

-- AlterTable: Payment.schoolId becomes optional, add userId
ALTER TABLE "Payment" ALTER COLUMN "schoolId" DROP NOT NULL;
ALTER TABLE "Payment" ADD COLUMN "userId" UUID;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_schoolId_or_userId_check" CHECK ("schoolId" IS NOT NULL OR "userId" IS NOT NULL);

-- CreateIndex
CREATE INDEX "Payment_userId_idx" ON "Payment"("userId");

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
