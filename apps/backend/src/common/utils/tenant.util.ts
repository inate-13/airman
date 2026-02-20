export function enforceTenant<T extends { where?: any }>(
  args: T,
  tenantId: string,
): T {
  return {
    ...args,
    where: {
      ...(args.where || {}),
      tenantId,
    },
  };
}

export function attachTenantToData<T extends { data?: any }>(
  args: T,
  tenantId: string,
): T {
  return {
    ...args,
    data: {
      ...(args.data || {}),
      tenantId,
    },
  };
}