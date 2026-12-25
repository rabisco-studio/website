// A folha da abertura: riscar em qualquer lugar, o olho que acompanha o ponteiro e as cenas da história.
import { riscar, prepara } from './tinta';

const heroi = document.querySelector<HTMLElement>('[data-folha]')!;
const tela = heroi.querySelector<HTMLCanvasElement>('[data-riscos]')!;
const estojo = heroi.querySelector<HTMLElement>('[data-estojo]')!;
const pupila = heroi.querySelector<SVGGElement>('[data-pupila]')!;
const toque = estojo.querySelector<HTMLButtonElement>('[data-toque]')!;
const parado = matchMedia('(prefers-reduced-motion: reduce)');

const folha = prepara(tela);
const cor = () => estojo.querySelector<HTMLInputElement>('input:checked')!.value;
const comDedo = () => toque.getAttribute('aria-pressed') === 'true';
estojo.hidden = false;
heroi.classList.add('pronta');

riscar(heroi, folha, () => ({ pincel: 'lapis', cor: cor(), tamanho: 7 }), {
  // Um dedo rola a página até a pessoa pedir para riscar; links e botões continuam sendo links e botões.
  aceita: (e) => !(e.target as Element).closest('a, button, label, .estojo') && (e.pointerType !== 'touch' || comDedo()),
});
estojo.querySelector('[data-limpar]')!.addEventListener('click', () => folha.limpar());

const textos = [toque.textContent!, toque.dataset.parar!];
toque.addEventListener('click', () => {
  const ligado = !comDedo();
  toque.setAttribute('aria-pressed', String(ligado));
  toque.textContent = textos[Number(ligado)];
  heroi.classList.toggle('no-toque', ligado);
});

heroi.addEventListener('pointermove', (e) => {
  if (parado.matches || e.pointerType === 'touch') return;
  const olho = (pupila.parentNode as SVGGElement).querySelector('circle')!.getBoundingClientRect();
  const x = e.clientX - (olho.left + olho.width / 2);
  const y = e.clientY - (olho.top + olho.height / 2);
  const d = Math.hypot(x, y) || 1;
  const passo = Math.min(14, d / 8);
  pupila.style.transform = `translate(${(x / d) * passo}px, ${(y / d) * passo}px)`;
});

const conto = document.querySelector<HTMLElement>('[data-conto]')!;
const figura = conto.querySelector<HTMLElement>('[data-cena]')!;
const trechos = conto.querySelectorAll<HTMLElement>('[data-trecho]');
const mostra = (trecho: HTMLElement) => {
  figura.dataset.cena = trecho.dataset.trecho;
  for (const li of trechos) li.toggleAttribute('data-ativo', li === trecho);
};
conto.classList.add('anda');
mostra(trechos[0]);
const vigia = new IntersectionObserver((vistos) => vistos.forEach((v) => v.isIntersecting && mostra(v.target as HTMLElement)), {
  rootMargin: '-54% 0px -44% 0px',
});
for (const li of trechos) vigia.observe(li);
