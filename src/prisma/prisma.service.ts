import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  public client!: PrismaClient;

  async onModuleInit() {
    const adapter = new PrismaLibSql({ url: 'file:./dev.db' });
    this.client = new PrismaClient({ adapter } as any);
    await this.client.$connect();
  }

  async onModuleDestroy() {
    await this.client?.$disconnect();
  }

  // Proxy common Prisma models
  get company() { return this.client.company; }
  get department() { return this.client.department; }
  get user() { return this.client.user; }
  get userDepartment() { return this.client.userDepartment; }
  get tweet() { return this.client.tweet; }
  get tweetDepartment() { return this.client.tweetDepartment; }
}