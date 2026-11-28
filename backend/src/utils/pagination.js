export function pagination(query) {
  const page = Math.max(1, Number.parseInt(query.page || '1', 10));
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit || '10', 10)));
  const sort = ['createdAt', 'deadline', 'priority', 'status', 'name', 'title'].includes(query.sort)
    ? query.sort : 'createdAt';
  const order = query.order === 'asc' ? 1 : -1;
  return { page, limit, skip: (page - 1) * limit, sort: { [sort]: order } };
}
