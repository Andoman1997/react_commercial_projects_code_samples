import { createElement } from 'react'

/**
 * Base interface for discriminated union resources.
 * Components must have a 'resource' field that acts as the discriminator.
 */
export interface Resource {
  resource: string
}

export type MapDiscriminatedComponent<T extends Resource, K extends keyof T> = {
  [V in T[K]]: ((props: Extract<T, Record<K, V>>) => React.ReactElement | null) | null
}

/**
 * Maps a discriminated union type to its corresponding component.
 * 
 * This pattern allows type-safe component rendering based on a resource type.
 * The TypeScript compiler ensures all resource types are handled.
 * 
 * Example:
 * ```ts
 * type MyResource = { resource: 'page' } | { resource: 'post' }
 * const map = {
 *   page: PageComponent,
 *   post: PostComponent,
 * }
 * const Component = componentMapper(map)
 * ```
 */
export function componentMapper<T extends Resource>(
  map: MapDiscriminatedComponent<T, 'resource'>
): React.FC<T> {
  return props => {
    const render = map[props.resource as T['resource']]
    if (!render) {
      return null
    }

    return createElement(render, props as any)
  }
}

