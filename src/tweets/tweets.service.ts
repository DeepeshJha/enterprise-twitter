import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TweetsService {
  constructor(private prisma: PrismaService) {}

  async createTweet(
    authorId: string,
    companyId: string,
    content: string,
    visibility: 'COMPANY' | 'DEPARTMENTS' | 'DEPARTMENTS_AND_SUBDEPARTMENTS',
    departmentIds: string[] = [],
  ) {
    return this.prisma.tweet.create({
      data: {
        content,
        visibility,
        authorId,
        companyId,
        // Link tweet to target departments (for DEPARTMENTS / DEPARTMENTS_AND_SUBDEPARTMENTS)
        tweetDepartments: {
          create: departmentIds.map((deptId) => ({ departmentId: deptId })),
        },
      },
      include: {
        author: true,
        tweetDepartments: { include: { department: true } },
      },
    });
  }

  async getTimeline(userId: string, companyId: string) {
    const userDepts = await this.prisma.userDepartment.findMany({
      where: { userId },
      select: { departmentId: true },
    });
    const userDeptIds = userDepts.map((ud) => ud.departmentId);
    const allRelevantDeptIds = await this.getAllAncestorDeptIds(userDeptIds);

    const tweets = await this.prisma.tweet.findMany({
      where: {
        companyId, // MULTI-TENANCY: only same company
        OR: [
          // Rule 1: COMPANY visibility → everyone in company sees it
          { visibility: 'COMPANY' },

          // Rule 2: DEPARTMENTS → user must be in one of the tweet's target departments
          {
            visibility: 'DEPARTMENTS',
            tweetDepartments: {
              some: { departmentId: { in: userDeptIds } },
            },
          },

          // Rule 3: DEPARTMENTS_AND_SUBDEPARTMENTS → user's departments OR their ancestors
          {
            visibility: 'DEPARTMENTS_AND_SUBDEPARTMENTS',
            tweetDepartments: {
              some: { departmentId: { in: allRelevantDeptIds } },
            },
          },
        ],
      },
      orderBy: { createdAt: 'desc' }, // Newest first
      include: {
        author: true,
        tweetDepartments: { include: { department: true } },
      },
    });

    return tweets;
  }

  private async getAllAncestorDeptIds(deptIds: string[]): Promise<string[]> {
    const allIds = new Set(deptIds);

    // For each department, walk up to find parents
    for (const deptId of deptIds) {
      let currentId: string | null = deptId;
      while (currentId) {
        const dept = await this.prisma.department.findUnique({
          where: { id: currentId },
          select: { parentId: true },
        });
        if (dept?.parentId) {
          allIds.add(dept.parentId);
          currentId = dept.parentId;
        } else {
          currentId = null;
        }
      }
    }

    return Array.from(allIds);
  }
}