import { Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TaskTemplate } from '../entities/task-template.entity';
import { TasksService } from '../tasks.service';

@Injectable()
export class TaskTemplateService {
  constructor(
    @InjectRepository(TaskTemplate)
    private readonly templateRepository: Repository<TaskTemplate>,
    @Inject(forwardRef(() => TasksService))
    private readonly tasksService: TasksService,
  ) {}

  async createTemplate(
    name: string,
    title: string,
    description: string | null,
    userId: string,
    tenantId: string | null,
    defaultVariables?: Record<string, string>,
  ): Promise<TaskTemplate> {
    const template = new TaskTemplate();
    template.name = name;
    template.title = title;
    template.description = description;
    template.userId = userId;
    template.tenantId = tenantId;
    template.defaultVariables = defaultVariables || {};

    return this.templateRepository.save(template);
  }

  async getTemplates(
    userId: string,
    tenantId?: string | null,
  ): Promise<TaskTemplate[]> {
    const where: any = { userId };
    if (tenantId) {
      where.tenantId = tenantId;
    }

    return this.templateRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  async getTemplate(id: string, tenantId?: string | null): Promise<TaskTemplate> {
    const where: any = { id };
    if (tenantId) {
      where.tenantId = tenantId;
    }

    const template = await this.templateRepository.findOne({ where });
    if (!template) {
      throw new NotFoundException('Template not found');
    }
    return template;
  }

  async updateTemplate(
    id: string,
    name?: string,
    title?: string,
    description?: string,
    defaultVariables?: Record<string, string>,
  ): Promise<TaskTemplate> {
    const template = await this.templateRepository.findOne({ where: { id } });
    if (!template) {
      throw new NotFoundException('Template not found');
    }

    if (name) template.name = name;
    if (title) template.title = title;
    if (description !== undefined) template.description = description;
    if (defaultVariables) template.defaultVariables = defaultVariables;

    return this.templateRepository.save(template);
  }

  async deleteTemplate(id: string): Promise<void> {
    await this.templateRepository.softDelete(id);
  }

  async createTaskFromTemplate(
    templateId: string,
    userId: string,
    tenantId: string | null,
    variables?: Record<string, string>,
  ) {
    const template = await this.getTemplate(templateId, tenantId);

    // Merge template defaults with provided variables
    const mergedVariables = {
      ...template.defaultVariables,
      ...variables,
    };

    // Substitute variables in title and description
    const title = this.substituteVariables(template.title, mergedVariables);
    const description = template.description
      ? this.substituteVariables(template.description, mergedVariables)
      : null;

    return this.tasksService.create(
      { title, description },
      userId,
      tenantId,
    );
  }

  private substituteVariables(
    template: string,
    variables: Record<string, string>,
  ): string {
    let result = template;
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      result = result.replace(regex, value);
    }
    return result;
  }
}

