export type Project = {
  id: string
  name: string
  description: string
  url?: string
  image?: string
  /** Ruta a una página estática bajo /public para previsualización en iframe. */
  embed?: string
  stack: string[]
  tags: ('web' | 'ecommerce' | 'landing' | 'app')[]
  year?: number
  status?: 'live' | 'wip' | 'archived'
}

export const projects: Project[] = [
  {
    id: 'rbflex',
    name: 'RB Flex',
    description:
      'Landing para empresa de reparación hidráulica en Chile. Maquetada custom, SEO técnico, datos estructurados.',
    url: 'https://rb-flex.com/',
    embed: 'projects/rbflex/index.html',
    image: 'projects/rbflex/preview.jpg',
    stack: ['HTML', 'CSS', 'JS'],
    tags: ['landing', 'web'],
    year: 2025,
    status: 'live',
  },
  {
    id: 'linanaturals',
    name: 'LinaNaturals',
    description:
      'Tienda para un emprendimiento de jabones botánicos: catálogo con stock, lanzamientos con cuenta regresiva, carrito y editor de inventario.',
    url: 'https://4b1t-git.github.io/PaginaClienteJabones/',
    embed: 'projects/jabones/index.html',
    image: 'projects/jabones/preview.jpg',
    stack: ['React', 'TypeScript', 'Vite'],
    tags: ['ecommerce', 'web'],
    year: 2026,
    status: 'live',
  },
  {
    id: 'placeholder-1',
    name: 'Proyecto en construcción',
    description: 'Pronto verás aquí uno de mis trabajos.',
    stack: ['React', 'TypeScript', 'Tailwind'],
    tags: ['web'],
    status: 'wip',
  },
  {
    id: 'placeholder-3',
    name: 'Proyecto en construcción',
    description: 'Pronto verás aquí uno de mis trabajos.',
    stack: ['Astro', 'Tailwind', 'CMS'],
    tags: ['landing'],
    status: 'wip',
  },
  {
    id: 'placeholder-4',
    name: 'Proyecto en construcción',
    description: 'Pronto verás aquí uno de mis trabajos.',
    stack: ['React', 'Vite', 'Three.js'],
    tags: ['web'],
    status: 'wip',
  },
]

export const filterTags = ['todos', 'web', 'ecommerce', 'landing', 'app'] as const
export type FilterTag = (typeof filterTags)[number]
