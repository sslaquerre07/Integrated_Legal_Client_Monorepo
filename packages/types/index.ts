// Export types for Redux
export * from "./dtos/nodesDTO"
export * from "./dtos/commentsDTO"
export * from "./dtos/projectDTO"
export * from "./dtos/projectPermissionsDTO"
export * from "./dtos/auth.dto"
export * from "./dtos/users.dto"

// General Types

// Solves camelCase vs snake_case problem with database types via key remapping
// https://www.typescriptlang.org/docs/handbook/2/mapped-types.html#key-remapping-via-as
type CamelToSnake<S extends string> =
  S extends `${infer Head}${infer Tail}`
    ? `${Head extends Uncapitalize<Head> ? Head : `_${Lowercase<Head>}`}${CamelToSnake<Tail>}`
    : S;

export type SnakeCaseKeys<T> = {
  [K in keyof T as K extends string ? CamelToSnake<K> : K]: T[K];
};
