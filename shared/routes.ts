import { z } from 'zod';
import { 
  insertUserSchema, 
  insertEmployeeSchema, 
  insertAttendanceSchema, 
  insertLeaveSchema, 
  users, 
  employees, 
  attendance, 
  leaves 
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
      message: z.string(),
  })
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({
        username: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.object({
            user: z.custom<typeof users.$inferSelect>(),
            token: z.string()
        }),
        401: errorSchemas.unauthorized,
      },
    },
    register: {
        method: 'POST' as const,
        path: '/api/auth/register' as const,
        input: insertUserSchema,
        responses: {
            201: z.custom<typeof users.$inferSelect>(),
            400: errorSchemas.validation,
        }
    }
  },
  employees: {
    list: {
      method: 'GET' as const,
      path: '/api/employees' as const,
      responses: {
        200: z.array(z.custom<typeof employees.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/employees/:id' as const,
      responses: {
        200: z.custom<typeof employees.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/employees' as const,
      input: insertEmployeeSchema,
      responses: {
        201: z.custom<typeof employees.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  attendance: {
    list: {
      method: 'GET' as const,
      path: '/api/attendance' as const,
      input: z.object({
          employeeId: z.coerce.number().optional(),
          date: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof attendance.$inferSelect>()),
      },
    },
    checkIn: {
      method: 'POST' as const,
      path: '/api/attendance/check-in' as const,
      input: z.object({ employeeId: z.number() }),
      responses: {
        201: z.custom<typeof attendance.$inferSelect>(),
      },
    },
    checkOut: {
      method: 'POST' as const,
      path: '/api/attendance/check-out' as const,
      input: z.object({ employeeId: z.number() }),
      responses: {
        200: z.custom<typeof attendance.$inferSelect>(),
      },
    },
  },
  leaves: {
    list: {
      method: 'GET' as const,
      path: '/api/leaves' as const,
      input: z.object({
          employeeId: z.coerce.number().optional(),
          status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof leaves.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/leaves' as const,
      input: insertLeaveSchema,
      responses: {
        201: z.custom<typeof leaves.$inferSelect>(),
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/leaves/:id/status' as const,
      input: z.object({
        status: z.enum(["APPROVED", "REJECTED"]),
      }),
      responses: {
        200: z.custom<typeof leaves.$inferSelect>(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
