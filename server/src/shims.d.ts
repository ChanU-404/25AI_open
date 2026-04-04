declare module 'express' {
  export interface Request {
    query: any;
    body: any;
    params: any;
    on: (event: string, cb: () => void) => void;
  }
  export interface Response {
    json: (body: any) => Response;
    status: (code: number) => Response;
    type: (mime: string) => Response;
    send: (body: any) => Response;
    setHeader: (name: string, value: string) => void;
    write: (chunk: string) => void;
    end: () => void;
  }
  type Handler = (req: Request, res: Response) => any;

  interface ExpressApp {
    use: (...args: any[]) => void;
    get: (path: string, handler: Handler) => void;
    post: (path: string, handler: Handler) => void;
    listen: (port: number, cb?: () => void) => void;
  }

  interface ExpressFactory {
    (): ExpressApp;
    json: () => any;
  }

  const express: ExpressFactory;
  export default express;
}

declare module 'cors' {
  const cors: () => any;
  export default cors;
}
