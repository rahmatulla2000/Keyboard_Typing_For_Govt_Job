import { NextRequest } from 'next/server';
import { prisma } from '@/lib/server/prisma';
import { getUserFromRequest, successResponse, errorResponse } from '@/lib/server/api';

function slugify(text: string, prefix: string): string {
  const clean = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${prefix}-${clean || 'item'}-${Date.now().toString(36)}`;
}

function requireSuperAdmin(req: NextRequest) {
  const user = getUserFromRequest(req);
  if (!user) return { error: errorResponse('Unauthorized', 401), user: null };
  if (user.role !== 'SUPER_ADMIN') return { error: errorResponse('Forbidden: Super Admin only', 403), user: null };
  return { error: null, user };
}

// GET /api/admin/curriculum - List all modules (courses) with lessons & sub-modules
export async function GET(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const courses = await prisma.course.findMany({
      orderBy: [{ language: 'asc' }, { order: 'asc' }],
      include: {
        lessons: {
          orderBy: { order: 'asc' },
        },
      },
    });
    return successResponse(courses);
  } catch (error) {
    console.error('Admin curriculum GET error:', error);
    return errorResponse('Failed to load curriculum', 500);
  }
}

// POST /api/admin/curriculum - Create module, lesson, or sub-module
export async function POST(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const { entity } = body as { entity: 'module' | 'lesson' | 'submodule' };

    if (entity === 'module') {
      const { title, titleBn, description, language = 'bn', difficulty = 'BEGINNER', order = 0, isPublished = true } = body;
      if (!title?.trim()) return errorResponse('Module title is required');

      const created = await prisma.course.create({
        data: {
          title: title.trim(),
          titleBn: titleBn?.trim() || title.trim(),
          slug: slugify(title, language === 'en' ? 'en-unit' : 'bn-unit'),
          description: description?.trim() || null,
          language: language === 'en' ? 'en' : 'bn',
          difficulty,
          order: Number(order) || 0,
          isPublished: Boolean(isPublished),
        },
        include: { lessons: true },
      });
      return successResponse(created, 201);
    }

    if (entity === 'lesson') {
      const {
        courseId,
        title,
        titleBn,
        instructions,
        content,
        typingMode = 'BIJOY',
        difficulty = 'BEGINNER',
        order = 0,
        xpReward = 20,
        isPublished = true,
      } = body;

      if (!courseId || !title?.trim() || !content?.trim()) {
        return errorResponse('Course, lesson title, and content are required');
      }

      const created = await prisma.lesson.create({
        data: {
          courseId,
          title: title.trim(),
          titleBn: titleBn?.trim() || title.trim(),
          slug: slugify(title, 'lesson'),
          instructions: instructions?.trim() || null,
          content: content.trim(),
          typingMode: ['AVRO', 'BIJOY', 'ENGLISH'].includes(typingMode) ? typingMode : 'BIJOY',
          difficulty,
          order: Number(order) || 0,
          xpReward: Number(xpReward) || 20,
          isPublished: Boolean(isPublished),
        },
      });
      return successResponse(created, 201);
    }

    if (entity === 'submodule') {
      const { lessonId, label, text, existingScreens } = body;
      if (!lessonId || !label?.trim() || !text?.trim()) {
        return errorResponse('Lesson ID, sub-module label, and text are required');
      }

      const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
      if (!lesson) return errorResponse('Lesson not found', 404);

      let list: Array<{ label: string; text: string }> = [];
      if (lesson.screensJson) {
        try {
          const parsed = JSON.parse(lesson.screensJson);
          if (Array.isArray(parsed)) list = parsed;
        } catch {
          list = [];
        }
      } else if (Array.isArray(existingScreens)) {
        list = existingScreens.map((s: { label: string; text: string }) => ({
          label: String(s.label || ''),
          text: String(s.text || ''),
        }));
      }

      list.push({ label: label.trim(), text: text.trim() });

      const updated = await prisma.lesson.update({
        where: { id: lessonId },
        data: {
          screensJson: JSON.stringify(list),
        },
      });
      return successResponse(updated, 201);
    }

    return errorResponse('Invalid entity type');
  } catch (error) {
    console.error('Admin curriculum POST error:', error);
    return errorResponse('Failed to create item', 500);
  }
}

// PATCH /api/admin/curriculum - Update module, lesson, or sub-module
export async function PATCH(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const { entity } = body as { entity: 'module' | 'lesson' | 'submodule' };

    if (entity === 'module') {
      const { id, title, titleBn, description, language, difficulty, order, isPublished } = body;
      if (!id) return errorResponse('Module ID is required');
      const updated = await prisma.course.update({
        where: { id },
        data: {
          ...(title !== undefined ? { title: String(title).trim() } : {}),
          ...(titleBn !== undefined ? { titleBn: String(titleBn).trim() || null } : {}),
          ...(description !== undefined ? { description: String(description).trim() || null } : {}),
          ...(language !== undefined ? { language: language === 'en' ? 'en' : 'bn' } : {}),
          ...(difficulty !== undefined ? { difficulty } : {}),
          ...(order !== undefined ? { order: Number(order) || 0 } : {}),
          ...(isPublished !== undefined ? { isPublished: Boolean(isPublished) } : {}),
        },
      });
      return successResponse(updated);
    }

    if (entity === 'lesson') {
      const { id, title, titleBn, instructions, content, typingMode, difficulty, order, xpReward, isPublished } = body;
      if (!id) return errorResponse('Lesson ID is required');
      const updated = await prisma.lesson.update({
        where: { id },
        data: {
          ...(title !== undefined ? { title: String(title).trim() } : {}),
          ...(titleBn !== undefined ? { titleBn: String(titleBn).trim() || null } : {}),
          ...(instructions !== undefined ? { instructions: String(instructions).trim() || null } : {}),
          ...(content !== undefined ? { content: String(content).trim() } : {}),
          ...(typingMode !== undefined ? { typingMode } : {}),
          ...(difficulty !== undefined ? { difficulty } : {}),
          ...(order !== undefined ? { order: Number(order) || 0 } : {}),
          ...(xpReward !== undefined ? { xpReward: Number(xpReward) || 20 } : {}),
          ...(isPublished !== undefined ? { isPublished: Boolean(isPublished) } : {}),
        },
      });
      return successResponse(updated);
    }

    if (entity === 'submodule') {
      const { lessonId, index, label, text, existingScreens } = body;
      if (!lessonId || typeof index !== 'number') return errorResponse('Lesson ID and index are required');
      const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
      if (!lesson) return errorResponse('Lesson not found', 404);

      let list: Array<{ label: string; text: string }> = [];
      if (lesson.screensJson) {
        try {
          const parsed = JSON.parse(lesson.screensJson);
          if (Array.isArray(parsed)) list = parsed;
        } catch {
          list = [];
        }
      } else if (Array.isArray(existingScreens)) {
        list = existingScreens.map((s: { label: string; text: string }) => ({
          label: String(s.label || ''),
          text: String(s.text || ''),
        }));
      }

      if (index < 0 || index >= list.length) return errorResponse('Sub-module index out of range', 400);
      list[index] = {
        label: String(label ?? list[index].label).trim(),
        text: String(text ?? list[index].text).trim(),
      };

      const updated = await prisma.lesson.update({
        where: { id: lessonId },
        data: { screensJson: JSON.stringify(list) },
      });
      return successResponse(updated);
    }

    return errorResponse('Invalid entity type');
  } catch (error) {
    console.error('Admin curriculum PATCH error:', error);
    return errorResponse('Failed to update item', 500);
  }
}

// DELETE /api/admin/curriculum - Delete module, lesson, or sub-module
export async function DELETE(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const { entity } = body as { entity: 'module' | 'lesson' | 'submodule' };

    if (entity === 'module') {
      const { id } = body;
      if (!id) return errorResponse('Module ID is required');
      await prisma.course.delete({ where: { id } });
      return successResponse({ deleted: true });
    }

    if (entity === 'lesson') {
      const { id } = body;
      if (!id) return errorResponse('Lesson ID is required');
      await prisma.lesson.delete({ where: { id } });
      return successResponse({ deleted: true });
    }

    if (entity === 'submodule') {
      const { lessonId, index, existingScreens } = body;
      if (!lessonId || typeof index !== 'number') return errorResponse('Lesson ID and index are required');
      const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
      if (!lesson) return errorResponse('Lesson not found', 404);

      let list: Array<{ label: string; text: string }> = [];
      if (lesson.screensJson) {
        try {
          const parsed = JSON.parse(lesson.screensJson);
          if (Array.isArray(parsed)) list = parsed;
        } catch {
          list = [];
        }
      } else if (Array.isArray(existingScreens)) {
        list = existingScreens.map((s: { label: string; text: string }) => ({
          label: String(s.label || ''),
          text: String(s.text || ''),
        }));
      }

      if (index < 0 || index >= list.length) return errorResponse('Sub-module index out of range', 400);
      list.splice(index, 1);

      const updated = await prisma.lesson.update({
        where: { id: lessonId },
        data: { screensJson: list.length > 0 ? JSON.stringify(list) : null },
      });
      return successResponse(updated);
    }

    return errorResponse('Invalid entity type');
  } catch (error) {
    console.error('Admin curriculum DELETE error:', error);
    return errorResponse('Failed to delete item', 500);
  }
}
