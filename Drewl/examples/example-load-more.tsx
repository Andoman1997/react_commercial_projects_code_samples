import React from 'react'
import { useLoadMore } from '../hooks/use-load-more'

/**
 * Example usage of useLoadMore hook for infinite scroll.
 */

interface Post {
  id: number
  title: string
  content: string
}

export function PostsListExample({ initialPosts }: { initialPosts: any }) {
  const { items, loading, loadMore, complete } = useLoadMore(
    initialPosts,
    async (page, perPage) => {
      const response = await fetch(`endpoint/posts?page=${page}&per_page=${perPage}`)
      const data = await response.json()
      return data.items
    }
  )

  return (
    <div>
      {items.map((post: Post) => (
        <article key={post.id}>
          <h2>{post.title}</h2>
          <p>{post.content}</p>
        </article>
      ))}
      
      {!complete && (
        <button onClick={loadMore} disabled={loading}>
          {loading ? 'Loading...' : 'Load More'}
        </button>
      )}
    </div>
  )
}

