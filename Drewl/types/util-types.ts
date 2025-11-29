import type { GetStaticProps } from 'next'
import type React from 'react'

type ThenArg<T> = T extends PromiseLike<infer U> ? U : T
type GetStaticPropsArg<T> = T extends GetStaticProps<infer U> ? U : T
type FuncType = (...args: any) => any

/**
 * Extracts the props type from a Next.js getStaticProps function.
 * Useful for deriving page prop types from data fetching functions.
 */
export type ExtractGetterProps<T extends FuncType> = GetStaticPropsArg<ThenArg<ReturnType<T>>>

/**
 * Recursively makes all readonly properties mutable.
 * Useful when you need to modify deeply nested readonly structures.
 */
export type MutableDeep<BaseType> = {
  -readonly [KeyType in keyof BaseType]: BaseType[KeyType] extends Record<any, any>
    ? MutableDeep<BaseType[KeyType]>
    : BaseType[KeyType]
}

/**
 * Discriminates a union type by a specific key-value pair.
 * 
 * Example:
 * ```ts
 * type Union = { type: 'a', x: number } | { type: 'b', y: string }
 * type OnlyA = DiscriminateUnion<Union, 'type', 'a'> // { type: 'a', x: number }
 * ```
 */
export type DiscriminateUnion<T, K extends keyof T, V extends T[K]> = T extends Record<K, V>
  ? T
  : never

/**
 * Maps a discriminated union to a component map.
 * 
 * Creates a type-safe mapping where each union variant maps to a component
 * that receives only that variant's props.
 */
export type MapComponentItem<T extends Record<K, string>, K extends keyof T, R> = {
  [V in T[K]]: (props: DiscriminateUnion<T, K, V>) => R
}

/**
 * Maps a discriminated union to a mapper function map.
 * Similar to MapComponentItem but for data transformation functions.
 */
export type MapMapper<T extends Record<K, string>, K extends keyof T, R> = {
  [V in T[K]]: (props: DiscriminateUnion<T, K, V>, context: any) => R
}

/**
 * Maps a discriminated union to a component renderer map.
 * Used with componentMapper for type-safe component rendering.
 */
export type MapDiscriminatedComponent<T extends Record<K, string>, K extends keyof T> = {
  [V in T[K]]: ((props: DiscriminateUnion<T, K, V>) => React.ReactElement | null) | null
}

