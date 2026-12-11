import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma/client';
import apiResponse from '../utils/apiResponse';

export const skillController = {
  // 1. GET /
  getAllSkills: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const skills = await prisma.skill.findMany({
        orderBy: { name: 'asc' },
      });

      // Group skills by category
      const grouped: { [key: string]: any[] } = {};
      skills.forEach((skill) => {
        if (!grouped[skill.category]) {
          grouped[skill.category] = [];
        }
        grouped[skill.category].push(skill);
      });

      return apiResponse.success(res, 'Skills fetched successfully', {
        raw: skills,
        grouped,
      });
    } catch (error) {
      next(error);
    }
  },

  // 2. POST /me/offered
  addOfferedSkill: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    const { skillId, level } = req.body;

    try {
      if (!skillId || !level) {
        return apiResponse.error(res, 'SkillId and Level are required.', null, 400);
      }

      // Check if skill exists
      const skill = await prisma.skill.findUnique({ where: { id: skillId } });
      if (!skill) {
        return apiResponse.error(res, 'Skill does not exist in our directory.', null, 404);
      }

      // Add skill mapping
      const userSkill = await prisma.userSkill.upsert({
        where: {
          userId_skillId_type: {
            userId,
            skillId,
            type: 'OFFERED',
          },
        },
        update: { level },
        create: {
          userId,
          skillId,
          type: 'OFFERED',
          level,
        },
        include: { skill: true },
      });

      return apiResponse.success(res, 'Skill added to offered list successfully', userSkill);
    } catch (error) {
      next(error);
    }
  },

  // 3. DELETE /me/offered/:skillId
  removeOfferedSkill: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    const { skillId } = req.params;

    try {
      await prisma.userSkill.deleteMany({
        where: {
          userId,
          skillId,
          type: 'OFFERED',
        },
      });

      return apiResponse.success(res, 'Skill removed from offered list successfully');
    } catch (error) {
      next(error);
    }
  },

  // 4. POST /me/wanted
  addWantedSkill: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    const { skillId, level } = req.body;

    try {
      if (!skillId || !level) {
        return apiResponse.error(res, 'SkillId and Level are required.', null, 400);
      }

      // Check if skill exists
      const skill = await prisma.skill.findUnique({ where: { id: skillId } });
      if (!skill) {
        return apiResponse.error(res, 'Skill does not exist in our directory.', null, 404);
      }

      // Check if skill is already in offered list (cannot have both OFFERED and WANTED for same skill)
      const isOffered = await prisma.userSkill.findFirst({
        where: {
          userId,
          skillId,
          type: 'OFFERED',
        },
      });

      if (isOffered) {
        return apiResponse.error(
          res,
          'You are already offering this skill. You cannot want to learn a skill you teach!',
          null,
          400
        );
      }

      // Add skill mapping
      const userSkill = await prisma.userSkill.upsert({
        where: {
          userId_skillId_type: {
            userId,
            skillId,
            type: 'WANTED',
          },
        },
        update: { level },
        create: {
          userId,
          skillId,
          type: 'WANTED',
          level,
        },
        include: { skill: true },
      });

      return apiResponse.success(res, 'Skill added to wanted list successfully', userSkill);
    } catch (error) {
      next(error);
    }
  },

  // 5. DELETE /me/wanted/:skillId
  removeWantedSkill: async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.userId;
    const { skillId } = req.params;

    try {
      await prisma.userSkill.deleteMany({
        where: {
          userId,
          skillId,
          type: 'WANTED',
        },
      });

      return apiResponse.success(res, 'Skill removed from wanted list successfully');
    } catch (error) {
      next(error);
    }
  },
};

export default skillController;
