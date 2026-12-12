-- AlterTable: add with a temporary default so existing rows stay valid, then
-- drop the default (the seed script fills in real content right after).
ALTER TABLE "Lesson" ADD COLUMN "prompt" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Lesson" ADD COLUMN "hint" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Lesson" ALTER COLUMN "prompt" DROP DEFAULT;
ALTER TABLE "Lesson" ALTER COLUMN "hint" DROP DEFAULT;

-- CreateIndex
CREATE UNIQUE INDEX "Lesson_class_title_key" ON "Lesson"("class", "title");
