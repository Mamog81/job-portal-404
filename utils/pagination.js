const paginate = async (model, query, filter = {}, populate = null) => {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.page_size) || 10;
    const skip = (page - 1) * limit;
  
    // Build query
    let dbQuery = model.find(filter);
    
    if (populate) {
      if (Array.isArray(populate)) {
        populate.forEach(pop => dbQuery = dbQuery.populate(pop));
      } else {
        dbQuery = dbQuery.populate(populate);
      }
    }
  
    // Apply sorting
    if (query.ordering) {
      const sortField = query.ordering.startsWith('-') ? 
        { [query.ordering.substring(1)]: -1 } : 
        { [query.ordering]: 1 };
      dbQuery = dbQuery.sort(sortField);
    } else {
      dbQuery = dbQuery.sort({ createdAt: -1 });
    }
  
    // Execute queries
    const [results, total] = await Promise.all([
      dbQuery.skip(skip).limit(limit),
      model.countDocuments(filter)
    ]);
  
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;
  
    return {
      results,
      count: total,
      next: hasNext ? `?page=${page + 1}&page_size=${limit}` : null,
      previous: hasPrev ? `?page=${page - 1}&page_size=${limit}` : null,
      page_count: totalPages,
      current_page: page
    };
  };
  
  module.exports = { paginate };