export class AppError extends Error {
    constructor(
      message: string,
      public statusCode = 500
    ) {
      super(message);
      this.name = "AppError";
    }
  }
  
  export class NotFoundError extends AppError {
    constructor(message = "Resource not found") {
      super(message, 404);
    }
  }
  
  export class ValidationError extends AppError {
    constructor(message = "Validation failed") {
      super(message, 400);
    }
  }