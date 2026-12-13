-- AlterTable
ALTER TABLE "Child" ADD COLUMN     "avatarProvider" TEXT,
ADD COLUMN     "avatarProviderId" TEXT,
ADD COLUMN     "avatarUrl" TEXT;

-- AlterTable
ALTER TABLE "Classroom" ADD COLUMN     "coverPhotoProvider" TEXT,
ADD COLUMN     "coverPhotoProviderId" TEXT,
ADD COLUMN     "coverPhotoUrl" TEXT;
