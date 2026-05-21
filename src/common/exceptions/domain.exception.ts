export class DomainException extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 422,
    public readonly options?: { cause?: Error; context?: Record<string, unknown> },
  ) {
    super(message, { cause: options?.cause });
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
