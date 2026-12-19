import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/common/security/crypto.util';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const mahalluData = {
    slug: 'Alloor Mahallu',
    name: 'Alloor Juma Masjid & Mahallu Jama-ath',
    nameMl: 'അല്ലൂർ ജുമാ മസ്ജിദ് & മഹല്ല് ജമാഅത്ത്',
    registrationNumber: 'KWB-MLP-2048/1984',
    tagline: 'Serving faith, family welfare, and community harmony since 1984.',
    taglineMl: '1984 മുതൽ വിശ്വാസത്തിനും കുടുംബക്ഷേമത്തിനും സാമൂഹിക ഐക്യത്തിനും വേണ്ടി.',
    aboutSummary:
      'ദൈനംദിന നമസ്കാരങ്ങൾ, മദ്രസാ വിദ്യാഭ്യാസം, കുടുംബക്ഷേമ പ്രവർത്തനങ്ങൾ, വിവാഹ-സർട്ടിഫിക്കറ്റ് സേവനങ്ങൾ, മഹല്ലിലെ കുടുംബങ്ങൾക്കായുള്ള വിവിധ സഹായ പദ്ധതികൾ എന്നിവയിലൂടെ ഒരുമയോടെ മുന്നേറാം.',
    aboutHistory:
      'Established in 1984 by local elders in Alloor, the Mahallu began as a modest prayer hall and evening Maktab. Over four decades it has grown into an active community institution running Darul Huda Madrasa, an emergency medical aid wing, a family registry covering local wards, and annual Ramadan & Qurbani relief drives.',
    address: 'Masjid Road, Alloor, Tirur Taluk, Malappuram, Kerala',
    district: 'Malappuram',
    pincode: '676109',
    phone: '+91 494 242 5108',
    email: 'office@alloormahallu.example.org',
    officeHours: 'Saturday – Thursday: 9:30 AM – 1:00 PM & 4:30 PM – 6:30 PM',
    masjidName: 'Alloor Juma Masjid',
    khatheebName: 'Usthad Basheer Baqawi',
    primaryColor: '#064E3B',
    isActive: true,
  };

  const legacyMahallu = await prisma.mahallu.findUnique({
    where: { slug: 'puthanpally-mahallu' },
  });

  const mahallu = legacyMahallu
    ? await prisma.mahallu.update({
        where: { id: legacyMahallu.id },
        data: mahalluData,
      })
    : await prisma.mahallu.upsert({
        where: { slug: 'Alloor Mahallu' },
        update: {
          name: mahalluData.name,
          nameMl: mahalluData.nameMl,
          tagline: mahalluData.tagline,
          taglineMl: mahalluData.taglineMl,
          aboutSummary: mahalluData.aboutSummary,
          aboutHistory: mahalluData.aboutHistory,
          address: mahalluData.address,
          masjidName: mahalluData.masjidName,
          khatheebName: mahalluData.khatheebName,
          email: mahalluData.email,
          primaryColor: mahalluData.primaryColor,
        },
        create: mahalluData,
      });

  await prisma.prayerTiming.upsert({
    where: { mahalluId: mahallu.id },
    update: {},
    create: {
      mahalluId: mahallu.id,
      fajrAdhan: '05:05 AM',
      fajrIqamah: '05:25 AM',
      dhuhrAdhan: '12:25 PM',
      dhuhrIqamah: '12:45 PM',
      asrAdhan: '03:50 PM',
      asrIqamah: '04:05 PM',
      maghribAdhan: '06:12 PM',
      maghribIqamah: '06:17 PM',
      ishaAdhan: '07:32 PM',
      ishaIqamah: '07:50 PM',
      jumuahKhutbah: '12:30 PM',
      jumuahIqamah: '01:05 PM',
      effectiveLabel: 'Malappuram Standard Timetable · Updated December 2026',
    },
  });

  const existingCommittee = await prisma.committeeMember.count({
    where: { mahalluId: mahallu.id },
  });
  if (existingCommittee === 0) {
    await prisma.committeeMember.createMany({
      data: [
        {
          mahalluId: mahallu.id,
          name: 'Haji Abdulla Kunhi K.',
          nameMl: 'ഹാജി അബ്ദുള്ള കുഞ്ഞി കെ.',
          roleTitle: 'President',
          roleTitleMl: 'പ്രസിഡന്റ്',
          termLabel: '2025 – 2028',
          phonePublic: '+91 98470 10001',
          emailPublic: 'president@puthanpallymahallu.example.org',
          isPublic: true,
          sortOrder: 1,
        },
        {
          mahalluId: mahallu.id,
          name: 'Muhammed Ashraf P.',
          nameMl: 'മുഹമ്മദ് അഷ്റഫ് പി.',
          roleTitle: 'General Secretary',
          roleTitleMl: 'ജനറൽ സെക്രട്ടറി',
          termLabel: '2025 – 2028',
          phonePublic: '+91 98470 10002',
          emailPublic: 'secretary@puthanpallymahallu.example.org',
          isPublic: true,
          sortOrder: 2,
        },
        {
          mahalluId: mahallu.id,
          name: 'C. H. Abdul Majeed',
          nameMl: 'സി. എച്ച്. അബ്ദുൽ മജീദ്',
          roleTitle: 'Treasurer',
          roleTitleMl: 'ട്രഷറർ',
          termLabel: '2025 – 2028',
          phonePublic: '+91 98470 10003',
          emailPublic: 'treasurer@puthanpallymahallu.example.org',
          isPublic: true,
          sortOrder: 3,
        },
        {
          mahalluId: mahallu.id,
          name: 'Usthad Basheer Baqawi',
          nameMl: 'ഉസ്താദ് ബഷീർ ബാഖവി',
          roleTitle: 'Chief Khatheeb & Khazi Representative',
          roleTitleMl: 'ചീഫ് ഖത്തീബ്',
          termLabel: 'Ex-officio',
          phonePublic: '+91 98470 10004',
          isPublic: true,
          sortOrder: 4,
        },
        {
          mahalluId: mahallu.id,
          name: 'Najeeb Rahman T.',
          nameMl: 'നജീബ് റഹ്മാൻ ടി.',
          roleTitle: 'Joint Secretary (Welfare & Relief)',
          roleTitleMl: 'ജോയിന്റ് സെക്രട്ടറി (ക്ഷേമം)',
          termLabel: '2025 – 2028',
          phonePublic: '+91 98470 10005',
          isPublic: true,
          sortOrder: 5,
        },
        {
          mahalluId: mahallu.id,
          name: 'K. V. Shamsudheen',
          nameMl: 'കെ. വി. ശംസുദ്ദീൻ',
          roleTitle: 'Madrasa Committee Convener',
          roleTitleMl: 'മദ്രസ കമ്മിറ്റി കൺവീനർ',
          termLabel: '2025 – 2028',
          phonePublic: '+91 98470 10006',
          isPublic: true,
          sortOrder: 6,
        },
      ],
    });
  } else {
    await prisma.committeeMember.updateMany({
      where: { mahalluId: mahallu.id, name: 'Usthad Basheer Hudawi' },
      data: { name: 'Usthad Basheer Baqawi', nameMl: 'ഉസ്താദ് ബഷീർ ബാഖവി' },
    });
  }

  const existingAnnouncements = await prisma.announcement.count({
    where: { mahalluId: mahallu.id },
  });
  if (existingAnnouncements === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          mahalluId: mahallu.id,
          title: 'Annual General Body Meeting & Financial Audit Presentation',
          titleMl: 'വാർഷിക പൊതുയോഗവും കണക്ക് അവതരണവും',
          summary:
            'All registered family heads are invited to attend the annual review after Maghrib prayer on 14 December 2026.',
          body: 'The Executive Committee will present the 2025–2026 audited income and expenditure summary, Madrasa maintenance report, and upcoming welfare fund allocations. Printed copies of the summary will be available at the Mahallu office.',
          category: 'General Body',
          isPublic: true,
          isPinned: true,
        },
        {
          mahalluId: mahallu.id,
          title: 'Darul Huda Madrasa New Academic Year Admissions Open',
          titleMl: 'ദാറുൽ ഹുദാ മദ്രസ പുതിയ അധ്യയന വർഷ പ്രവേശനം',
          summary:
            'Applications for Class 1 and pre-school batches are accepted at the Madrasa office until 28 December 2026.',
          body: 'Parents residing within Puthanpally Mahallu wards may collect admission forms during morning Madrasa hours (7:00 AM – 9:00 AM) or submit a service request through the Member Portal.',
          category: 'Madrasa',
          isPublic: true,
          isPinned: false,
        },
        {
          mahalluId: mahallu.id,
          title: 'Monthly Medical Aid Distribution Window',
          titleMl: 'പ്രതിമാസ ചികിത്സാ സഹായ വിതരണം',
          summary:
            'Approved monthly dialysis and chronic-care assistance stipends will be disbursed on the first Saturday of the month.',
          body: 'Beneficiary families or authorized representatives may collect stipends from the Mahallu office between 10:00 AM and 12:30 PM with their Mahallu family card.',
          category: 'Welfare',
          isPublic: false,
          isPinned: false,
        },
      ],
    });
  }

  const existingEvents = await prisma.event.count({
    where: { mahalluId: mahallu.id },
  });
  if (existingEvents === 0) {
    await prisma.event.createMany({
      data: [
        {
          mahalluId: mahallu.id,
          title: 'Annual Mahallu General Body & Welfare Review',
          titleMl: 'മഹല്ല് വാർഷിക പൊതുയോഗം',
          description:
            'Annual congregation of household heads for committee reporting, audit approval, and ward volunteer coordination.',
          venue: 'Puthanpally Central Juma Masjid Hall',
          startsAt: new Date('2026-12-14T13:00:00.000Z'),
          endsAt: new Date('2026-12-14T15:00:00.000Z'),
          isPublic: true,
        },
        {
          mahalluId: mahallu.id,
          title: 'Youth & Family Legal Literacy Workshop',
          titleMl: 'കുടുംബ-യുവജന ബോധവൽക്കരണ സെമിനാർ',
          description:
            'Guidance session on civil documentation, scholarship portals, and family financial planning.',
          venue: 'Darul Huda Madrasa Auditorium',
          startsAt: new Date('2026-12-20T04:30:00.000Z'),
          endsAt: new Date('2026-12-20T07:00:00.000Z'),
          isPublic: true,
        },
        {
          mahalluId: mahallu.id,
          title: 'Free Eye Screening & Blood Donation Camp',
          titleMl: 'സൗജന്യ നേത്രപരിശോധന & രക്തദാന ക്യാമ്പ്',
          description:
            'Joint community health camp organized with district medical volunteers. Open to all local residents.',
          venue: 'Puthanpally Community Hall',
          startsAt: new Date('2026-12-27T03:30:00.000Z'),
          endsAt: new Date('2026-12-27T08:00:00.000Z'),
          isPublic: true,
        },
      ],
    });
  }

  const family1 = await prisma.family.upsert({
    where: { mahalluId_familyCode: { mahalluId: mahallu.id, familyCode: 'PM-101' } },
    update: {},
    create: {
      mahalluId: mahallu.id,
      familyCode: 'PM-101',
      houseName: 'Darussalam House',
      houseNameMl: 'ദാറുസ്സലാം ഹൗസ്',
      wardName: 'Ward 2 · Mosque Road',
      addressLine: 'Near Old Post Office, Puthanpally PO, 676109',
      rationCategory: 'APL',
      monthlyVari: 250,
      status: 'ACTIVE',
    },
  });

  const family2 = await prisma.family.upsert({
    where: { mahalluId_familyCode: { mahalluId: mahallu.id, familyCode: 'PM-102' } },
    update: {},
    create: {
      mahalluId: mahallu.id,
      familyCode: 'PM-102',
      houseName: 'Baitul Noor',
      houseNameMl: 'ബൈത്തുൽ നൂർ',
      wardName: 'Ward 4 · Canal View',
      addressLine: 'Canal Bund Road, Puthanpally PO, 676109',
      rationCategory: 'BPL',
      monthlyVari: 150,
      status: 'ACTIVE',
    },
  });

  const family3 = await prisma.family.upsert({
    where: { mahalluId_familyCode: { mahalluId: mahallu.id, familyCode: 'PM-103' } },
    update: {},
    create: {
      mahalluId: mahallu.id,
      familyCode: 'PM-103',
      houseName: 'Thayyil Manzil',
      houseNameMl: 'തയ്യിൽ മൻസിൽ',
      wardName: 'Ward 1 · Market Junction',
      addressLine: 'Opposite Cooperative Bank, Puthanpally PO, 676109',
      rationCategory: 'APL',
      monthlyVari: 300,
      status: 'ACTIVE',
    },
  });

  let memberHead1 = await prisma.member.findFirst({
    where: { mahalluId: mahallu.id, familyId: family1.id, isHead: true },
  });
  if (!memberHead1) {
    memberHead1 = await prisma.member.create({
      data: {
        mahalluId: mahallu.id,
        familyId: family1.id,
        fullName: 'Siddique Ali K. M.',
        fullNameMl: 'സിദ്ധീഖ് അലി കെ. എം.',
        relationToHead: 'Self',
        phone: '+91 98470 22001',
        email: 'member@puthanpallymahallu.example.org',
        gender: 'Male',
        age: 46,
        occupation: 'Hardware Merchant',
        bloodGroup: 'O+',
        isHead: true,
      },
    });
    await prisma.member.createMany({
      data: [
        {
          mahalluId: mahallu.id,
          familyId: family1.id,
          fullName: 'Rasiya Beevi S.',
          fullNameMl: 'റസിയ ബീവി എസ്.',
          relationToHead: 'Spouse',
          phone: '+91 98470 22002',
          gender: 'Female',
          age: 41,
          occupation: 'Homemaker',
          bloodGroup: 'A+',
          isHead: false,
        },
        {
          mahalluId: mahallu.id,
          familyId: family1.id,
          fullName: 'Fathima Nihala S.',
          fullNameMl: 'ഫാത്തിമ നിഹാല എസ്.',
          relationToHead: 'Daughter',
          gender: 'Female',
          age: 19,
          occupation: 'B.Com Student',
          bloodGroup: 'O+',
          isHead: false,
        },
        {
          mahalluId: mahallu.id,
          familyId: family1.id,
          fullName: 'Muhammed Sinan S.',
          fullNameMl: 'മുഹമ്മദ് സിനാൻ എസ്.',
          relationToHead: 'Son',
          gender: 'Male',
          age: 13,
          occupation: 'Madrasa Class 7 Student',
          bloodGroup: 'A+',
          isHead: false,
        },
      ],
    });
  }

  let adminMember = await prisma.member.findFirst({
    where: { mahalluId: mahallu.id, familyId: family3.id, isHead: true },
  });
  if (!adminMember) {
    adminMember = await prisma.member.create({
      data: {
        mahalluId: mahallu.id,
        familyId: family3.id,
        fullName: 'Muhammed Ashraf P.',
        fullNameMl: 'മുഹമ്മദ് അഷ്റഫ് പി.',
        relationToHead: 'Self',
        phone: '+91 98470 10002',
        email: 'admin@puthanpallymahallu.example.org',
        gender: 'Male',
        age: 52,
        occupation: 'Retired Headmaster · Mahallu Secretary',
        bloodGroup: 'B+',
        isHead: true,
      },
    });
    await prisma.member.create({
      data: {
        mahalluId: mahallu.id,
        familyId: family2.id,
        fullName: 'Hameed Kutty V.',
        fullNameMl: 'ഹമീദ് കുട്ടി വി.',
        relationToHead: 'Self',
        phone: '+91 98470 33001',
        gender: 'Male',
        age: 58,
        occupation: 'Tailor',
        bloodGroup: 'AB+',
        isHead: true,
      },
    });
  }

  await prisma.user.upsert({
    where: { email: 'member@puthanpallymahallu.example.org' },
    update: {},
    create: {
      mahalluId: mahallu.id,
      email: 'member@puthanpallymahallu.example.org',
      phone: '+91 98470 22001',
      fullName: 'Siddique Ali K. M.',
      fullNameMl: 'സിദ്ധീഖ് അലി കെ. എം.',
      role: 'MEMBER',
      passwordHash: hashPassword('MahalluMember#2026'),
      memberId: memberHead1.id,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@puthanpallymahallu.example.org' },
    update: {},
    create: {
      mahalluId: mahallu.id,
      email: 'admin@puthanpallymahallu.example.org',
      phone: '+91 98470 10002',
      fullName: 'Muhammed Ashraf P.',
      fullNameMl: 'മുഹമ്മദ് അഷ്റഫ് പി.',
      role: 'ADMIN',
      passwordHash: hashPassword('MahalluAdmin#2026'),
      memberId: adminMember.id,
      isActive: true,
    },
  });

  const existingContributions = await prisma.contribution.count({
    where: { mahalluId: mahallu.id },
  });
  if (existingContributions === 0) {
    const c1 = await prisma.contribution.create({
      data: {
        mahalluId: mahallu.id,
        familyId: family1.id,
        title: 'Monthly Mahallu Vari – November 2026',
        type: 'MONTHLY_VARI',
        periodLabel: 'Nov 2026',
        amount: 250,
        paidAmount: 250,
        dueDate: new Date('2026-11-30T00:00:00.000Z'),
        status: 'PAID',
      },
    });
    const c2 = await prisma.contribution.create({
      data: {
        mahalluId: mahallu.id,
        familyId: family1.id,
        title: 'Monthly Mahallu Vari – December 2026',
        type: 'MONTHLY_VARI',
        periodLabel: 'Dec 2026',
        amount: 250,
        paidAmount: 0,
        dueDate: new Date('2026-12-31T00:00:00.000Z'),
        status: 'PENDING',
      },
    });
    const c3 = await prisma.contribution.create({
      data: {
        mahalluId: mahallu.id,
        familyId: family1.id,
        title: 'Madrasa Maintenance Annual Contribution',
        type: 'MADRASA_FEE',
        periodLabel: '2026 – 2027',
        amount: 1000,
        paidAmount: 1000,
        dueDate: new Date('2026-10-31T00:00:00.000Z'),
        status: 'PAID',
      },
    });
    await prisma.contribution.create({
      data: {
        mahalluId: mahallu.id,
        familyId: family2.id,
        title: 'Monthly Mahallu Vari – December 2026',
        type: 'MONTHLY_VARI',
        periodLabel: 'Dec 2026',
        amount: 150,
        paidAmount: 0,
        dueDate: new Date('2026-12-31T00:00:00.000Z'),
        status: 'PENDING',
      },
    });
    const c5 = await prisma.contribution.create({
      data: {
        mahalluId: mahallu.id,
        familyId: family3.id,
        title: 'Welfare & Medical Aid Fund Contribution',
        type: 'WELFARE_FUND',
        periodLabel: 'Q4 2026',
        amount: 2000,
        paidAmount: 2000,
        dueDate: new Date('2026-11-15T00:00:00.000Z'),
        status: 'PAID',
      },
    });

    const p1 = await prisma.payment.create({
      data: {
        mahalluId: mahallu.id,
        contributionId: c1.id,
        familyId: family1.id,
        amount: 250,
        method: 'CASH',
        referenceNo: 'OFF-2026-1104',
        idempotencyKey: 'seed-pay-1',
        status: 'COMPLETED',
        paidAt: new Date('2026-11-08T10:30:00.000Z'),
      },
    });
    const p2 = await prisma.payment.create({
      data: {
        mahalluId: mahallu.id,
        contributionId: c3.id,
        familyId: family1.id,
        amount: 1000,
        method: 'UPI_MANUAL',
        referenceNo: 'UPI-6319204411',
        idempotencyKey: 'seed-pay-2',
        status: 'COMPLETED',
        paidAt: new Date('2026-10-18T11:15:00.000Z'),
      },
    });
    const p3 = await prisma.payment.create({
      data: {
        mahalluId: mahallu.id,
        contributionId: c5.id,
        familyId: family3.id,
        amount: 2000,
        method: 'BANK_TRANSFER',
        referenceNo: 'NEFT-90441822',
        idempotencyKey: 'seed-pay-3',
        status: 'COMPLETED',
        paidAt: new Date('2026-11-12T09:45:00.000Z'),
      },
    });

    await prisma.receipt.createMany({
      data: [
        {
          mahalluId: mahallu.id,
          paymentId: p1.id,
          receiptNumber: 'PM-REC-2026-0412',
          issuedAt: p1.paidAt,
        },
        {
          mahalluId: mahallu.id,
          paymentId: p2.id,
          receiptNumber: 'PM-REC-2026-0389',
          issuedAt: p2.paidAt,
        },
        {
          mahalluId: mahallu.id,
          paymentId: p3.id,
          receiptNumber: 'PM-REC-2026-0419',
          issuedAt: p3.paidAt,
        },
      ],
    });

    // Keep unused reference lint happy
    void c2;
  }

  const memberUser = await prisma.user.findUnique({
    where: { email: 'member@puthanpallymahallu.example.org' },
  });
  const existingRequests = await prisma.serviceRequest.count({
    where: { mahalluId: mahallu.id },
  });
  if (existingRequests === 0 && memberUser) {
    await prisma.serviceRequest.createMany({
      data: [
        {
          mahalluId: mahallu.id,
          familyId: family1.id,
          requesterUserId: memberUser.id,
          category: 'Mahallu Membership Letter',
          subject: 'Residence & Mahallu Membership Certificate for Passport Renewal',
          description:
            'Requesting official Mahallu membership confirmation letter for Siddique Ali K. M. (Family Code PM-101).',
          status: 'COMPLETED',
          assignedTo: 'Muhammed Ashraf P.',
          resolutionNote: 'Signed certificate issued at office counter.',
        },
        {
          mahalluId: mahallu.id,
          familyId: family1.id,
          requesterUserId: memberUser.id,
          category: 'Madrasa Verification',
          subject: 'Madrasa Study Certificate for Scholarship',
          description:
            'Need Madrasa enrollment verification letter for Muhammed Sinan S. (Class 7).',
          status: 'IN_REVIEW',
          assignedTo: 'K. V. Shamsudheen',
        },
      ],
    });
  }

  console.log(`Seeded Mahallu: ${mahallu.name} (${mahallu.id})`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
