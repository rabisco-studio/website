// O que se edita em site.json e versoes.json, conferido na montagem: o que não daria para baixar com segurança para tudo.
import { readFileSync } from 'node:fs';
import { z } from 'astro/zod';
import type { Lingua } from './textos';

const ler = (arquivo: string): unknown => JSON.parse(readFileSync(arquivo, 'utf8'));

export const SISTEMAS = { windows: 'Windows', macos: 'macOS', linux: 'Linux' } as const;

const notas = z.array(z.string().min(1)).min(1);
const versoes = z
  .array(
    z.object({
      versao: z.string().regex(/^\d+\.\d+\.\d+$/),
      data: z.iso.date(),
      notas: z.object({ pt: notas, en: notas }),
      arquivos: z
        .array(
          z.object({
            sistema: z.enum(['windows', 'macos', 'linux']),
            nome: z.string().min(1),
            url: z.string().startsWith('https://'),
            bytes: z.number().int().positive(),
            sha256: z.string().regex(/^[0-9a-f]{64}$/),
          }),
        )
        .min(1),
    }),
  )
  .refine((lista) => {
    const n = lista.map((v) => v.versao.split('.').reduce((t, x) => t * 1e4 + Number(x), 0));
    return n.every((x, i) => i === 0 || x < n[i - 1]);
  }, 'versoes.json precisa ir da versão mais nova para a mais antiga, sem repetir');

const site = z
  .object({
    endereco: z.union([z.literal(''), z.string().regex(/^https:\/\/[a-z0-9.-]+$/)]),
    envio: z.union([z.literal(''), z.string().regex(/^\/[\w-][\w/-]*$/)]),
    contato: z.union([z.literal(''), z.email()]),
  })
  .refine((s) => !s.envio || s.contato, 'para abrir o envio, preencha o contato para pedidos de exclusão');

export const SITE = site.parse(ler(process.env.RABISCO_SITE ?? 'site.json'));
export const VERSOES = versoes.parse(ler(process.env.RABISCO_VERSOES ?? 'versoes.json'));

export const dia = (iso: string, lingua: Lingua): string =>
  new Intl.DateTimeFormat(lingua === 'pt' ? 'pt-BR' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));

/** Formato, importa, exporta (SPEC-013 e SPEC-030 do repositório platform). */
export const FORMATOS: [string, boolean, boolean][] = [
  ['PNG', true, true],
  ['JPEG', true, true],
  ['WebP', true, true],
  ['SVG', true, true],
  ['OpenRaster (ORA)', true, true],
  ['PSD', true, false],
  ['PDF', false, true],
];
