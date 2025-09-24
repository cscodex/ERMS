import { Request, Response, NextFunction } from 'express';
import { storage } from './storage';
import { type InsertErrorLog, type InsertAuditLog } from '@shared/schema';

// Use existing Express User interface from auth.ts
import { User } from '@shared/schema';

// Error logging middleware
export const errorLoggingMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Preserve original error status and message
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';

  // Create safe metadata without sensitive data
  const safeMetadata = {
    params: req.params,
    query: req.query,
    headers: Object.fromEntries(
      Object.entries(req.headers).filter(([key]) => 
        !['cookie', 'authorization', 'x-auth-token', 'x-api-key'].includes(key.toLowerCase())
      )
    ),
    // Only log non-sensitive body fields for non-authentication routes
    body: req.path.includes('/login') || req.path.includes('/register') || req.path.includes('/password') 
      ? '[REDACTED - Authentication endpoint]' 
      : req.body
  };

  // Log the error to database
  const errorData: InsertErrorLog = {
    level: status >= 500 ? 'error' : 'warn',
    message: `${status}: ${message}`,
    stack: status >= 500 ? err.stack : undefined,
    userId: req.user?.id,
    userType: req.user ? (req.user.role === 'student' ? 'student' : 'teacher') : undefined,
    requestPath: req.path,
    requestMethod: req.method,
    userAgent: req.get('User-Agent'),
    ipAddress: req.ip || req.connection.remoteAddress,
    sessionId: req.sessionID,
    metadata: JSON.stringify(safeMetadata)
  };

  // Log to database asynchronously
  storage.logError(errorData).catch(dbError => {
    console.error('Failed to log error to database:', dbError);
  });

  // Also log to console for immediate debugging
  console.error('Application Error:', {
    status,
    message: err.message,
    stack: err.stack,
    user: req.user?.id,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Send error response with preserved status and message
  res.status(status).json({
    message: message,
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};

// Request logging middleware (must run after session middleware)
export const requestLoggingMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Skip logging for static assets and health checks
  if (req.path.includes('/assets/') || req.path === '/health' || req.path.includes('/vite/')) {
    return next();
  }

  // Log request start time
  const startTime = Date.now();
  
  // Use res.on('finish') to capture response completion
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    
    // Log warning for slow requests (>5 seconds)
    if (duration > 5000) {
      const warningData: InsertErrorLog = {
        level: 'warn',
        message: `Slow request detected: ${req.method} ${req.path} took ${duration}ms`,
        userId: req.user?.id,
        userType: req.user ? (req.user.role === 'student' ? 'student' : 'teacher') : 'anonymous',
        requestPath: req.path,
        requestMethod: req.method,
        userAgent: req.get('User-Agent'),
        ipAddress: req.ip || req.connection.remoteAddress,
        sessionId: req.sessionID,
        metadata: JSON.stringify({
          duration,
          statusCode: res.statusCode,
          contentLength: res.get('content-length'),
          authenticated: !!req.user
        })
      };

      storage.logError(warningData).catch(dbError => {
        console.error('Failed to log warning to database:', dbError);
      });
    }
  });

  next();
};

// Audit logging service
export class AuditLogger {
  static async logAction(
    action: string,
    resource: string,
    userId: string,
    userType: 'teacher' | 'student',
    userEmail: string,
    req?: Request,
    options?: {
      resourceId?: string;
      oldValues?: any;
      newValues?: any;
      success?: boolean;
      errorMessage?: string;
    }
  ): Promise<void> {
    try {
      const auditData: InsertAuditLog = {
        action,
        resource,
        resourceId: options?.resourceId,
        userId,
        userType,
        userEmail,
        oldValues: options?.oldValues ? JSON.stringify(options.oldValues) : undefined,
        newValues: options?.newValues ? JSON.stringify(options.newValues) : undefined,
        ipAddress: req?.ip || req?.connection.remoteAddress,
        userAgent: req?.get('User-Agent'),
        sessionId: req?.sessionID,
        success: options?.success ?? true,
        errorMessage: options?.errorMessage
      };

      await storage.logAudit(auditData);
    } catch (error) {
      console.error('Failed to log audit action:', error);
      // Don't throw - audit logging should not break the main application flow
    }
  }

  // Convenience methods for common actions
  static async logLogin(userId: string, userType: 'teacher' | 'student', userEmail: string, req: Request, success: boolean = true, errorMessage?: string): Promise<void> {
    await this.logAction('login', 'authentication', userId, userType, userEmail, req, { success, errorMessage });
  }

  static async logLogout(userId: string, userType: 'teacher' | 'student', userEmail: string, req: Request): Promise<void> {
    await this.logAction('logout', 'authentication', userId, userType, userEmail, req);
  }

  static async logCreate(resource: string, resourceId: string, userId: string, userType: 'teacher' | 'student', userEmail: string, newValues: any, req?: Request): Promise<void> {
    await this.logAction('create', resource, userId, userType, userEmail, req, { resourceId, newValues });
  }

  static async logUpdate(resource: string, resourceId: string, userId: string, userType: 'teacher' | 'student', userEmail: string, oldValues: any, newValues: any, req?: Request): Promise<void> {
    await this.logAction('update', resource, userId, userType, userEmail, req, { resourceId, oldValues, newValues });
  }

  static async logDelete(resource: string, resourceId: string, userId: string, userType: 'teacher' | 'student', userEmail: string, oldValues: any, req?: Request): Promise<void> {
    await this.logAction('delete', resource, userId, userType, userEmail, req, { resourceId, oldValues });
  }

  static async logView(resource: string, resourceId: string, userId: string, userType: 'teacher' | 'student', userEmail: string, req?: Request): Promise<void> {
    await this.logAction('view', resource, userId, userType, userEmail, req, { resourceId });
  }
}