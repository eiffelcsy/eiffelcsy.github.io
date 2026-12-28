import type { RouterConfig } from '@nuxt/schema'

// Glide to sections within a page, but never scroll-animate between pages.
export default <RouterConfig>{
  scrollBehaviorType: import.meta.client && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto',
}
