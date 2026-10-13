export default class ServerError extends Error {
  statusCode: number;
  options: any;
  /** Stable machine-readable identifier clients can branch on. */
  code?: string;

  constructor(statusCode: number, message: string, options?: any, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.options = options;
    this.code = code;
  }
}
