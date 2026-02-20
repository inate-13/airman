import { Prisma } from '@prisma/client';

export function tenantMiddleware(tenantId: string) {
  return async (params: Prisma.MiddlewareParams, next: any) => {
    if (
      params.model &&
      params.action.startsWith('find') &&
      params.args?.where
    ) {
      params.args.where = {
        ...params.args.where,
        tenantId,
      };
    }

    return next(params);
  };
}
