import _ from "lodash";

export const convertKeysToSnakeCase = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map(convertKeysToSnakeCase);
  } else if (_.isPlainObject(obj)) {
    return Object.entries(obj).reduce((acc, [key, value]) => {
      const snakeKey = _.snakeCase(key);
      acc[snakeKey] = convertKeysToSnakeCase(value);
      return acc;
    }, {});
  }
  return obj; // primitives, functions, etc. returned as-is
};
