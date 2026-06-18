import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Create admin user
  console.log("Creating admin user...");
  const hashedPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@decelpro.com" },
    update: {},
    create: {
      email: "admin@decelpro.com",
      name: "Admin User",
      username: "admin",
      password: hashedPassword,
      role: "ADMIN",
      xp: 1000,
      level: 5,
      rank: "Apprentice",
    },
  });
  console.log(`✅ Created admin user: ${admin.email}`);

  // Create badges
  console.log("Creating badges...");
  const badges = await Promise.all([
    prisma.badge.create({
      data: {
        title: "First Steps",
        description: "Complete your first exam",
        icon: "🎯",
        rarity: "COMMON",
        xpReward: 50,
        requirement: JSON.stringify({ type: "exams_completed", count: 1 }),
        category: "milestone",
      },
    }),
    prisma.badge.create({
      data: {
        title: "Quick Learner",
        description: "Complete 5 exams",
        icon: "⚡",
        rarity: "COMMON",
        xpReward: 100,
        requirement: JSON.stringify({ type: "exams_completed", count: 5 }),
        category: "milestone",
      },
    }),
    prisma.badge.create({
      data: {
        title: "Exam Master",
        description: "Complete 25 exams",
        icon: "📝",
        rarity: "RARE",
        xpReward: 200,
        requirement: JSON.stringify({ type: "exams_completed", count: 25 }),
        category: "milestone",
      },
    }),
    prisma.badge.create({
      data: {
        title: "Week Warrior",
        description: "Maintain a 7-day streak",
        icon: "🔥",
        rarity: "RARE",
        xpReward: 150,
        requirement: JSON.stringify({ type: "streak_achieved", days: 7 }),
        category: "streak",
      },
    }),
    prisma.badge.create({
      data: {
        title: "Streak King",
        description: "Maintain a 30-day streak",
        icon: "👑",
        rarity: "EPIC",
        xpReward: 500,
        requirement: JSON.stringify({ type: "streak_achieved", days: 30 }),
        category: "streak",
      },
    }),
    prisma.badge.create({
      data: {
        title: "Level 10 Champion",
        description: "Reach level 10",
        icon: "🏆",
        rarity: "RARE",
        xpReward: 200,
        requirement: JSON.stringify({ type: "level_reached", level: 10 }),
        category: "level",
      },
    }),
    prisma.badge.create({
      data: {
        title: "Level 50 Legend",
        description: "Reach level 50",
        icon: "💎",
        rarity: "LEGENDARY",
        xpReward: 1000,
        requirement: JSON.stringify({ type: "level_reached", level: 50 }),
        category: "level",
      },
    }),
    prisma.badge.create({
      data: {
        title: "Perfect Score",
        description: "Get 100% on an exam",
        icon: "💯",
        rarity: "RARE",
        xpReward: 150,
        requirement: JSON.stringify({ type: "perfect_exam", count: 1 }),
        category: "performance",
      },
    }),
    prisma.badge.create({
      data: {
        title: "XP Hunter",
        description: "Earn 10,000 total XP",
        icon: "💰",
        rarity: "EPIC",
        xpReward: 300,
        requirement: JSON.stringify({ type: "xp_earned", xp: 10000 }),
        category: "xp",
      },
    }),
  ]);
  console.log(`✅ Created ${badges.length} badges`);

  // Create achievements
  console.log("Creating achievements...");
  const achievements = await Promise.all([
    prisma.achievement.create({
      data: {
        title: "Welcome Aboard",
        description: "Create your account",
        icon: "👋",
        xpReward: 10,
        requirement: JSON.stringify({ type: "registration" }),
        category: "onboarding",
      },
    }),
    prisma.achievement.create({
      data: {
        title: "First Exam",
        description: "Complete your first exam",
        icon: "📝",
        xpReward: 50,
        requirement: JSON.stringify({ type: "exams_completed", count: 1 }),
        category: "milestone",
      },
    }),
    prisma.achievement.create({
      data: {
        title: "Level 5",
        description: "Reach level 5",
        icon: "⭐",
        xpReward: 100,
        requirement: JSON.stringify({ type: "level", level: 5 }),
        category: "level",
      },
    }),
    prisma.achievement.create({
      data: {
        title: "Level 10",
        description: "Reach level 10",
        icon: "🌟",
        xpReward: 200,
        requirement: JSON.stringify({ type: "level", level: 10 }),
        category: "level",
      },
    }),
    prisma.achievement.create({
      data: {
        title: "Level 25",
        description: "Reach level 25",
        icon: "💫",
        xpReward: 500,
        requirement: JSON.stringify({ type: "level", level: 25 }),
        category: "level",
      },
    }),
    prisma.achievement.create({
      data: {
        title: "3-Day Streak",
        description: "Maintain a 3-day streak",
        icon: "🔥",
        xpReward: 50,
        requirement: JSON.stringify({ type: "streak", days: 3 }),
        category: "streak",
      },
    }),
    prisma.achievement.create({
      data: {
        title: "7-Day Streak",
        description: "Maintain a 7-day streak",
        icon: "🔥🔥",
        xpReward: 150,
        requirement: JSON.stringify({ type: "streak", days: 7 }),
        category: "streak",
      },
    }),
  ]);
  console.log(`✅ Created ${achievements.length} achievements`);

  // Create sample course
  console.log("Creating sample course...");
  const course = await prisma.course.create({
    data: {
      title: "JavaScript Fundamentals",
      description: "Learn the basics of JavaScript programming",
      category: "Programming",
      difficulty: "beginner",
      estimatedHours: 10,
      isPublished: true,
    },
  });
  console.log(`✅ Created course: ${course.title}`);

  // Create sample exam
  console.log("Creating sample exam...");
  const exam = await prisma.exam.create({
    data: {
      title: "JavaScript Basics Quiz",
      description: "Test your knowledge of JavaScript fundamentals",
      courseId: course.id,
      timeLimit: 30,
      passingScore: 70,
      difficulty: "beginner",
      isPublished: true,
    },
  });
  console.log(`✅ Created exam: ${exam.title}`);

  // Create sample questions
  console.log("Creating sample questions...");
  const question1 = await prisma.question.create({
    data: {
      examId: exam.id,
      content: "Which of the following are valid JavaScript data types?",
      points: 1,
      order: 0,
      explanation:
        "JavaScript has several primitive data types including string, number, boolean, null, undefined, symbol, and bigint.",
    },
  });

  await Promise.all([
    prisma.option.create({
      data: {
        questionId: question1.id,
        content: "String",
        isCorrect: true,
        order: 0,
      },
    }),
    prisma.option.create({
      data: {
        questionId: question1.id,
        content: "Number",
        isCorrect: true,
        order: 1,
      },
    }),
    prisma.option.create({
      data: {
        questionId: question1.id,
        content: "Boolean",
        isCorrect: true,
        order: 2,
      },
    }),
    prisma.option.create({
      data: {
        questionId: question1.id,
        content: "Character",
        isCorrect: false,
        order: 3,
      },
    }),
  ]);

  const question2 = await prisma.question.create({
    data: {
      examId: exam.id,
      content: "Which methods can be used to declare variables in JavaScript?",
      points: 1,
      order: 1,
      explanation:
        "JavaScript has three ways to declare variables: var (function-scoped), let (block-scoped), and const (block-scoped, immutable).",
    },
  });

  await Promise.all([
    prisma.option.create({
      data: {
        questionId: question2.id,
        content: "var",
        isCorrect: true,
        order: 0,
      },
    }),
    prisma.option.create({
      data: {
        questionId: question2.id,
        content: "let",
        isCorrect: true,
        order: 1,
      },
    }),
    prisma.option.create({
      data: {
        questionId: question2.id,
        content: "const",
        isCorrect: true,
        order: 2,
      },
    }),
    prisma.option.create({
      data: {
        questionId: question2.id,
        content: "variable",
        isCorrect: false,
        order: 3,
      },
    }),
  ]);

  const question3 = await prisma.question.create({
    data: {
      examId: exam.id,
      content: "Which of the following are JavaScript comparison operators?",
      points: 1,
      order: 2,
      explanation:
        "JavaScript supports various comparison operators including ==, ===, !=, !==, >, <, >=, and <=.",
    },
  });

  await Promise.all([
    prisma.option.create({
      data: {
        questionId: question3.id,
        content: "==",
        isCorrect: true,
        order: 0,
      },
    }),
    prisma.option.create({
      data: {
        questionId: question3.id,
        content: "===",
        isCorrect: true,
        order: 1,
      },
    }),
    prisma.option.create({
      data: {
        questionId: question3.id,
        content: "!=",
        isCorrect: true,
        order: 2,
      },
    }),
    prisma.option.create({
      data: {
        questionId: question3.id,
        content: "=",
        isCorrect: false,
        order: 3,
      },
    }),
  ]);

  // Update exam total points
  await prisma.exam.update({
    where: { id: exam.id },
    data: { totalPoints: 3 },
  });

  console.log(`✅ Created 3 questions for the exam`);

  // Create more exams with questions
  console.log("Creating additional exams...");
  const examData = [
    {
      title: "React Fundamentals",
      description: "Test your knowledge of React basics",
      courseId: course.id,
      timeLimit: 25,
      passingScore: 70,
      difficulty: "beginner",
      questions: [
        {
          content:
            "Which hook is used for state management in functional components?",
          options: ["useState", "useEffect", "useContext", "useReducer"],
          correct: [0],
          explanation:
            "useState is the primary hook for managing state in functional React components.",
        },
        {
          content: "What is the correct way to pass props to a component?",
          options: [
            "<Component prop={value} />",
            '<Component prop="value" />',
            "<Component {prop} />",
            "Both A and B",
          ],
          correct: [0, 1],
          explanation:
            "Props can be passed using JSX syntax with curly braces for expressions or quotes for strings.",
        },
        {
          content: "Which lifecycle method is replaced by useEffect?",
          options: [
            "componentDidMount",
            "componentWillUnmount",
            "componentDidUpdate",
            "All of the above",
          ],
          correct: [3],
          explanation:
            "useEffect can replace componentDidMount, componentWillUnmount, and componentDidUpdate depending on the dependency array.",
        },
      ],
    },
    {
      title: "TypeScript Basics",
      description: "Introduction to TypeScript types",
      courseId: course.id,
      timeLimit: 20,
      passingScore: 70,
      difficulty: "beginner",
      questions: [
        {
          content: "Which keyword is used to define a type alias?",
          options: ["type", "interface", "typedef", "class"],
          correct: [0],
          explanation:
            'The "type" keyword is used to create type aliases in TypeScript.',
        },
        {
          content: 'What does the "?" operator do in TypeScript?',
          options: [
            "Optional property",
            "Null coalescing",
            "Ternary operator",
            "Type guard",
          ],
          correct: [0],
          explanation:
            'The "?" makes a property optional in TypeScript interfaces and types.',
        },
      ],
    },
    {
      title: "CSS Grid Mastery",
      description: "Advanced CSS Grid concepts",
      courseId: course.id,
      timeLimit: 30,
      passingScore: 75,
      difficulty: "intermediate",
      questions: [
        {
          content: "Which property defines the number of columns in a grid?",
          options: [
            "grid-template-columns",
            "grid-columns",
            "column-count",
            "grid-column-count",
          ],
          correct: [0],
          explanation:
            "grid-template-columns defines the number and size of columns in a grid container.",
        },
        {
          content: "What is the default value of grid-auto-flow?",
          options: ["row", "column", "dense", "none"],
          correct: [0],
          explanation:
            'grid-auto-flow defaults to "row", placing items in rows.',
        },
      ],
    },
    {
      title: "Node.js Fundamentals",
      description: "Server-side JavaScript with Node.js",
      courseId: course.id,
      timeLimit: 35,
      passingScore: 70,
      difficulty: "intermediate",
      questions: [
        {
          content:
            "Which module is used for file system operations in Node.js?",
          options: ["fs", "path", "http", "os"],
          correct: [0],
          explanation:
            'The "fs" module provides file system operations like reading and writing files.',
        },
        {
          content: "What is the default package manager for Node.js?",
          options: ["npm", "yarn", "pnpm", "bun"],
          correct: [0],
          explanation:
            "npm (Node Package Manager) is the default package manager that comes with Node.js.",
        },
      ],
    },
    {
      title: "Python Basics",
      description: "Introduction to Python programming",
      courseId: course.id,
      timeLimit: 25,
      passingScore: 70,
      difficulty: "beginner",
      questions: [
        {
          content: "Which keyword is used to define a function in Python?",
          options: ["function", "def", "func", "define"],
          correct: [1],
          explanation:
            'The "def" keyword is used to define functions in Python.',
        },
        {
          content: "What is the correct way to create a list in Python?",
          options: ["list = []", "list = ()", "list = {}", "list = <>"],
          correct: [0],
          explanation: "Lists in Python are created using square brackets [].",
        },
      ],
    },
  ];

  for (const examInfo of examData) {
    const newExam = await prisma.exam.create({
      data: {
        title: examInfo.title,
        description: examInfo.description,
        courseId: examInfo.courseId,
        timeLimit: examInfo.timeLimit,
        passingScore: examInfo.passingScore,
        difficulty: examInfo.difficulty,
        isPublished: true,
      },
    });

    for (const q of examInfo.questions) {
      const question = await prisma.question.create({
        data: {
          examId: newExam.id,
          content: q.content,
          points: 1,
          order: examInfo.questions.indexOf(q),
          explanation: q.explanation,
        },
      });

      await Promise.all(
        q.options.map((opt, i) =>
          prisma.option.create({
            data: {
              questionId: question.id,
              content: opt,
              isCorrect: q.correct.includes(i),
              order: i,
            },
          }),
        ),
      );
    }

    await prisma.exam.update({
      where: { id: newExam.id },
      data: { totalPoints: examInfo.questions.length },
    });

    console.log(
      `✅ Created exam: ${newExam.title} with ${examInfo.questions.length} questions`,
    );
  }

  // Create test users
  console.log("Creating test users...");
  const testUsers = await Promise.all([
    prisma.user.create({
      data: {
        email: "user1@test.com",
        name: "Test User 1",
        username: "testuser1",
        password: hashedPassword,
        role: "STUDENT",
        xp: 500,
        level: 2,
        rank: "Novice",
        currentStreak: 3,
        longestStreak: 5,
      },
    }),
    prisma.user.create({
      data: {
        email: "user2@test.com",
        name: "Test User 2",
        username: "testuser2",
        password: hashedPassword,
        role: "STUDENT",
        xp: 1200,
        level: 4,
        rank: "Apprentice",
        currentStreak: 7,
        longestStreak: 10,
      },
    }),
    prisma.user.create({
      data: {
        email: "contributor@test.com",
        name: "Contributor User",
        username: "contributor",
        password: hashedPassword,
        role: "CONTRIBUTOR",
        xp: 2500,
        level: 8,
        rank: "Expert",
        currentStreak: 14,
        longestStreak: 21,
      },
    }),
  ]);
  console.log(`✅ Created ${testUsers.length} test users`);

  // Create community discussions
  console.log("Creating community discussions...");
  const discussions = await Promise.all([
    prisma.discussion.create({
      data: {
        title: "Best resources to learn React?",
        content:
          "I want to learn React from scratch. What are the best resources you recommend?",
        category: "Learning Resources",
        userId: testUsers[0].id,
        tags: JSON.stringify(["react", "learning", "resources"]),
        views: 45,
        likes: 12,
      },
    }),
    prisma.discussion.create({
      data: {
        title: "TypeScript vs JavaScript - Which to learn first?",
        content:
          "Should I learn JavaScript first or jump directly to TypeScript?",
        category: "Career Advice",
        userId: testUsers[1].id,
        tags: JSON.stringify(["typescript", "javascript", "career"]),
        views: 89,
        likes: 23,
        isPinned: true,
      },
    }),
    prisma.discussion.create({
      data: {
        title: "CSS Grid vs Flexbox - When to use which?",
        content:
          "I am confused about when to use CSS Grid and when to use Flexbox. Can someone explain?",
        category: "CSS",
        userId: testUsers[2].id,
        tags: JSON.stringify(["css", "grid", "flexbox"]),
        views: 67,
        likes: 18,
      },
    }),
  ]);
  console.log(`✅ Created ${discussions.length} discussions`);

  // Create study groups
  console.log("Creating study groups...");
  const studyGroups = await Promise.all([
    prisma.studyGroup.create({
      data: {
        name: "React Learning Group",
        description: "A group for learning React together",
        isPrivate: false,
      },
    }),
    prisma.studyGroup.create({
      data: {
        name: "TypeScript Masters",
        description: "Advanced TypeScript study group",
        isPrivate: true,
      },
    }),
  ]);
  console.log(`✅ Created ${studyGroups.length} study groups`);

  // Add members to study groups (including creators as owners)
  await Promise.all([
    prisma.studyGroupMember.create({
      data: {
        studyGroupId: studyGroups[0].id,
        userId: testUsers[0].id,
        role: "owner",
      },
    }),
    prisma.studyGroupMember.create({
      data: {
        studyGroupId: studyGroups[0].id,
        userId: testUsers[1].id,
        role: "member",
      },
    }),
    prisma.studyGroupMember.create({
      data: {
        studyGroupId: studyGroups[0].id,
        userId: testUsers[2].id,
        role: "member",
      },
    }),
    prisma.studyGroupMember.create({
      data: {
        studyGroupId: studyGroups[1].id,
        userId: testUsers[2].id,
        role: "owner",
      },
    }),
  ]);

  // Create leaderboard entries
  console.log("Creating leaderboard entries...");
  const allUsers = [admin, ...testUsers];
  await Promise.all([
    ...allUsers.map((user, index) =>
      prisma.leaderboardEntry.create({
        data: {
          userId: user.id,
          type: "GLOBAL",
          score: user.xp,
          rank: index + 1,
          previousRank: index + 1,
        },
      }),
    ),
    ...allUsers.map((user, index) =>
      prisma.leaderboardEntry.create({
        data: {
          userId: user.id,
          type: "WEEKLY",
          score: Math.floor(user.xp / 10),
          rank: index + 1,
          previousRank: index + 1,
        },
      }),
    ),
    ...allUsers.map((user, index) =>
      prisma.leaderboardEntry.create({
        data: {
          userId: user.id,
          type: "MONTHLY",
          score: Math.floor(user.xp / 5),
          rank: index + 1,
          previousRank: index + 1,
        },
      }),
    ),
  ]);
  console.log(`✅ Created leaderboard entries for ${allUsers.length} users`);

  // Assign badges to users
  console.log("Assigning badges to users...");
  await Promise.all([
    prisma.userBadge.create({
      data: {
        userId: testUsers[0].id,
        badgeId: badges[0].id, // First Steps
        unlockedAt: new Date(),
      },
    }),
    prisma.userBadge.create({
      data: {
        userId: testUsers[1].id,
        badgeId: badges[1].id, // Quick Learner
        unlockedAt: new Date(),
      },
    }),
    prisma.userBadge.create({
      data: {
        userId: testUsers[2].id,
        badgeId: badges[2].id, // Exam Master
        unlockedAt: new Date(),
      },
    }),
  ]);
  console.log("✅ Assigned badges to users");

  // Create system config
  console.log("Creating system configuration...");
  await Promise.all([
    prisma.systemConfig.create({
      data: {
        key: "app_name",
        value: "DECEL Pro",
        description: "Application name",
      },
    }),
    prisma.systemConfig.create({
      data: {
        key: "xp_multiplier",
        value: "1",
        description: "Global XP multiplier",
      },
    }),
    prisma.systemConfig.create({
      data: {
        key: "streak_bonus_enabled",
        value: "true",
        description: "Enable streak bonus XP",
      },
    }),
  ]);
  console.log("✅ Created system configuration");

  console.log("🎉 Database seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
