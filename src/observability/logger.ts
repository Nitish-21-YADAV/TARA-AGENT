import { randomUUID } from 'crypto';

export interface RequestLog {
  requestId: string;
  question: string;
  toolsCalled: string[];
  toolInputs: any[];
  tablesRead?: string[];
  latencyMs: number;
  success: boolean;
  error?: string;
  timestamp: Date;
}

const logs: RequestLog[] = [];

export function createRequestLogger(question: string) {
  const requestId = randomUUID();
  const startTime = Date.now();
  const toolsCalled: string[] = [];
  const toolInputs: any[] = [];
  
  return {
    requestId,
    addToolCall(name: string, input: any) {
      toolsCalled.push(name);
      toolInputs.push(input);
    },
    async finalize(success: boolean, error?: string, tables?: string[]) {
      const latencyMs = Date.now() - startTime;
      const log: RequestLog = {
        requestId,
        question,
        toolsCalled,
        toolInputs,
        tablesRead: tables,
        latencyMs,
        success,
        error,
        timestamp: new Date(),
      };
      logs.push(log);
      // Also console log for visibility
      console.log(JSON.stringify(log, null, 2));
      // In production you'd write to a file or external service
    },
    getLogs: () => logs,
  };
}