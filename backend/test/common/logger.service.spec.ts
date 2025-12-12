import { LoggerService } from '../../src/common/services/logger.service';

describe('LoggerService', () => {
  let service: LoggerService;

  beforeEach(() => {
    service = new LoggerService();
  });

  describe('log', () => {
    it('should log info message', () => {
      expect(() => service.log('Test message', 'TestContext')).not.toThrow();
    });

    it('should log without context', () => {
      expect(() => service.log('Test message')).not.toThrow();
    });
  });

  describe('error', () => {
    it('should log error message with trace', () => {
      expect(() =>
        service.error('Error message', 'Error trace', 'TestContext'),
      ).not.toThrow();
    });

    it('should log error without trace', () => {
      expect(() => service.error('Error message')).not.toThrow();
    });
  });

  describe('warn', () => {
    it('should log warning message', () => {
      expect(() => service.warn('Warning message', 'TestContext')).not.toThrow();
    });
  });

  describe('debug', () => {
    it('should log debug message', () => {
      expect(() => service.debug('Debug message', 'TestContext')).not.toThrow();
    });
  });

  describe('verbose', () => {
    it('should log verbose message', () => {
      expect(() =>
        service.verbose('Verbose message', 'TestContext'),
      ).not.toThrow();
    });
  });

  describe('audit', () => {
    it('should log audit entry with all parameters', () => {
      expect(() =>
        service.audit('CREATE', 'Book', 1, 1, { title: 'Test Book' }),
      ).not.toThrow();
    });

    it('should log audit entry without optional parameters', () => {
      expect(() => service.audit('DELETE', 'Book', 1)).not.toThrow();
    });

    it('should log audit entry with string entityId', () => {
      expect(() => service.audit('EXPORT', 'Book', 'all')).not.toThrow();
    });
  });
});
