import { PrismaClient, Visibility } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';

const adapter = new PrismaLibSql({ url: 'file:./dev.db' });
const prisma = new PrismaClient({ adapter });

const companies = [
  { id: 'companyid1', name: 'companyname1' },
  { id: 'companyid2', name: 'companyname2' },
];

const departments = [
  { id: 'departmentid1', name: 'departmentname1', companyId: 'companyid1', parentId: null },
  { id: 'departmentid2', name: 'departmentname2', companyId: 'companyid1', parentId: 'departmentid1' },
  { id: 'departmentid3', name: 'departmentname3', companyId: 'companyid1', parentId: 'departmentid1' },
  { id: 'departmentid4', name: 'departmentname4', companyId: 'companyid1', parentId: null },
  { id: 'departmentid5', name: 'departmentname5', companyId: 'companyid2', parentId: null },
];

const users = [
  { id: 'user1', name: 'username1', companyId: 'companyid1', departmentId: 'departmentid1' },
  { id: 'user2', name: 'username2', companyId: 'companyid1', departmentId: 'departmentid3' },
  { id: 'user3', name: 'username3', companyId: 'companyid1', departmentId: 'departmentid4' },
  { id: 'user4', name: 'username4', companyId: 'companyid2', departmentId: 'departmentid5' },
];

const userDepartments = [
  { userId: 'user1', departmentId: 'departmentid1' },
  { userId: 'user1', departmentId: 'departmentid2' },
  { userId: 'user2', departmentId: 'departmentid3' },
  { userId: 'user3', departmentId: 'departmentid4' },
  { userId: 'user4', departmentId: 'departmentid5' },
];

const tweets = [
  {
    id: 'tweetid1',
    content: 'tweetcontent1',
    visibility: Visibility.COMPANY,
    authorId: 'user1',
    companyId: 'companyid1',
    createdAt: new Date('2026-03-20T10:00:00.000Z'),
  },
  {
    id: 'tweetid2',
    content: 'tweetcontent2',
    visibility: Visibility.DEPARTMENTS,
    authorId: 'user1',
    companyId: 'companyid1',
    createdAt: new Date('2026-03-20T10:05:00.000Z'),
  },
  {
    id: 'tweetid3',
    content: 'tweetcontent3',
    visibility: Visibility.DEPARTMENTS_AND_SUBDEPARTMENTS,
    authorId: 'user2',
    companyId: 'companyid1',
    createdAt: new Date('2026-03-20T10:10:00.000Z'),
  },
  {
    id: 'tweetid4',
    content: 'tweetcontent4',
    visibility: Visibility.COMPANY,
    authorId: 'user4',
    companyId: 'companyid2',
    createdAt: new Date('2026-03-20T10:15:00.000Z'),
  },
];

const tweetDepartments = [
  { tweetId: 'tweetid2', departmentId: 'departmentid1' },
  { tweetId: 'tweetid3', departmentId: 'departmentid1' },
];

async function main() {
  // Clean existing data
  await prisma.tweetDepartment.deleteMany();
  await prisma.userDepartment.deleteMany();
  await prisma.tweet.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.company.deleteMany();

  for (const company of companies) {
    await prisma.company.create({ data: company });
  }

  for (const department of departments) {
    await prisma.department.create({ data: department });
  }

  for (const user of users) {
    await prisma.user.create({ data: user });
  }

  await prisma.userDepartment.createMany({ data: userDepartments });

  for (const tweet of tweets) {
    await prisma.tweet.create({ data: tweet });
  }

  await prisma.tweetDepartment.createMany({ data: tweetDepartments });

  console.log('=== SEED DATA ===');
  console.log('Companies:', companies);
  console.log('Departments:', departments);
  console.log('Users:', users);
  console.log('UserDepartments:', userDepartments);
  console.log('Tweets:', tweets);
  console.log('TweetDepartments:', tweetDepartments);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());