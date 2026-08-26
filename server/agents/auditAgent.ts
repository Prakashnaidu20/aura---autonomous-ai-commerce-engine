import { auditService } from '../services/auditService';

export class AuditAgent {
  getLogs(filter?: string, limit = 50) {
    return auditService.getEvents(filter, limit);
  }
}

export const auditAgent = new AuditAgent();
