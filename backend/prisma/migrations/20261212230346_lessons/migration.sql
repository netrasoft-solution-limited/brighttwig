-- CreateTable
CREATE TABLE "Lesson" (
    "id" UUID NOT NULL,
    "class" INTEGER NOT NULL,
    "subject" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "minutes" INTEGER NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonCompletion" (
    "id" UUID NOT NULL,
    "childId" UUID NOT NULL,
    "lessonId" UUID NOT NULL,
    "mastered" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LessonCompletion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Lesson_class_order_idx" ON "Lesson"("class", "order");

-- CreateIndex
CREATE INDEX "LessonCompletion_childId_idx" ON "LessonCompletion"("childId");

-- CreateIndex
CREATE UNIQUE INDEX "LessonCompletion_childId_lessonId_key" ON "LessonCompletion"("childId", "lessonId");

-- AddForeignKey
ALTER TABLE "LessonCompletion" ADD CONSTRAINT "LessonCompletion_childId_fkey" FOREIGN KEY ("childId") REFERENCES "Child"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonCompletion" ADD CONSTRAINT "LessonCompletion_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;
