# Architecture Documentation

This document describes the advanced architectural patterns implemented in the task management system.

## Clean Architecture

The application follows Clean Architecture principles with clear separation of concerns:

### Layers

1. **Domain Layer** (`domain/`)
   - Pure business logic entities
   - No infrastructure dependencies
   - Example: `TaskDomain` - contains business rules and domain logic

2. **Application Layer** (`handlers/`, `commands/`, `queries/`)
   - Use cases and application logic
   - Command handlers (write operations)
   - Query handlers (read operations)

3. **Infrastructure Layer** (`repositories/`, `entities/`)
   - Data access implementations
   - Repository pattern for data persistence
   - TypeORM entities for database mapping

4. **Presentation Layer** (`controllers/`)
   - HTTP endpoints
   - Request/Response DTOs
   - Input validation

## CQRS Pattern

Command Query Responsibility Segregation (CQRS) separates read and write operations:

### Commands (Write Operations)
- `CreateTaskCommand` - Create a new task
- `UpdateTaskCommand` - Update an existing task
- `DeleteTaskCommand` - Delete a task

### Queries (Read Operations)
- `GetTaskQuery` - Get a single task
- `GetAllTasksQuery` - Get all tasks for a user

### Handlers
- Command Handlers: Execute write operations and emit events
- Query Handlers: Execute read operations (no side effects)

## Event-Driven Architecture

Using NestJS EventEmitter for asynchronous event handling:

### Events
- `TaskCreatedEvent` - Emitted when a task is created
- `TaskUpdatedEvent` - Emitted when a task is updated
- `TaskDeletedEvent` - Emitted when a task is deleted

### Event Handlers
- Listen to domain events
- Perform side effects (e.g., WebSocket broadcasting)
- Can be extended for logging, notifications, etc.

## Role-Based Access Control (RBAC)

### Roles
- `USER` - Standard user role
- `ADMIN` - Administrator role
- `MANAGER` - Manager role

### Implementation
- `@Roles()` decorator - Applied to controllers/endpoints
- `RolesGuard` - Validates user roles
- Role stored in User entity

### Usage Example
```typescript
@Roles(Role.ADMIN, Role.MANAGER)
@Get('admin-only')
adminEndpoint() {
  // Only admins and managers can access
}
```

## Multi-Tenancy

Database-level tenant isolation:

### Tenant Entity
- Each tenant has a unique ID, name, slug, and domain
- Users belong to a tenant
- Tasks are scoped to tenants

### Tenant Context
- `TenantInterceptor` - Extracts tenant ID from request
- `@Tenant()` decorator - Injects tenant ID in controllers
- Repository methods filter by tenant ID

### Database Isolation
- All queries include tenant ID filter
- Prevents cross-tenant data access
- Supports single-database multi-tenancy

## Repository Pattern

Abstraction layer for data access:

### Interface
- `ITaskRepository` - Defines repository contract
- Implementation-agnostic interface

### Implementation
- `TaskRepository` - TypeORM-based implementation
- Maps between domain entities and database entities
- Handles tenant filtering

## Module Structure

```
tasks/
├── domain/           # Domain entities
├── entities/         # TypeORM entities
├── repositories/     # Repository interfaces and implementations
├── commands/         # CQRS commands
├── queries/          # CQRS queries
├── handlers/         # Command/Query/Event handlers
├── events/           # Domain events
├── dto/              # Data Transfer Objects
├── tasks.controller.ts
├── tasks.service.ts
└── tasks.module.ts
```

## Benefits

1. **Testability** - Each layer can be tested independently
2. **Maintainability** - Clear separation of concerns
3. **Scalability** - CQRS allows independent scaling of read/write
4. **Flexibility** - Easy to swap implementations (e.g., different database)
5. **Security** - RBAC and multi-tenancy ensure proper access control
6. **Extensibility** - Event-driven architecture allows easy feature additions

## Dependencies

- `@nestjs/cqrs` - CQRS pattern implementation
- `@nestjs/event-emitter` - Event-driven architecture
- `@nestjs/typeorm` - Database ORM
- `typeorm` - TypeORM library

