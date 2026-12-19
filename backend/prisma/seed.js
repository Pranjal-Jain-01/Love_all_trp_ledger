/**
 * Prisma Seed Script for LoveAll TRP Ledger
 * Run with: npx prisma db seed
 *
 * This script creates comprehensive demo data for development and testing
 */

const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const bcrypt = require('bcrypt');
require('dotenv').config();

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
});

const prisma = new PrismaClient({
    adapter
});

async function main() {
  console.log('🌱 Starting database seed...');

  // ============================================
  // 1. Create Users
  // ============================================
  console.log('👥 Creating users...');

  const passwordHash = await bcrypt.hash('password123', 12);

  const users = await Promise.all([
    // Super Admin
    prisma.user.upsert({
      where: { email: 'superadmin@loveall.org' },
      update: {},
      create: {
        email: 'superadmin@loveall.org',
        username: 'superadmin',
        passwordHash,
        role: 'SUPERVISOR',
        organisationRole: 'SUPERVISOR',
        organisationMembershipStatus: 'ACTIVE',
      },
    }),
    // Org Admin
    prisma.user.upsert({
      where: { email: 'orgadmin@test.org' },
      update: {},
      create: {
        email: 'orgadmin@test.org',
        username: 'orgadmin',
        passwordHash,
        role: 'ORG_ADMIN',
        organisationRole: 'ORG_ADMIN',
        organisationMembershipStatus: 'ACTIVE',
      },
    }),
    // Field Worker
    prisma.user.upsert({
      where: { email: 'fieldworker@test.org' },
      update: {},
      create: {
        email: 'fieldworker@test.org',
        username: 'fieldworker',
        passwordHash,
        role: 'FIELD_WORKER',
        organisationRole: 'FIELD_WORKER',
        organisationMembershipStatus: 'ACTIVE',
      },
    }),
    // Regular User
    prisma.user.upsert({
      where: { email: 'user@test.org' },
      update: {},
      create: {
        email: 'user@test.org',
        username: 'regularuser',
        passwordHash,
        role: 'USER',
        organisationRole: 'MEMBER',
        organisationMembershipStatus: 'ACTIVE',
      },
    }),
    // Another Org Admin
    prisma.user.upsert({
      where: { email: 'orgadmin2@test.org' },
      update: {},
      create: {
        email: 'orgadmin2@test.org',
        username: 'orgadmin2',
        passwordHash,
        role: 'ORG_ADMIN',
        organisationRole: 'ORG_ADMIN',
        organisationMembershipStatus: 'ACTIVE',
      },
    }),
    // Another Field Worker
    prisma.user.upsert({
      where: { email: 'fieldworker2@test.org' },
      update: {},
      create: {
        email: 'fieldworker2@test.org',
        username: 'fieldworker2',
        passwordHash,
        role: 'FIELD_WORKER',
        organisationRole: 'FIELD_WORKER',
        organisationMembershipStatus: 'ACTIVE',
      },
    }),
  ]);

  const [superAdmin, orgAdmin, fieldWorker, regularUser, orgAdmin2, fieldWorker2] = users;
  console.log(`✅ Created ${users.length} users`);

  // ============================================
  // 2. Create Organisations
  // ============================================
  console.log('🏢 Creating organisations...');

  const organisations = await Promise.all([
    prisma.organisation.upsert({
      where: { registrationNumber: 'REG123456' },
      update: {},
      create: {
        legalName: 'Test Organisation',
        displayName: 'Test Org',
        organisationType: 'NGO',
        legalForm: 'Trust',
        registrationNumber: 'REG123456',
        officialEmail: 'org@test.org',
        phone: '+91-11-12345678',
        address: '123 Test Street',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110001',
        website: 'https://testorg.org',
        status: 'ACTIVE',
      },
    }),
    prisma.organisation.upsert({
      where: { registrationNumber: 'REG789' },
      update: {},
      create: {
        legalName: 'Test Org 2',
        displayName: 'Test Org 2',
        organisationType: 'NGO',
        legalForm: 'TRUST',
        registrationNumber: 'REG789',
        officialEmail: 'org2@test.org',
        phone: '+91-22-87654321',
        address: '456 Another Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        website: 'https://testorg2.org',
        status: 'PENDING_REVIEW',
      },
    }),
    prisma.organisation.upsert({
      where: { registrationNumber: 'REG999' },
      update: {},
      create: {
        legalName: 'Rural Development Foundation',
        displayName: 'RDF',
        organisationType: 'NGO',
        legalForm: 'SOCIETY',
        registrationNumber: 'REG999',
        officialEmail: 'info@rdf.org',
        phone: '+91-80-11112222',
        address: '789 Village Road',
        city: 'Bangalore',
        state: 'Karnataka',
        pincode: '560001',
        website: 'https://rdf.org',
        status: 'ACTIVE',
      },
    }),
  ]);

  const [org1, org2, org3] = organisations;
  console.log(`✅ Created ${organisations.length} organisations`);

  // ============================================
  // 3. Create Organisation Memberships
  // ============================================
  console.log('🔗 Creating organisation memberships...');

  await Promise.all([
    // Org1 memberships
    prisma.organisationMembership.upsert({
      where: { userId_organisationId: { userId: orgAdmin.id, organisationId: org1.id } },
      update: {},
      create: {
        userId: orgAdmin.id,
        organisationId: org1.id,
        role: 'ORG_ADMIN',
        isActive: true,
      },
    }),
    prisma.organisationMembership.upsert({
      where: { userId_organisationId: { userId: fieldWorker.id, organisationId: org1.id } },
      update: {},
      create: {
        userId: fieldWorker.id,
        organisationId: org1.id,
        role: 'FIELD_WORKER',
        isActive: true,
      },
    }),
    prisma.organisationMembership.upsert({
      where: { userId_organisationId: { userId: regularUser.id, organisationId: org1.id } },
      update: {},
      create: {
        userId: regularUser.id,
        organisationId: org1.id,
        role: 'MEMBER',
        isActive: true,
      },
    }),
    // Org2 memberships
    prisma.organisationMembership.upsert({
      where: { userId_organisationId: { userId: orgAdmin2.id, organisationId: org2.id } },
      update: {},
      create: {
        userId: orgAdmin2.id,
        organisationId: org2.id,
        role: 'ORG_ADMIN',
        isActive: true,
      },
    }),
    prisma.organisationMembership.upsert({
      where: { userId_organisationId: { userId: fieldWorker2.id, organisationId: org2.id } },
      update: {},
      create: {
        userId: fieldWorker2.id,
        organisationId: org2.id,
        role: 'FIELD_WORKER',
        isActive: true,
      },
    }),
    // Org3 memberships (supervisor)
    prisma.organisationMembership.upsert({
      where: { userId_organisationId: { userId: superAdmin.id, organisationId: org3.id } },
      update: {},
      create: {
        userId: superAdmin.id,
        organisationId: org3.id,
        role: 'SUPERVISOR',
        isActive: true,
      },
    }),
  ]);

  // Update users with organisation references
  await prisma.user.update({
    where: { id: orgAdmin.id },
    data: { organisationId: org1.id },
  });
  await prisma.user.update({
    where: { id: fieldWorker.id },
    data: { organisationId: org1.id },
  });
  await prisma.user.update({
    where: { id: regularUser.id },
    data: { organisationId: org1.id },
  });
  await prisma.user.update({
    where: { id: orgAdmin2.id },
    data: { organisationId: org2.id },
  });
  await prisma.user.update({
    where: { id: fieldWorker2.id },
    data: { organisationId: org2.id },
  });
  await prisma.user.update({
    where: { id: superAdmin.id },
    data: { organisationId: org3.id },
  });

  console.log('✅ Created organisation memberships');

  // ============================================
  // 4. Create Programmes
  // ============================================
  console.log('📋 Creating programmes...');

  const programmes = await Promise.all([
    prisma.programme.upsert({
      where: { id: '5640a0d9-7119-4030-a19a-3d806bacd2d0' },
      update: {},
      create: {
        id: '5640a0d9-7119-4030-a19a-3d806bacd2d0',
        name: 'Test Programme',
        description: 'Test programme description for development',
        status: 'DRAFT',
        organisationId: org1.id,
        startDate: new Date('2026-01-01'),
        endDate: new Date('2026-12-31'),
        budget: 1000000,
        location: 'New Delhi, Delhi',
        targetAudience: 'Rural communities',
      },
    }),
    prisma.programme.upsert({
      where: { id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeee2' },
      update: {},
      create: {
        id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeee2',
        name: 'Women Empowerment Programme',
        description: 'Empowering women through skill development and entrepreneurship',
        status: 'ACTIVE',
        organisationId: org1.id,
        startDate: new Date('2026-03-01'),
        endDate: new Date('2027-02-28'),
        budget: 2500000,
        location: 'Mumbai, Maharashtra',
        targetAudience: 'Women aged 18-45',
      },
    }),
    prisma.programme.upsert({
      where: { id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeee3' },
      update: {},
      create: {
        id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeee3',
        name: 'Digital Literacy Initiative',
        description: 'Bringing digital skills to rural youth',
        status: 'ACTIVE',
        organisationId: org3.id,
        startDate: new Date('2026-06-01'),
        endDate: new Date('2026-11-30'),
        budget: 750000,
        location: 'Bangalore Rural, Karnataka',
        targetAudience: 'Youth aged 15-25',
      },
    }),
    prisma.programme.upsert({
      where: { id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeee4' },
      update: {},
      create: {
        id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeee4',
        name: 'Healthcare Access Project',
        description: 'Improving healthcare access in underserved areas',
        status: 'COMPLETED',
        organisationId: org3.id,
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-12-31'),
        budget: 5000000,
        location: 'Multiple districts',
        targetAudience: 'General population',
      },
    }),
  ]);

  const [prog1, prog2, prog3, prog4] = programmes;
  console.log(`✅ Created ${programmes.length} programmes`);

  // ============================================
  // 5. Create Programme Assignments
  // ============================================
  console.log('📝 Creating programme assignments...');

  await Promise.all([
    prisma.programmeAssignment.upsert({
      where: { userId_programmeId: { userId: fieldWorker.id, programmeId: prog1.id } },
      update: {},
      create: {
        userId: fieldWorker.id,
        programmeId: prog1.id,
        role: 'FIELD_COORDINATOR',
        isActive: true,
      },
    }),
    prisma.programmeAssignment.upsert({
      where: { userId_programmeId: { userId: fieldWorker2.id, programmeId: prog2.id } },
      update: {},
      create: {
        userId: fieldWorker2.id,
        programmeId: prog2.id,
        role: 'FIELD_WORKER',
        isActive: true,
      },
    }),
    prisma.programmeAssignment.upsert({
      where: { userId_programmeId: { userId: orgAdmin.id, programmeId: prog1.id } },
      update: {},
      create: {
        userId: orgAdmin.id,
        programmeId: prog1.id,
        role: 'PROGRAMME_MANAGER',
        isActive: true,
      },
    }),
    prisma.programmeAssignment.upsert({
      where: { userId_programmeId: { userId: orgAdmin2.id, programmeId: prog3.id } },
      update: {},
      create: {
        userId: orgAdmin2.id,
        programmeId: prog3.id,
        role: 'PROGRAMME_MANAGER',
        isActive: true,
      },
    }),
  ]);

  console.log('✅ Created programme assignments');

  // ============================================
  // 6. Create Activities
  // ============================================
  console.log('📊 Creating activities...');

  const activities = await Promise.all([
    prisma.activityEvent.upsert({
      where: { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa01' },
      update: {},
      create: {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa01',
        organisationId: org1.id,
        programmeId: prog1.id,
        jobCode: 'TRN-001',
        activityKind: 'TRAINING',
        occurredAt: new Date('2026-06-15'),
        quantity: 50,
        quantityUnit: 'participants',
        description: 'Digital skills training workshop for rural youth',
        locationGeneralised: 'Community Center, New Delhi',
        submittedById: fieldWorker.id,
        impactState: 'COMPLETED',
        submittedAt: new Date('2026-06-16'),
        independentReviewRequired: true,
      },
    }),
    prisma.activityEvent.upsert({
      where: { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa02' },
      update: {},
      create: {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa02',
        organisationId: org1.id,
        programmeId: prog1.id,
        jobCode: 'TRN-002',
        activityKind: 'TRAINING',
        occurredAt: new Date('2026-07-20'),
        quantity: 30,
        quantityUnit: 'participants',
        description: 'Advanced computer skills training',
        locationGeneralised: 'IT Center, New Delhi',
        submittedById: fieldWorker.id,
        impactState: 'IN_PROGRESS',
        independentReviewRequired: true,
      },
    }),
    prisma.activityEvent.upsert({
      where: { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa03' },
      update: {},
      create: {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa03',
        organisationId: org1.id,
        programmeId: prog2.id,
        jobCode: 'EMP-001',
        activityKind: 'EMPLOYMENT',
        occurredAt: new Date('2026-08-10'),
        quantity: 25,
        quantityUnit: 'women',
        description: 'Entrepreneurship development workshop',
        locationGeneralised: 'Women Center, Mumbai',
        submittedById: fieldWorker2.id,
        impactState: 'PLANNED',
        independentReviewRequired: false,
      },
    }),
    prisma.activityEvent.upsert({
      where: { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa04' },
      update: {},
      create: {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa04',
        organisationId: org3.id,
        programmeId: prog3.id,
        jobCode: 'DIG-001',
        activityKind: 'DIGITAL_LITERACY',
        occurredAt: new Date('2026-09-01'),
        quantity: 100,
        quantityUnit: 'students',
        description: 'Basic computer literacy program for school students',
        locationGeneralised: 'Government School, Bangalore Rural',
        submittedById: orgAdmin2.id,
        impactState: 'COMPLETED',
        submittedAt: new Date('2026-09-02'),
        independentReviewRequired: true,
      },
    }),
    prisma.activityEvent.upsert({
      where: { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa05' },
      update: {},
      create: {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa05',
        organisationId: org3.id,
        programmeId: prog4.id,
        jobCode: 'HLT-001',
        activityKind: 'HEALTHCARE',
        occurredAt: new Date('2025-11-15'),
        quantity: 500,
        quantityUnit: 'patients',
        description: 'Free medical camp in rural area',
        locationGeneralised: 'Primary Health Center, District',
        submittedById: superAdmin.id,
        impactState: 'COMPLETED',
        submittedAt: new Date('2025-11-16'),
        independentReviewRequired: true,
      },
    }),
  ]);

  console.log(`✅ Created ${activities.length} activities`);

  // ============================================
  // 7. Create Funding Sources
  // ============================================
  console.log('💰 Creating funding sources...');

  const fundingSources = await Promise.all([
    prisma.fundingSource.upsert({
      where: { id: 'ffffffff-ffff-ffff-ffff-fffffffffff1' },
      update: {},
      create: {
        id: 'ffffffff-ffff-ffff-ffff-fffffffffff1',
        name: 'Domestic Donations Fund',
        sourceType: 'DOMESTIC_DONATION',
        allowedPurposes: ['FOOD', 'EDUCATION', 'HEALTHCARE', 'OPERATIONS'],
        availableBalance: 5000000,
        currency: 'INR',
        isActive: true,
      },
    }),
    prisma.fundingSource.upsert({
      where: { id: 'ffffffff-ffff-ffff-ffff-fffffffffff2' },
      update: {},
      create: {
        id: 'ffffffff-ffff-ffff-ffff-fffffffffff2',
        name: 'Corporate CSR Fund',
        sourceType: 'CORPORATE_CSR',
        allowedPurposes: ['EDUCATION', 'HEALTHCARE', 'BIO_DIVERSITY'],
        availableBalance: 10000000,
        currency: 'INR',
        isActive: true,
      },
    }),
    prisma.fundingSource.upsert({
      where: { id: 'ffffffff-ffff-ffff-ffff-fffffffffff3' },
      update: {},
      create: {
        id: 'ffffffff-ffff-ffff-ffff-fffffffffff3',
        name: 'Foreign Contribution Fund',
        sourceType: 'FOREIGN_CONTRIBUTION',
        allowedPurposes: ['FOOD', 'EDUCATION', 'HEALTHCARE', 'BIO_DIVERSITY'],
        availableBalance: 3000000,
        currency: 'INR',
        isActive: true,
      },
    }),
  ]);

  const [fs1, fs2, fs3] = fundingSources;
  console.log(`✅ Created ${fundingSources.length} funding sources`);

  // ============================================
  // 8. Create Partners
  // ============================================
  console.log('🤝 Creating partners...');

  const partners = await Promise.all([
    prisma.partner.upsert({
      where: { id: 'pppppppp-pppp-pppp-pppp-ppppppppppp1' },
      update: {},
      create: {
        id: 'pppppppp-pppp-pppp-pppp-ppppppppppp1',
        name: 'Rural Development Trust',
        registrationStatus: 'VERIFIED',
        isActive: true,
        eligiblePurposes: ['EDUCATION', 'HEALTHCARE'],
        csr1Status: 'VERIFIED',
        twelveABStatus: 'VERIFIED',
        eightyGStatus: 'VERIFIED',
      },
    }),
    prisma.partner.upsert({
      where: { id: 'pppppppp-pppp-pppp-pppp-ppppppppppp2' },
      update: {},
      create: {
        id: 'pppppppp-pppp-pppp-pppp-ppppppppppp2',
        name: 'Women Empowerment Society',
        registrationStatus: 'VERIFIED',
        isActive: true,
        eligiblePurposes: ['EDUCATION', 'OPERATIONS'],
        csr1Status: 'VERIFIED',
        twelveABStatus: 'PENDING',
        eightyGStatus: 'VERIFIED',
      },
    }),
    prisma.partner.upsert({
      where: { id: 'pppppppp-pppp-pppp-pppp-ppppppppppp3' },
      update: {},
      create: {
        id: 'pppppppp-pppp-pppp-pppp-ppppppppppp3',
        name: 'Digital India Foundation',
        registrationStatus: 'VERIFIED',
        isActive: true,
        eligiblePurposes: ['EDUCATION', 'BIO_DIVERSITY'],
        csr1Status: 'VERIFIED',
        twelveABStatus: 'VERIFIED',
        eightyGStatus: 'VERIFIED',
      },
    }),
  ]);

  const [partner1, partner2, partner3] = partners;
  console.log(`✅ Created ${partners.length} partners`);

  // ============================================
  // 9. Create Transfers
  // ============================================
  console.log('🔄 Creating transfers...');

  const transfers = await Promise.all([
    prisma.transfer.upsert({
      where: { id: 'dddddddd-dddd-dddd-dddd-ddddddddddd1' },
      update: {},
      create: {
        id: 'dddddddd-dddd-dddd-dddd-ddddddddddd1',
        sourceId: fs1.id,
        partnerId: partner1.id,
        purpose: 'EDUCATION',
        amount: 1000000,
        currency: 'INR',
        isOnwardTransfer: true,
        status: 'RELEASED',
        checkedAt: new Date('2026-05-01'),
        releasedAt: new Date('2026-05-05'),
      },
    }),
    prisma.transfer.upsert({
      where: { id: 'dddddddd-dddd-dddd-dddd-ddddddddddd2' },
      update: {},
      create: {
        id: 'dddddddd-dddd-dddd-dddd-ddddddddddd2',
        sourceId: fs2.id,
        partnerId: partner2.id,
        purpose: 'HEALTHCARE',
        amount: 2000000,
        currency: 'INR',
        isOnwardTransfer: true,
        status: 'RELEASED',
        checkedAt: new Date('2026-06-01'),
        releasedAt: new Date('2026-06-10'),
      },
    }),
    prisma.transfer.upsert({
      where: { id: 'dddddddd-dddd-dddd-dddd-ddddddddddd3' },
      update: {},
      create: {
        id: 'dddddddd-dddd-dddd-dddd-ddddddddddd3',
        sourceId: fs3.id,
        partnerId: partner3.id,
        purpose: 'EDUCATION',
        amount: 1500000,
        currency: 'INR',
        isOnwardTransfer: true,
        status: 'PROPOSED',
      },
    }),
  ]);

  const [transfer1, transfer2, transfer3] = transfers;
  console.log(`✅ Created ${transfers.length} transfers`);

  // ============================================
  // 10. Create Disbursement Schedules
  // ============================================
  console.log('📅 Creating disbursement schedules...');

  await Promise.all([
    prisma.disbursementSchedule.upsert({
      where: { id: 'dddddddd-dddd-dddd-dddd-ddddddddddd1' },
      update: {},
      create: {
        id: 'dddddddd-dddd-dddd-dddd-ddddddddddd1',
        transferId: transfer1.id,
        scheduledDate: new Date('2026-05-15'),
        amount: 500000,
        status: 'PROCESSED',
        processedAt: new Date('2026-05-15'),
        notes: 'First tranche for education programme',
      },
    }),
    prisma.disbursementSchedule.upsert({
      where: { id: 'dddddddd-dddd-dddd-dddd-ddddddddddd2' },
      update: {},
      create: {
        id: 'dddddddd-dddd-dddd-dddd-ddddddddddd2',
        transferId: transfer1.id,
        scheduledDate: new Date('2026-08-15'),
        amount: 500000,
        status: 'SCHEDULED',
        notes: 'Second tranche for education programme',
      },
    }),
    prisma.disbursementSchedule.upsert({
      where: { id: 'dddddddd-dddd-dddd-dddd-ddddddddddd3' },
      update: {},
      create: {
        id: 'dddddddd-dddd-dddd-dddd-ddddddddddd3',
        transferId: transfer2.id,
        scheduledDate: new Date('2026-06-20'),
        amount: 1000000,
        status: 'PROCESSED',
        processedAt: new Date('2026-06-20'),
        notes: 'Healthcare programme funding',
      },
    }),
    prisma.disbursementSchedule.upsert({
      where: { id: 'dddddddd-dddd-dddd-dddd-ddddddddddd4' },
      update: {},
      create: {
        id: 'dddddddd-dddd-dddd-dddd-ddddddddddd4',
        transferId: transfer2.id,
        scheduledDate: new Date('2026-09-20'),
        amount: 1000000,
        status: 'PENDING',
        notes: 'Second tranche for healthcare',
      },
    }),
  ]);

  console.log('✅ Created disbursement schedules');

  // ============================================
  // 11. Create Ledger Accounts
  // ============================================
  console.log('📚 Creating ledger accounts...');

  const accounts = await Promise.all([
    // Asset accounts
    prisma.ledgerAccount.upsert({
      where: { organisationId_code: { organisationId: org1.id, code: '1000' } },
      update: {},
      create: {
        code: '1000',
        name: 'Cash and Bank',
        description: 'Cash on hand and bank balances',
        type: 'ASSET',
        isActive: true,
        currency: 'INR',
        organisationId: org1.id,
      },
    }),
    prisma.ledgerAccount.upsert({
      where: { organisationId_code: { organisationId: org1.id, code: '1100' } },
      update: {},
      create: {
        code: '1100',
        name: 'Accounts Receivable',
        description: 'Amounts due from donors and partners',
        type: 'ASSET',
        isActive: true,
        currency: 'INR',
        organisationId: org1.id,
      },
    }),
    prisma.ledgerAccount.upsert({
      where: { organisationId_code: { organisationId: org1.id, code: '1200' } },
      update: {},
      create: {
        code: '1200',
        name: 'Prepaid Expenses',
        description: 'Expenses paid in advance',
        type: 'ASSET',
        isActive: true,
        currency: 'INR',
        organisationId: org1.id,
      },
    }),
    // Liability accounts
    prisma.ledgerAccount.upsert({
      where: { organisationId_code: { organisationId: org1.id, code: '2000' } },
      update: {},
      create: {
        code: '2000',
        name: 'Accounts Payable',
        description: 'Amounts owed to vendors and partners',
        type: 'LIABILITY',
        isActive: true,
        currency: 'INR',
        organisationId: org1.id,
      },
    }),
    prisma.ledgerAccount.upsert({
      where: { organisationId_code: { organisationId: org1.id, code: '2100' } },
      update: {},
      create: {
        code: '2100',
        name: 'Deferred Revenue',
        description: 'Grant funds received but not yet earned',
        type: 'LIABILITY',
        isActive: true,
        currency: 'INR',
        organisationId: org1.id,
      },
    }),
    // Equity accounts
    prisma.ledgerAccount.upsert({
      where: { organisationId_code: { organisationId: org1.id, code: '3000' } },
      update: {},
      create: {
        code: '3000',
        name: 'General Fund',
        description: 'Unrestricted net assets',
        type: 'EQUITY',
        isActive: true,
        currency: 'INR',
        organisationId: org1.id,
      },
    }),
    prisma.ledgerAccount.upsert({
      where: { organisationId_code: { organisationId: org1.id, code: '3100' } },
      update: {},
      create: {
        code: '3100',
        name: 'Restricted Funds',
        description: 'Donor-restricted net assets',
        type: 'EQUITY',
        isActive: true,
        currency: 'INR',
        organisationId: org1.id,
      },
    }),
    // Revenue accounts
    prisma.ledgerAccount.upsert({
      where: { organisationId_code: { organisationId: org1.id, code: '4000' } },
      update: {},
      create: {
        code: '4000',
        name: 'Grant Revenue',
        description: 'Revenue from grants and donations',
        type: 'REVENUE',
        isActive: true,
        currency: 'INR',
        organisationId: org1.id,
      },
    }),
    prisma.ledgerAccount.upsert({
      where: { organisationId_code: { organisationId: org1.id, code: '4100' } },
      update: {},
      create: {
        code: '4100',
        name: 'Programme Revenue',
        description: 'Revenue from programme activities',
        type: 'REVENUE',
        isActive: true,
        currency: 'INR',
        organisationId: org1.id,
      },
    }),
    // Expense accounts
    prisma.ledgerAccount.upsert({
      where: { organisationId_code: { organisationId: org1.id, code: '5000' } },
      update: {},
      create: {
        code: '5000',
        name: 'Programme Expenses',
        description: 'Direct programme implementation costs',
        type: 'EXPENSE',
        isActive: true,
        currency: 'INR',
        organisationId: org1.id,
      },
    }),
    prisma.ledgerAccount.upsert({
      where: { organisationId_code: { organisationId: org1.id, code: '5100' } },
      update: {},
      create: {
        code: '5100',
        name: 'Administrative Expenses',
        description: 'General and administrative costs',
        type: 'EXPENSE',
        isActive: true,
        currency: 'INR',
        organisationId: org1.id,
      },
    }),
    prisma.ledgerAccount.upsert({
      where: { organisationId_code: { organisationId: org1.id, code: '5200' } },
      update: {},
      create: {
        code: '5200',
        name: 'Fundraising Expenses',
        description: 'Costs related to fundraising activities',
        type: 'EXPENSE',
        isActive: true,
        currency: 'INR',
        organisationId: org1.id,
      },
    }),
  ]);

  const cashAccount = accounts.find(a => a.code === '1000');
  const grantRevenueAccount = accounts.find(a => a.code === '4000');
  const programmeExpenseAccount = accounts.find(a => a.code === '5000');
  const deferredRevenueAccount = accounts.find(a => a.code === '2100');
  const accountsPayableAccount = accounts.find(a => a.code === '2000');

  console.log(`✅ Created ${accounts.length} ledger accounts`);

  // ============================================
  // 12. Create Ledger Entries
  // ============================================
  console.log('📝 Creating ledger entries...');

  await Promise.all([
    // Entry 1: Grant received
    prisma.ledgerEntry.upsert({
      where: { id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee' },
      update: {},
      create: {
        id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
        entryType: 'DEBIT',
        amount: 1000000,
        currency: 'INR',
        description: 'Grant received from Domestic Donations Fund',
        reference: 'GRANT-2026-001',
        referenceType: 'TRANSFER',
        referenceId: transfer1.id,
        entryDate: new Date('2026-05-05'),
        postedAt: new Date('2026-05-05'),
        isPosted: true,
        accountId: cashAccount.id,
        organisationId: org1.id,
      },
    }),
    prisma.ledgerEntry.upsert({
      where: { id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeee0004' },
      update: {},
      create: {
        id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeee0004',
        entryType: 'CREDIT',
        amount: 1000000,
        currency: 'INR',
        description: 'Grant revenue recognized',
        reference: 'GRANT-2026-001',
        referenceType: 'TRANSFER',
        referenceId: transfer1.id,
        entryDate: new Date('2026-05-05'),
        postedAt: new Date('2026-05-05'),
        isPosted: true,
        accountId: grantRevenueAccount.id,
        organisationId: org1.id,
      },
    }),
    // Entry 2: Programme expense
    prisma.ledgerEntry.upsert({
      where: { id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeee0004' },
      update: {},
      create: {
        id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeee0004',
        entryType: 'DEBIT',
        amount: 500000,
        currency: 'INR',
        description: 'First tranche disbursement for education programme',
        reference: 'DS-1',
        referenceType: 'DISBURSEMENT',
        referenceId: 'dddddddd-dddd-dddd-dddd-ddddddddddd1',
        entryDate: new Date('2026-05-15'),
        postedAt: new Date('2026-05-15'),
        isPosted: true,
        accountId: programmeExpenseAccount.id,
        organisationId: org1.id,
      },
    }),
    prisma.ledgerEntry.upsert({
      where: { id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeee0004' },
      update: {},
      create: {
        id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeee0004',
        entryType: 'CREDIT',
        amount: 500000,
        currency: 'INR',
        description: 'Cash disbursed for programme expenses',
        reference: 'DS-1',
        referenceType: 'DISBURSEMENT',
        referenceId: 'dddddddd-dddd-dddd-dddd-ddddddddddd1',
        entryDate: new Date('2026-05-15'),
        postedAt: new Date('2026-05-15'),
        isPosted: true,
        accountId: cashAccount.id,
        organisationId: org1.id,
      },
    }),
    // Entry 3: Deferred revenue for pending tranche
    prisma.ledgerEntry.upsert({
      where: { id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeee0005' },
      update: {},
      create: {
        id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeee0005',
        entryType: 'DEBIT',
        amount: 500000,
        currency: 'INR',
        description: 'Grant receivable for second tranche',
        reference: 'DS-2',
        referenceType: 'DISBURSEMENT',
        referenceId: 'dddddddd-dddd-dddd-dddd-ddddddddddd2',
        entryDate: new Date('2026-05-15'),
        postedAt: new Date('2026-05-15'),
        isPosted: true,
        accountId: accounts.find(a => a.code === '1100').id,
        organisationId: org1.id,
      },
    }),
    prisma.ledgerEntry.upsert({
      where: { id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee6' },
      update: {},
      create: {
        id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee6',
        entryType: 'CREDIT',
        amount: 500000,
        currency: 'INR',
        description: 'Deferred revenue for scheduled disbursement',
        reference: 'DS-2',
        referenceType: 'DISBURSEMENT',
        referenceId: 'dddddddd-dddd-dddd-dddd-ddddddddddd2',
        entryDate: new Date('2026-05-15'),
        postedAt: new Date('2026-05-15'),
        isPosted: true,
        accountId: deferredRevenueAccount.id,
        organisationId: org1.id,
      },
    }),
    // Entry 4: Healthcare grant
    prisma.ledgerEntry.upsert({
      where: { id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeee0007' },
      update: {},
      create: {
        id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeee0007',
        entryType: 'DEBIT',
        amount: 2000000,
        currency: 'INR',
        description: 'Healthcare grant received from CSR Fund',
        reference: 'GRANT-2026-002',
        referenceType: 'TRANSFER',
        referenceId: transfer2.id,
        entryDate: new Date('2026-06-10'),
        postedAt: new Date('2026-06-10'),
        isPosted: true,
        accountId: cashAccount.id,
        organisationId: org1.id,
      },
    }),
    prisma.ledgerEntry.upsert({
      where: { id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee8' },
      update: {},
      create: {
        id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee8',
        entryType: 'CREDIT',
        amount: 2000000,
        currency: 'INR',
        description: 'CSR grant revenue recognized',
        reference: 'GRANT-2026-002',
        referenceType: 'TRANSFER',
        referenceId: transfer2.id,
        entryDate: new Date('2026-06-10'),
        postedAt: new Date('2026-06-10'),
        isPosted: true,
        accountId: grantRevenueAccount.id,
        organisationId: org1.id,
      },
    }),
    // Entry 5: Healthcare disbursement
    prisma.ledgerEntry.upsert({
      where: { id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee9' },
      update: {},
      create: {
        id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee9',
        entryType: 'DEBIT',
        amount: 1000000,
        currency: 'INR',
        description: 'Healthcare programme disbursement',
        reference: 'DS-3',
        referenceType: 'DISBURSEMENT',
        referenceId: 'dddddddd-dddd-dddd-dddd-ddddddddddd3',
        entryDate: new Date('2026-06-20'),
        postedAt: new Date('2026-06-20'),
        isPosted: true,
        accountId: programmeExpenseAccount.id,
        organisationId: org1.id,
      },
    }),
    prisma.ledgerEntry.upsert({
      where: { id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeee0010' },
      update: {},
      create: {
        id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeee0010',
        entryType: 'CREDIT',
        amount: 1000000,
        currency: 'INR',
        description: 'Cash disbursed for healthcare programme',
        reference: 'DS-3',
        referenceType: 'DISBURSEMENT',
        referenceId: 'dddddddd-dddd-dddd-dddd-ddddddddddd3',
        entryDate: new Date('2026-06-20'),
        postedAt: new Date('2026-06-20'),
        isPosted: true,
        accountId: cashAccount.id,
        organisationId: org1.id,
      },
    }),
  ]);

  console.log('✅ Created ledger entries');

  // ============================================
  // 13. Create Contributions
  // ============================================
  console.log('💝 Creating contributions...');

  const fundPools = await Promise.all([
    prisma.fundPool.upsert({
      where: { id: 'ffffffff-ffff-ffff-ffff-fffffffffff1' },
      update: {},
      create: {
        id: 'ffffffff-ffff-ffff-ffff-fffffffffff1',
        name: 'Education Fund',
        description: 'Fund for educational programmes',
      },
    }),
    prisma.fundPool.upsert({
      where: { id: 'ffffffff-ffff-ffff-ffff-fffffffffff2' },
      update: {},
      create: {
        id: 'ffffffff-ffff-ffff-ffff-fffffffffff2',
        name: 'Healthcare Fund',
        description: 'Fund for healthcare initiatives',
      },
    }),
    prisma.fundPool.upsert({
      where: { id: 'ffffffff-ffff-ffff-ffff-fffffffffff3' },
      update: {},
      create: {
        id: 'ffffffff-ffff-ffff-ffff-fffffffffff3',
        name: 'Operations Fund',
        description: 'General operations fund',
      },
    }),
  ]);

  const [eduFund, healthFund, opsFund] = fundPools;

  await Promise.all([
    prisma.contribution.upsert({
      where: { id: 'cccccccc-cccc-cccc-cccc-ccccccccccc1' },
      update: {},
      create: {
        id: 'cccccccc-cccc-cccc-cccc-ccccccccccc1',
        referenceCode: 'CONT-2026-001',
        source: 'Individual Donor',
        purpose: 'EDUCATION',
        totalAmount: 100000,
        isSimulated: false,
        allocations: {
          create: [
            { fundPoolId: eduFund.id, amount: 70000 },
            { fundPoolId: opsFund.id, amount: 30000 },
          ],
        },
      },
    }),
    prisma.contribution.upsert({
      where: { id: 'cccccccc-cccc-cccc-cccc-ccccccccccc2' },
      update: {},
      create: {
        id: 'cccccccc-cccc-cccc-cccc-ccccccccccc2',
        referenceCode: 'CONT-2026-002',
        source: 'Corporate CSR',
        purpose: 'HEALTHCARE',
        totalAmount: 500000,
        isSimulated: false,
        allocations: {
          create: [
            { fundPoolId: healthFund.id, amount: 450000 },
            { fundPoolId: opsFund.id, amount: 50000 },
          ],
        },
      },
    }),
    prisma.contribution.upsert({
      where: { id: 'cccccccc-cccc-cccc-cccc-ccccccccccc3' },
      update: {},
      create: {
        id: 'cccccccc-cccc-cccc-cccc-ccccccccccc3',
        referenceCode: 'CONT-2026-003',
        source: 'Foundation Grant',
        purpose: 'EDUCATION',
        totalAmount: 200000,
        isSimulated: true,
        allocations: {
          create: [
            { fundPoolId: eduFund.id, amount: 200000 },
          ],
        },
      },
    }),
  ]);

  console.log('✅ Created contributions and fund pools');

  // ============================================
  // 14. Create Compliance Records
  // ============================================
  console.log('📋 Creating compliance records...');

  await Promise.all([
    prisma.compliance.upsert({
      where: { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1' },
      update: {},
      create: {
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
        requirement: 'FCRA Registration',
        description: 'Foreign Contribution Regulation Act registration renewal',
        status: 'COMPLIANT',
        dueDate: new Date('2026-12-31'),
        completedAt: new Date('2026-01-15'),
        entityType: 'ORGANISATION',
        entityId: org1.id,
      },
    }),
    prisma.compliance.upsert({
      where: { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2' },
      update: {},
      create: {
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2',
        requirement: '12A/80G Certificate',
        description: 'Income tax exemption certificate renewal',
        status: 'COMPLIANT',
        dueDate: new Date('2026-09-30'),
        completedAt: new Date('2026-03-01'),
        entityType: 'ORGANISATION',
        entityId: org1.id,
      },
    }),
    prisma.compliance.upsert({
      where: { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3' },
      update: {},
      create: {
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3',
        requirement: 'CSR-1 Registration',
        description: 'CSR registration for receiving corporate funds',
        status: 'PENDING_REVIEW',
        dueDate: new Date('2026-06-30'),
        entityType: 'ORGANISATION',
        entityId: org2.id,
      },
    }),
    prisma.compliance.upsert({
      where: { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4' },
      update: {},
      create: {
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4',
        requirement: 'Programme Audit',
        description: 'Annual programme audit for Test Programme',
        status: 'PENDING_REVIEW',
        dueDate: new Date('2026-07-31'),
        entityType: 'PROGRAMME',
        entityId: prog1.id,
      },
    }),
    prisma.compliance.upsert({
      where: { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb5' },
      update: {},
      create: {
        id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb5',
        requirement: 'Activity Verification',
        description: 'Field verification of completed training activities',
        status: 'COMPLIANT',
        dueDate: new Date('2026-06-30'),
        completedAt: new Date('2026-06-20'),
        entityType: 'ACTIVITY',
        entityId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa01',
      },
    }),
  ]);

  console.log('✅ Created compliance records');

  // ============================================
  // 15. Create Attestations
  // ============================================
  console.log('✅ Creating attestations...');

  await Promise.all([
    prisma.attestation.upsert({
      where: { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa01' },
      update: {},
      create: {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa01',
        activityId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa01',
        level: 'FIELD_VERIFICATION',
        decision: 'VERIFIED',
        reviewerId: orgAdmin.id,
        decisionReason: 'Field visit confirmed 50 participants attended training',
        evidenceReviewed: ['evidence-1', 'evidence-2'],
      },
    }),
    prisma.attestation.upsert({
      where: { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa02' },
      update: {},
      create: {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa02',
        activityId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa01',
        level: 'PROGRAMME_REVIEW',
        decision: 'VERIFIED',
        reviewerId: superAdmin.id,
        decisionReason: 'Programme manager review approved field verification',
        evidenceReviewed: ['evidence-1', 'evidence-2', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa01'],
      },
    }),
    prisma.attestation.upsert({
      where: { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa03' },
      update: {},
      create: {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa03',
        activityId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaa04',
        level: 'FIELD_VERIFICATION',
        decision: 'VERIFIED',
        reviewerId: orgAdmin2.id,
        decisionReason: 'School records confirm 100 students completed digital literacy',
        evidenceReviewed: ['evidence-3', 'evidence-4'],
      },
    }),
  ]);

  console.log('✅ Created attestations');

  // ============================================
  // 16. Create Assignment Tasks
  // ============================================
  console.log('📋 Creating assignment tasks...');

  const assignments = await prisma.programmeAssignment.findMany({
    where: { isActive: true },
  });

  let taskCounter = 0;
  for (const assignment of assignments) {
    const hex1 = taskCounter.toString(16).padStart(1, '0');
    const hex2 = (taskCounter + 1).toString(16).padStart(1, '0');
    const hex3 = (taskCounter + 2).toString(16).padStart(1, '0');
    taskCounter += 3;

    const task1Id = `ffffffff-ffff-ffff-ffff-fffffffffff${hex1}`;
    const task2Id = `ffffffff-ffff-ffff-ffff-fffffffffff${hex2}`;
    const task3Id = `ffffffff-ffff-ffff-ffff-fffffffffff${hex3}`;

    await Promise.all([
      prisma.assignmentTask.upsert({
        where: { id: task1Id },
        update: {},
        create: {
          id: task1Id,
          title: 'Conduct baseline survey',
          description: 'Complete baseline survey for programme beneficiaries',
          status: 'COMPLETED',
          priority: 1,
          dueDate: new Date('2026-05-31'),
          completedAt: new Date('2026-05-28'),
          assignmentId: assignment.id,
          assigneeId: assignment.userId,
        },
      }),
      prisma.assignmentTask.upsert({
        where: { id: task2Id },
        update: {},
        create: {
          id: task2Id,
          title: 'Organize training sessions',
          description: 'Plan and execute monthly training sessions',
          status: 'IN_PROGRESS',
          priority: 2,
          dueDate: new Date('2026-08-31'),
          assignmentId: assignment.id,
          assigneeId: assignment.userId,
        },
      }),
      prisma.assignmentTask.upsert({
        where: { id: task3Id },
        update: {},
        create: {
          id: task3Id,
          title: 'Submit monthly report',
          description: 'Compile and submit monthly progress report',
          status: 'PENDING',
          priority: 3,
          dueDate: new Date('2026-07-05'),
          assignmentId: assignment.id,
          assigneeId: assignment.userId,
        },
      }),
    ]);
  }

  console.log('✅ Created assignment tasks');

  // ============================================
  // 17. Create Grant Applications (Legacy)
  // ============================================
  console.log('📄 Creating grant applications...');

  // Note: GrantApplication model may not exist in current schema
  // This is kept for backward compatibility

  console.log('✅ Grant applications skipped (legacy module)');

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📋 Summary:');
  console.log(`   Users: ${users.length}`);
  console.log(`   Organisations: ${organisations.length}`);
  console.log(`   Programmes: ${programmes.length}`);
  console.log(`   Activities: ${activities.length}`);
  console.log(`   Funding Sources: ${fundingSources.length}`);
  console.log(`   Partners: ${partners.length}`);
  console.log(`   Transfers: ${transfers.length}`);
  console.log(`   Ledger Accounts: ${accounts.length}`);
  console.log(`   Fund Pools: ${fundPools.length}`);
  console.log(`   Contributions: 3`);
  console.log(`   Compliance Records: 5`);
  console.log(`   Attestations: 3`);
  console.log(`   Assignment Tasks: ${assignments.length * 3}`);
  console.log('\n🔑 Demo Credentials:');
  console.log('   Super Admin: superadmin@loveall.org / password123');
  console.log('   Org Admin: orgadmin@test.org / password123');
  console.log('   Field Worker: fieldworker@test.org / password123');
  console.log('   Regular User: user@test.org / password123');
  console.log('   Org Admin 2: orgadmin2@test.org / password123');
  console.log('   Field Worker 2: fieldworker2@test.org / password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });