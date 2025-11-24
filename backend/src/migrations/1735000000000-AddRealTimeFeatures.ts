import { MigrationInterface, QueryRunner, Table, TableColumn, TableIndex } from 'typeorm';

export class AddRealTimeFeatures1735000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add version column to tasks table for optimistic locking
    await queryRunner.addColumn(
      'tasks',
      new TableColumn({
        name: 'version',
        type: 'integer',
        default: 0,
      }),
    );

    // Create presence table
    await queryRunner.createTable(
      new Table({
        name: 'presence',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'user_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'socket_id',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'task_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'last_seen',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create indexes for presence table
    await queryRunner.createIndex(
      'presence',
      new TableIndex({
        name: 'IDX_PRESENCE_USER_ID',
        columnNames: ['user_id'],
      }),
    );

    await queryRunner.createIndex(
      'presence',
      new TableIndex({
        name: 'IDX_PRESENCE_SOCKET_ID',
        columnNames: ['socket_id'],
      }),
    );

    await queryRunner.createIndex(
      'presence',
      new TableIndex({
        name: 'IDX_PRESENCE_TASK_ID',
        columnNames: ['task_id'],
      }),
    );

    await queryRunner.createIndex(
      'presence',
      new TableIndex({
        name: 'IDX_PRESENCE_LAST_SEEN',
        columnNames: ['last_seen'],
      }),
    );

    // Create notifications table
    await queryRunner.createTable(
      new Table({
        name: 'notifications',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'user_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'type',
            type: 'enum',
            enum: [
              'task:updated',
              'task:created',
              'task:deleted',
              'collaborator:joined',
              'conflict:detected',
            ],
            isNullable: false,
          },
          {
            name: 'payload',
            type: 'jsonb',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'delivered', 'acknowledged', 'failed'],
            default: "'pending'",
          },
          {
            name: 'socket_id',
            type: 'varchar',
            isNullable: true,
          },
          {
            name: 'acknowledged_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'delivered_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create indexes for notifications table
    await queryRunner.createIndex(
      'notifications',
      new TableIndex({
        name: 'IDX_NOTIFICATIONS_USER_ID',
        columnNames: ['user_id'],
      }),
    );

    await queryRunner.createIndex(
      'notifications',
      new TableIndex({
        name: 'IDX_NOTIFICATIONS_STATUS',
        columnNames: ['status'],
      }),
    );

    await queryRunner.createIndex(
      'notifications',
      new TableIndex({
        name: 'IDX_NOTIFICATIONS_CREATED_AT',
        columnNames: ['createdAt'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop notifications table
    await queryRunner.dropTable('notifications', true);

    // Drop presence table
    await queryRunner.dropTable('presence', true);

    // Remove version column from tasks table
    await queryRunner.dropColumn('tasks', 'version');
  }
}

