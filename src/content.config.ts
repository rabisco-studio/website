import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

export const collections = {
  paginas: defineCollection({
    loader: glob({ pattern: '**/*.mdx', base: './src/content/paginas' }),
    schema: z.object({ titulo: z.string().min(1), resumo: z.string().min(1) }),
  }),
};
