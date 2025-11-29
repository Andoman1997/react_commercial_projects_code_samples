import React from 'react'
import { componentMapper, Resource } from '../lib/component'

/**
 * Example usage of componentMapper pattern.
 * 
 * Demonstrates type-safe component rendering based on discriminated unions.
 */

// Define resource types
type PageResource = { resource: 'page'; title: string; content: string }
type PostResource = { resource: 'post'; title: string; excerpt: string }
type ProductResource = { resource: 'product'; name: string; price: number }

type ContentResource = PageResource | PostResource | ProductResource

// Define components for each resource type
const PageComponent: React.FC<PageResource> = ({ title, content }) => (
  <article>
    <h1>{title}</h1>
    <div>{content}</div>
  </article>
)

const PostComponent: React.FC<PostResource> = ({ title, excerpt }) => (
  <article>
    <h2>{title}</h2>
    <p>{excerpt}</p>
  </article>
)

const ProductComponent: React.FC<ProductResource> = ({ name, price }) => (
  <div>
    <h3>{name}</h3>
    <p>${price}</p>
  </div>
)

// Create the mapper
const ContentMapper = componentMapper<ContentResource>({
  page: PageComponent,
  post: PostComponent,
  product: ProductComponent,
})

// Usage - TypeScript ensures type safety
export function ContentRenderer({ resource }: ContentResource) {
  return <ContentMapper resource={resource} {...resource} />
}

