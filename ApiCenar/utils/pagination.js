const getPagination = (query, allowedSortFields = [], defaultSort = 'createdAt') => {
  let page = parseInt(query.page, 10);
  if (isNaN(page) || page < 1) page = 1;

  let pageSize = parseInt(query.pageSize, 10);
  if (isNaN(pageSize) || pageSize < 1) pageSize = 10;
  if (pageSize > 100) pageSize = 100;

  const skip = (page - 1) * pageSize;

  const sortField = allowedSortFields.includes(query.sortBy)
    ? query.sortBy
    : defaultSort;

  const sortDir = query.sortDirection === 'asc' ? 1 : -1;
  const sort = { [sortField]: sortDir };

  return { page, pageSize, skip, sort };
};

module.exports = { getPagination };
