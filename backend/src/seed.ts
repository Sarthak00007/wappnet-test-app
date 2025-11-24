import { DataSource, DataSourceOptions } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './users/entities/user.entity';
import { Task } from './tasks/entities/task.entity';
import { TaskAssignment } from './tasks/entities/task-assignment.entity';
import { TaskComment } from './tasks/entities/task-comment.entity';
import {
  TaskActivity,
  ActivityType,
} from './tasks/entities/task-activity.entity';
import { Tenant } from './tenants/entities/tenant.entity';
import { Role } from './common/enums/role.enum';
import { TypeOrmConfigService } from './config/typeorm.config';

async function seed() {
  const configService = new TypeOrmConfigService();
  const dataSource = new DataSource(
    configService.createTypeOrmOptions() as DataSourceOptions,
  );

  try {
    await dataSource.initialize();
    console.log('Database connected. Starting seed...');

    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log('Clearing existing data...');
    // Delete in order to respect foreign key constraints (child tables first)
    await dataSource
      .createQueryBuilder()
      .delete()
      .from(TaskActivity)
      .where('1=1')
      .execute();
    await dataSource
      .createQueryBuilder()
      .delete()
      .from(TaskComment)
      .where('1=1')
      .execute();
    await dataSource
      .createQueryBuilder()
      .delete()
      .from(TaskAssignment)
      .where('1=1')
      .execute();
    await dataSource
      .createQueryBuilder()
      .delete()
      .from(Task)
      .where('1=1')
      .execute();
    await dataSource
      .createQueryBuilder()
      .delete()
      .from(User)
      .where('1=1')
      .execute();
    await dataSource
      .createQueryBuilder()
      .delete()
      .from(Tenant)
      .where('1=1')
      .execute();

    // Create Tenant
    console.log('Creating tenant...');
    const tenant = dataSource.getRepository(Tenant).create({
      name: 'Acme Corporation',
      slug: 'acme-corp',
      domain: 'acme.com',
      isActive: true,
    });
    const savedTenant = await dataSource.getRepository(Tenant).save(tenant);
    console.log(`✓ Created tenant: ${savedTenant.name}`);

    // Create Users with different roles
    console.log('Creating users...');
    const users = [];

    // Admin users
    const admin1 = dataSource.getRepository(User).create({
      email: 'admin@acme.com',
      password: await bcrypt.hash('admin123', 10),
      name: 'John Admin',
      role: Role.ADMIN,
      tenantId: savedTenant.id,
    });
    users.push(await dataSource.getRepository(User).save(admin1));
    console.log(`✓ Created admin: ${admin1.email}`);

    const admin2 = dataSource.getRepository(User).create({
      email: 'sarah.admin@acme.com',
      password: await bcrypt.hash('admin123', 10),
      name: 'Sarah Johnson',
      role: Role.ADMIN,
      tenantId: savedTenant.id,
    });
    users.push(await dataSource.getRepository(User).save(admin2));
    console.log(`✓ Created admin: ${admin2.email}`);

    // Manager users
    const manager1 = dataSource.getRepository(User).create({
      email: 'manager@acme.com',
      password: await bcrypt.hash('manager123', 10),
      name: 'Mike Manager',
      role: Role.MANAGER,
      tenantId: savedTenant.id,
    });
    users.push(await dataSource.getRepository(User).save(manager1));
    console.log(`✓ Created manager: ${manager1.email}`);

    const manager2 = dataSource.getRepository(User).create({
      email: 'emily.manager@acme.com',
      password: await bcrypt.hash('manager123', 10),
      name: 'Emily Chen',
      role: Role.MANAGER,
      tenantId: savedTenant.id,
    });
    users.push(await dataSource.getRepository(User).save(manager2));
    console.log(`✓ Created manager: ${manager2.email}`);

    const manager3 = dataSource.getRepository(User).create({
      email: 'david.lead@acme.com',
      password: await bcrypt.hash('manager123', 10),
      name: 'David Rodriguez',
      role: Role.MANAGER,
      tenantId: savedTenant.id,
    });
    users.push(await dataSource.getRepository(User).save(manager3));
    console.log(`✓ Created manager: ${manager3.email}`);

    // Regular users
    const user1 = dataSource.getRepository(User).create({
      email: 'alice@acme.com',
      password: await bcrypt.hash('user123', 10),
      name: 'Alice Williams',
      role: Role.USER,
      tenantId: savedTenant.id,
    });
    users.push(await dataSource.getRepository(User).save(user1));
    console.log(`✓ Created user: ${user1.email}`);

    const user2 = dataSource.getRepository(User).create({
      email: 'bob@acme.com',
      password: await bcrypt.hash('user123', 10),
      name: 'Bob Smith',
      role: Role.USER,
      tenantId: savedTenant.id,
    });
    users.push(await dataSource.getRepository(User).save(user2));
    console.log(`✓ Created user: ${user2.email}`);

    const user3 = dataSource.getRepository(User).create({
      email: 'charlie@acme.com',
      password: await bcrypt.hash('user123', 10),
      name: 'Charlie Brown',
      role: Role.USER,
      tenantId: savedTenant.id,
    });
    users.push(await dataSource.getRepository(User).save(user3));
    console.log(`✓ Created user: ${user3.email}`);

    const user4 = dataSource.getRepository(User).create({
      email: 'diana@acme.com',
      password: await bcrypt.hash('user123', 10),
      name: 'Diana Prince',
      role: Role.USER,
      tenantId: savedTenant.id,
    });
    users.push(await dataSource.getRepository(User).save(user4));
    console.log(`✓ Created user: ${user4.email}`);

    const user5 = dataSource.getRepository(User).create({
      email: 'eve@acme.com',
      password: await bcrypt.hash('user123', 10),
      name: 'Eve Martinez',
      role: Role.USER,
      tenantId: savedTenant.id,
    });
    users.push(await dataSource.getRepository(User).save(user5));
    console.log(`✓ Created user: ${user5.email}`);

    const user6 = dataSource.getRepository(User).create({
      email: 'frank@acme.com',
      password: await bcrypt.hash('user123', 10),
      name: 'Frank Miller',
      role: Role.USER,
      tenantId: savedTenant.id,
    });
    users.push(await dataSource.getRepository(User).save(user6));
    console.log(`✓ Created user: ${user6.email}`);

    // Create Tasks
    console.log('Creating tasks...');
    const tasks = [];

    // Tasks for different statuses and users
    const taskTitles = [
      // Todo tasks
      { title: 'Design new landing page', status: 'todo', userId: user1.id },
      { title: 'Setup CI/CD pipeline', status: 'todo', userId: user2.id },
      { title: 'Write API documentation', status: 'todo', userId: user3.id },
      {
        title: 'Review code for security',
        status: 'todo',
        userId: manager1.id,
      },
      {
        title: 'Plan Q1 marketing campaign',
        status: 'todo',
        userId: manager2.id,
      },

      // In-progress tasks
      {
        title: 'Implement user authentication',
        status: 'in-progress',
        userId: user1.id,
      },
      { title: 'Build dashboard UI', status: 'in-progress', userId: user2.id },
      {
        title: 'Optimize database queries',
        status: 'in-progress',
        userId: user3.id,
      },
      {
        title: 'Create mobile app wireframes',
        status: 'in-progress',
        userId: user4.id,
      },
      {
        title: 'Setup monitoring and logging',
        status: 'in-progress',
        userId: manager1.id,
      },
      {
        title: 'Conduct user interviews',
        status: 'in-progress',
        userId: manager2.id,
      },

      // Done tasks
      {
        title: 'Setup project repository',
        status: 'done',
        userId: admin1.id,
        completed: true,
      },
      {
        title: 'Configure development environment',
        status: 'done',
        userId: admin1.id,
        completed: true,
      },
      {
        title: 'Create initial database schema',
        status: 'done',
        userId: admin2.id,
        completed: true,
      },
      {
        title: 'Implement basic CRUD operations',
        status: 'done',
        userId: user1.id,
        completed: true,
      },
      {
        title: 'Write unit tests for core features',
        status: 'done',
        userId: user2.id,
        completed: true,
      },
      {
        title: 'Deploy staging environment',
        status: 'done',
        userId: manager1.id,
        completed: true,
      },
    ];

    for (const taskData of taskTitles) {
      const task = dataSource.getRepository(Task).create({
        title: taskData.title,
        description: getTaskDescription(taskData.title),
        status: taskData.status,
        completed: taskData.completed || false,
        userId: taskData.userId,
        tenantId: savedTenant.id,
        version: 0,
      });
      const savedTask = await dataSource.getRepository(Task).save(task);
      tasks.push(savedTask);

      // Create activity log for task creation
      const activity = dataSource.getRepository(TaskActivity).create({
        taskId: savedTask.id,
        userId: taskData.userId,
        type: ActivityType.CREATED,
        metadata: { title: savedTask.title },
      });
      await dataSource.getRepository(TaskActivity).save(activity);

      // Create status change activity for in-progress and done tasks
      if (taskData.status === 'in-progress' || taskData.status === 'done') {
        const statusActivity = dataSource.getRepository(TaskActivity).create({
          taskId: savedTask.id,
          userId: taskData.userId,
          type: ActivityType.STATUS_CHANGED,
          metadata: {
            oldStatus: 'todo',
            newStatus: taskData.status,
          },
        });
        await dataSource.getRepository(TaskActivity).save(statusActivity);
      }
    }
    console.log(`✓ Created ${tasks.length} tasks`);

    // Create Task Assignments (assign tasks to multiple users)
    console.log('Creating task assignments...');
    const assignments = [];

    // Assign some tasks to multiple users
    const taskAssignments = [
      { task: tasks[0], user: user1, isOwner: true }, // Design landing page - owner
      { task: tasks[0], user: user2, isOwner: false }, // Also assigned to user2
      { task: tasks[1], user: user2, isOwner: true }, // CI/CD - owner
      { task: tasks[1], user: manager1, isOwner: false }, // Also assigned to manager
      { task: tasks[5], user: user1, isOwner: true }, // Auth implementation - owner
      { task: tasks[5], user: user3, isOwner: false }, // Also assigned to user3
      { task: tasks[6], user: user2, isOwner: true }, // Dashboard UI - owner
      { task: tasks[6], user: user4, isOwner: false }, // Also assigned to user4
      { task: tasks[7], user: user3, isOwner: true }, // Database optimization - owner
      { task: tasks[7], user: manager1, isOwner: false }, // Also assigned to manager
      { task: tasks[9], user: manager1, isOwner: true }, // Monitoring - owner
      { task: tasks[9], user: admin1, isOwner: false }, // Also assigned to admin
    ];

    for (const assignmentData of taskAssignments) {
      const assignment = dataSource.getRepository(TaskAssignment).create({
        taskId: assignmentData.task.id,
        userId: assignmentData.user.id,
        isOwner: assignmentData.isOwner,
      });
      const savedAssignment = await dataSource
        .getRepository(TaskAssignment)
        .save(assignment);
      assignments.push(savedAssignment);

      // Create activity log for assignment
      if (!assignmentData.isOwner) {
        const activity = dataSource.getRepository(TaskActivity).create({
          taskId: assignmentData.task.id,
          userId: assignmentData.user.id,
          type: ActivityType.ASSIGNED,
          metadata: { assignedTo: assignmentData.user.name },
        });
        await dataSource.getRepository(TaskActivity).save(activity);
      }
    }
    console.log(`✓ Created ${assignments.length} task assignments`);

    // Create Comments
    console.log('Creating comments...');
    const comments = [];

    const commentData = [
      {
        task: tasks[0],
        user: user2,
        content:
          'I can help with the responsive design part. Should we use Tailwind CSS?',
      },
      {
        task: tasks[0],
        user: user1,
        content:
          "Yes, Tailwind would be perfect! Let's schedule a meeting to discuss the layout.",
      },
      {
        task: tasks[1],
        user: manager1,
        content: 'Make sure to include automated testing in the pipeline.',
      },
      {
        task: tasks[1],
        user: user2,
        content: "Will do! I'll set up Jest and Cypress for testing.",
      },
      {
        task: tasks[5],
        user: user3,
        content:
          "I've reviewed the authentication flow. Looks good! Just need to add rate limiting.",
      },
      {
        task: tasks[5],
        user: user1,
        content: "Thanks for the review! I'll add rate limiting this week.",
      },
      {
        task: tasks[6],
        user: user4,
        content: 'The dashboard looks great! Can we add dark mode support?',
      },
      {
        task: tasks[6],
        user: user2,
        content: "Great idea! I'll add that to the next sprint.",
      },
      {
        task: tasks[7],
        user: manager1,
        content:
          'This is critical for performance. Let me know if you need help with query optimization.',
      },
      {
        task: tasks[9],
        user: admin1,
        content:
          'Make sure to set up alerts for error rates and response times.',
      },
      {
        task: tasks[9],
        user: manager1,
        content: "Already configured! We'll get alerts for any issues.",
      },
    ];

    for (const commentInfo of commentData) {
      const comment = dataSource.getRepository(TaskComment).create({
        taskId: commentInfo.task.id,
        userId: commentInfo.user.id,
        content: commentInfo.content,
        parentId: null,
      });
      const savedComment = await dataSource
        .getRepository(TaskComment)
        .save(comment);
      comments.push(savedComment);

      // Create activity log for comment
      const activity = dataSource.getRepository(TaskActivity).create({
        taskId: commentInfo.task.id,
        userId: commentInfo.user.id,
        type: ActivityType.COMMENT_ADDED,
        metadata: { commentId: savedComment.id },
      });
      await dataSource.getRepository(TaskActivity).save(activity);
    }
    console.log(`✓ Created ${comments.length} comments`);

    // Create some nested comments (replies)
    if (comments.length >= 2) {
      const reply1 = dataSource.getRepository(TaskComment).create({
        taskId: tasks[0].id,
        userId: user1.id,
        content: "Perfect! Let's meet tomorrow at 2 PM.",
        parentId: comments[0].id,
      });
      await dataSource.getRepository(TaskComment).save(reply1);
      console.log('✓ Created nested comment');
    }

    // Create some update activities
    console.log('Creating additional activity logs...');
    const updateActivities = [
      {
        task: tasks[5],
        user: user1,
        metadata: {
          field: 'description',
          oldValue: 'Initial description',
          newValue: 'Updated with rate limiting requirements',
        },
      },
      {
        task: tasks[6],
        user: user2,
        metadata: {
          field: 'title',
          oldValue: 'Build dashboard',
          newValue: 'Build dashboard UI',
        },
      },
      {
        task: tasks[7],
        user: user3,
        metadata: {
          field: 'status',
          oldValue: 'todo',
          newValue: 'in-progress',
        },
      },
    ];

    for (const activityData of updateActivities) {
      const activity = dataSource.getRepository(TaskActivity).create({
        taskId: activityData.task.id,
        userId: activityData.user.id,
        type: ActivityType.UPDATED,
        metadata: activityData.metadata,
      });
      await dataSource.getRepository(TaskActivity).save(activity);
    }
    console.log(`✓ Created ${updateActivities.length} update activities`);

    console.log('\n✅ Seed completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - 1 Tenant: ${savedTenant.name}`);
    console.log(
      `   - ${users.length} Users (${users.filter((u) => u.role === Role.ADMIN).length} admins, ${users.filter((u) => u.role === Role.MANAGER).length} managers, ${users.filter((u) => u.role === Role.USER).length} users)`,
    );
    console.log(`   - ${tasks.length} Tasks`);
    console.log(`   - ${assignments.length} Task Assignments`);
    console.log(`   - ${comments.length + 1} Comments (including nested)`);
    console.log('\n🔑 Login Credentials:');
    console.log('   Admin: admin@acme.com / admin123');
    console.log('   Manager: manager@acme.com / manager123');
    console.log('   User: alice@acme.com / user123');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    await dataSource.destroy();
    console.log('\nDatabase connection closed.');
  }
}

function getTaskDescription(title: string): string {
  const descriptions: Record<string, string> = {
    'Design new landing page':
      'Create a modern, responsive landing page that showcases our product features. Include hero section, features grid, testimonials, and CTA sections.',
    'Setup CI/CD pipeline':
      'Configure continuous integration and deployment pipeline using GitHub Actions. Include automated testing, linting, and deployment to staging/production.',
    'Write API documentation':
      'Document all REST API endpoints with request/response examples, authentication requirements, and error codes. Use OpenAPI/Swagger format.',
    'Review code for security':
      'Perform security audit of the codebase, check for vulnerabilities, and ensure best practices are followed.',
    'Plan Q1 marketing campaign':
      'Develop comprehensive marketing strategy for Q1 including social media campaigns, email marketing, and content creation.',
    'Implement user authentication':
      'Build secure authentication system with JWT tokens, password hashing, refresh tokens, and session management.',
    'Build dashboard UI':
      'Create an intuitive dashboard interface with data visualization, task management, and user activity tracking.',
    'Optimize database queries':
      'Analyze and optimize slow database queries, add proper indexes, and implement query caching where appropriate.',
    'Create mobile app wireframes':
      'Design wireframes for iOS and Android mobile applications with focus on user experience and navigation flow.',
    'Setup monitoring and logging':
      'Configure application monitoring with error tracking, performance metrics, and centralized logging system.',
    'Conduct user interviews':
      'Schedule and conduct user interviews to gather feedback on current features and identify areas for improvement.',
    'Setup project repository':
      'Initialize Git repository, setup branch protection rules, and configure project structure with proper documentation.',
    'Configure development environment':
      'Setup local development environment with Docker, database, and all necessary tools for the team.',
    'Create initial database schema':
      'Design and implement database schema with all necessary tables, relationships, and constraints.',
    'Implement basic CRUD operations':
      'Build RESTful API endpoints for creating, reading, updating, and deleting resources with proper validation.',
    'Write unit tests for core features':
      'Create comprehensive unit tests for critical business logic and ensure high code coverage.',
    'Deploy staging environment':
      'Setup and configure staging environment on cloud infrastructure with proper CI/CD integration.',
  };

  return descriptions[title] || `Task description for ${title}`;
}

// Run the seed function
seed()
  .then(() => {
    console.log('Seed script finished.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seed script failed:', error);
    process.exit(1);
  });
