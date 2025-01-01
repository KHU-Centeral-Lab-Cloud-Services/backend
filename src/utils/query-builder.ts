import appConfig from '../config/app.config';

export default {
  index: (inputs: {
    numericFields: string[];
    searchFields: string[];
    existFields: string[];
    query: any;
    includesCollections?: string[];
    dateFields?: string[];
    ignoreDeletedItemsInIncludes?: string[];
  }) => {
    const {
      page,
      perPage,
      sortKey,
      sortValue,
      createdAtLt,
      createdAtGte,
      includes,
      ...filters
    } = inputs.query;
    let sorts: any = {
      createdAt: 'desc',
    };


    for (const numericField of inputs.numericFields) {
      if (filters[numericField] === 0) {
        filters[numericField] = null;
      } else if (filters[numericField] === -1) {
        filters[numericField] = {
          not: null,
        };
      } else if (filters[numericField]) {
        filters[numericField] = {
          in: Array.isArray(filters[numericField])
            ? filters[numericField]
            : [parseInt(filters[numericField])],
        };
      }
    }

    let pagination = {
      perPage: appConfig.pagination.perPage,
      page: 1,
    };

    if (createdAtLt && createdAtGte) {
      filters['createdAt'] = {
        gte: createdAtGte,
        lte: createdAtLt,
      };
    }

    if (sortKey && sortValue) {
      sorts = {
        [sortKey]: parseInt(sortValue) === -1 ? 'desc' : 'asc',
      };
    }

    if (page && perPage) {
      pagination = {
        perPage: parseInt(perPage),
        page: parseInt(page),
      };
    }

    for (const searchField of inputs.searchFields) {
      if (filters[searchField]) {
        filters[searchField] = {
          contains: filters[searchField],
        };
      }
    }

    for (const existField of inputs.existFields) {
      if (filters[existField]) {
        if (filters[existField] === 'true') {
          filters[existField] = {
            not: null,
          };
        } else {
          filters[existField] = null;
        }
      }
    }

    if (!filters?.deletedAt) {
      filters['deletedAt'] = null;
    }

    if (inputs.dateFields) {
      for (const dateField of inputs.dateFields) {
        if (filters[dateField + 'Gte'] || filters[dateField + 'Lte']) {
          filters[dateField] = {};
          if (filters[dateField + 'Gte']) {
            filters[dateField]['gte'] = filters[dateField + 'Gte'];
          }

          if (filters[dateField + 'Lte']) {
            filters[dateField]['lte'] = filters[dateField + 'Lte'];
          }

          delete filters[dateField + 'Gte'];
          delete filters[dateField + 'Lte'];
        }
      }
    }

    let includesCollections = {};
    if (includes) {
      for (const include of includes) {
        includesCollections = convertNestedIncludes(
          include,
          includesCollections,
          {
            ignoreDeletedItemsInIncludes: inputs?.ignoreDeletedItemsInIncludes,
          },
        );
      }
    }
    if (inputs.searchFields.includes('fullName') && inputs.query.fullName) {
      const fullName = inputs.query.fullName.split(' ');

      delete filters.fullName;

      if (fullName.length === 1) {
        filters['OR'] = [
          {
            firstName: {
              contains: fullName[0],
            },
          },
          {
            lastName: {
              contains: fullName[0],
            },
          },
        ];
      } else if (fullName.length >= 2) {
        filters['AND'] = [
          {
            firstName: {
              contains: fullName[0],
            },
          },
          {
            lastName: {
              contains: fullName[fullName.length - 1],
            },
          },
        ];
      }
    }

    return {
      filters: filters,
      sorts: sorts,
      pagination: pagination,
      includes: includesCollections,
    };
  },
};

function convertNestedIncludes(
  include: string,
  result: any,
  options: {
    ignoreDeletedItemsInIncludes?: string[];
  },
) {
  const keys = include.split('.');

  if (!(keys[0] in result)) {
    result[keys[0]] = options?.ignoreDeletedItemsInIncludes?.includes(keys[0])
      ? {
          where: {
            deletedAt: null,
          },
          include: {},
        }
      : {
          include: {},
        };
  }

  let parent = result[keys[0]];
  for (const key of keys.slice(1)) {
    if (!(key in parent['include'])) {
      parent['include'][key] = options?.ignoreDeletedItemsInIncludes?.includes(
        key,
      )
        ? {
            where: {
              deletedAt: null,
            },
            include: {},
          }
        : {
            include: {},
          };
    }
  }

  return result;
}
