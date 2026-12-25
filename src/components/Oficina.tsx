// As três amostras: pintar numa folha, puxar os pontos de uma curva e separar camadas.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { prepara, riscar, type Folha, type Pincel, type Traco } from '../scripts/tinta';

type Textos = Record<string, string>;
const ABAS = ['pintar', 'vetor', 'juntar'] as const;
type Aba = (typeof ABAS)[number];

export default function Oficina({ t }: { t: Textos }) {
  const [aba, setAba] = useState<Aba>('pintar');
  const botoes = useRef<Partial<Record<Aba, HTMLButtonElement | null>>>({});
  const teclado = (e: KeyboardEvent) => {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!passo) return;
    e.preventDefault();
    const nova = ABAS[(ABAS.indexOf(aba) + passo + ABAS.length) % ABAS.length];
    setAba(nova);
    botoes.current[nova]?.focus();
  };
  const Mesa = { pintar: Pintar, vetor: Vetor, juntar: Juntar }[aba];
  return (
    <div className="oficina">
      <div className="abas" role="tablist" aria-label={t.of_abas} onKeyDown={teclado}>
        {ABAS.map((a) => (
          <button key={a} ref={(b) => void (botoes.current[a] = b)} type="button" role="tab" id={`aba-${a}`} aria-selected={a === aba} aria-controls="bancada" tabIndex={a === aba ? 0 : -1} onClick={() => setAba(a)}>
            {t[`${a}_h`]}
          </button>
        ))}
      </div>
      <div className="bancada" id="bancada" role="tabpanel" aria-labelledby={`aba-${aba}`}>
        <Mesa t={t} />
      </div>
    </div>
  );
}

const PINCEIS: Pincel[] = ['lapis', 'caneta', 'marcador', 'aerografo'];
const CORES = [['#d1495b', 'vermelho'], ['#30638e', 'azul'], ['#2f6f4f', 'verde'], ['#edae49', 'amarelo'], ['#1b2430', 'tinta']];

function Pintar({ t }: { t: Textos }) {
  const [traco, setTraco] = useState<Traco>({ pincel: 'lapis', cor: CORES[0][0], tamanho: 14 });
  const atual = useRef(traco);
  atual.current = traco;
  const tela = useRef<HTMLCanvasElement>(null);
  const folha = useRef<Folha>(null);

  useEffect(() => {
    const f = (folha.current = prepara(tela.current!));
    let mexeu = false;
    const solta = riscar(tela.current!, f, () => atual.current, { comecou: () => (mexeu = true) });
    // Quatro ondas de exemplo, uma por pincel, riscadas à vista de quem chega.
    const { width, height } = tela.current!.getBoundingClientRect();
    const onda = (k: number, i: number) => ({
      x: width * (0.1 + 0.8 * i),
      y: height * (0.2 + 0.2 * k) + Math.sin(i * Math.PI * 4) * height * 0.06,
      p: 0.3 + 0.5 * Math.sin(i * Math.PI),
    });
    const total = 60;
    const risca = (n: number) => {
      const k = Math.floor(n / total);
      const i = n % total;
      f.segmento(onda(k, i / total), onda(k, (i + 1) / total), { pincel: PINCEIS[k], cor: CORES[k][0], tamanho: 14 });
    };
    let n = 0;
    let pedido = 0;
    const anda = () => {
      if (mexeu) return;
      for (let k = 0; k < 3 && n < total * 4; k++) risca(n++);
      if (n < total * 4) pedido = requestAnimationFrame(anda);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) while (n < total * 4) risca(n++);
    else pedido = requestAnimationFrame(anda);
    return () => {
      cancelAnimationFrame(pedido);
      solta();
    };
  }, []);

  return (
    <>
      <div className="controles">
        <p>{t.pintar_p}</p>
        <fieldset>
          <legend>{t.of_pincel}</legend>
          <div className="fichas">
            {PINCEIS.map((p) => (
              <label key={p}>
                <input type="radio" name="pincel" checked={traco.pincel === p} onChange={() => setTraco({ ...traco, pincel: p })} />
                <span>{t[`of_${p}`]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>{t.of_cor}</legend>
          <div className="tintas">
            {CORES.map(([cor, nome]) => (
              <label key={cor} title={t[`cor_${nome}`]}>
                <input type="radio" name="tinta" aria-label={t[`cor_${nome}`]} checked={traco.cor === cor} onChange={() => setTraco({ ...traco, cor })} />
                <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><circle cx="12" cy="12" r="12" fill={cor} /></svg>
              </label>
            ))}
          </div>
        </fieldset>
        <label>
          <span className="rotulo">{t.of_tamanho}</span>
          <input type="range" min="3" max="48" value={traco.tamanho} onChange={(e) => setTraco({ ...traco, tamanho: Number(e.target.value) })} />
        </label>
        <button type="button" onClick={() => folha.current?.limpar()}>{t.of_limpar}</button>
      </div>
      <div className="mesa grade"><canvas ref={tela} role="img" aria-label={t.of_folha} /></div>
    </>
  );
}

type P = [number, number];
// Quatro pontos do bico; cada trecho tem as duas alças da curva.
const PONTOS: P[] = [[110, 150], [600, 235], [600, 400], [170, 335]];
const ALCAS: P[] = [[270, 40], [510, 75], [635, 290], [630, 350], [545, 340], [410, 325], [115, 290], [85, 215]];

function Vetor({ t }: { t: Textos }) {
  const [pontos, setPontos] = useState(PONTOS);
  const [alcas, setAlcas] = useState(ALCAS);
  const [zoom, setZoom] = useState(1);
  const svg = useRef<SVGSVGElement>(null);
  const pega = useRef<{ tipo: 'ponto' | 'alca'; n: number; x: number; y: number } | null>(null);

  const mover = (tipo: 'ponto' | 'alca', n: number, dx: number, dy: number) => {
    const soma = ([x, y]: P): P => [Math.min(700, Math.max(10, x + dx)), Math.min(480, Math.max(10, y + dy))];
    if (tipo === 'alca') return setAlcas((a) => a.map((v, i) => (i === n ? soma(v) : v)));
    setPontos((a) => a.map((v, i) => (i === n ? soma(v) : v)));
    // As alças de um ponto vão junto com ele.
    const dele = [n * 2, (n * 2 + 7) % 8];
    setAlcas((a) => a.map((v, i) => (dele.includes(i) ? soma(v) : v)));
  };
  const lugar = (e: PointerEvent) => {
    const m = svg.current!.getScreenCTM()!.inverse();
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
  };
  const eventos = (tipo: 'ponto' | 'alca', n: number) => ({
    className: 'puxador',
    tabIndex: 0,
    role: 'button',
    'aria-label': (tipo === 'ponto' ? t.of_ponto : t.of_alca).replace('{n}', String(n + 1)),
    onPointerDown: (e: PointerEvent<SVGGElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      const { x, y } = lugar(e);
      pega.current = { tipo, n, x, y };
    },
    onPointerMove: (e: PointerEvent) => {
      const p = pega.current;
      if (!p) return;
      const { x, y } = lugar(e);
      mover(p.tipo, p.n, x - p.x, y - p.y);
      pega.current = { ...p, x, y };
    },
    onPointerUp: () => (pega.current = null),
    onPointerCancel: () => (pega.current = null),
    onKeyDown: (e: KeyboardEvent) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault();
      const passo = e.shiftKey ? 20 : 5;
      mover(tipo, n, d[0] * passo, d[1] * passo);
    },
  });
  const d = `M${pontos[0]}` + pontos.map((_, i) => `C${alcas[i * 2]} ${alcas[i * 2 + 1]} ${pontos[(i + 1) % 4]}`).join('') + 'Z';
  const w = 720 / zoom;
  const h = 490 / zoom;
  // O tamanho das marcas não muda com o zoom, como no editor.
  const u = 1 / zoom;
  return (
    <>
      <div className="controles">
        <p>{t.vetor_p}</p>
        <p>{t.of_puxe}</p>
        <label>
          <span className="rotulo">{t.of_zoom}</span>
          <input type="range" min="1" max="6" step="0.1" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-valuetext={`${Math.round(zoom * 100)}%`} />
        </label>
        <button type="button" onClick={() => { setPontos(PONTOS); setAlcas(ALCAS); setZoom(1); }}>{t.of_voltar}</button>
      </div>
      <div className="mesa grade">
        <svg ref={svg} viewBox={`${600 - 600 / zoom} ${235 - 235 / zoom} ${w} ${h}`} role="group" aria-label={t.of_vetor}>
          <path d={d} fill="#f07f2d" stroke="#1d5bbf" strokeWidth={3 * u} />
          {alcas.map((a, i) => {
            const p = pontos[i % 2 ? ((i + 1) / 2) % 4 : i / 2];
            return <path key={i} d={`M${p}L${a}`} stroke="#1d5bbf" strokeWidth={2 * u} />;
          })}
          {alcas.map((a, i) => (
            <g key={i} {...eventos('alca', i)}>
              <circle className="alvo" cx={a[0]} cy={a[1]} r={22 * u} />
              <circle className="marca-ponto" cx={a[0]} cy={a[1]} r={7 * u} fill="#1d5bbf" stroke="#fff" strokeWidth={2 * u} />
            </g>
          ))}
          {pontos.map((p, i) => (
            <g key={i} {...eventos('ponto', i)}>
              <circle className="alvo" cx={p[0]} cy={p[1]} r={24 * u} />
              <rect className="marca-ponto" x={p[0] - 9 * u} y={p[1] - 9 * u} width={18 * u} height={18 * u} fill="#fff" stroke="#1d5bbf" strokeWidth={3 * u} />
            </g>
          ))}
        </svg>
      </div>
    </>
  );
}

const MESCLAS = [['normal', ''], ['multiplicar', 'multiply'], ['luminosidade', 'luminosity']];

function Juntar({ t }: { t: Textos }) {
  const [vao, setVao] = useState(0);
  const [mostra, setMostra] = useState([true, true, true]);
  const [mescla, setMescla] = useState('');

  // Ao abrir, as camadas se separam sozinhas uma vez, para mostrar do que o desenho é feito.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setVao(70);
    let pedido = 0;
    const inicio = performance.now();
    const anda = (agora: number) => {
      const i = Math.min(1, (agora - inicio) / 1100);
      setVao(70 * (1 - (1 - i) ** 3));
      if (i < 1) pedido = requestAnimationFrame(anda);
    };
    pedido = requestAnimationFrame(anda);
    return () => cancelAnimationFrame(pedido);
  }, []);

  // De frente quando juntas; deitadas e afastadas quando separadas.
  const k = vao / 100;
  const plano = (n: number) => `translate(450 ${450 + (n - 1) * 300 * k}) scale(${1 - 0.28 * k} ${1 - 0.62 * k}) rotate(${-24 * k}) translate(-450 -450)`;
  const folha = <rect x="40" y="40" width="820" height="820" rx="14" fill="#fff" fillOpacity={0.28 * Math.min(1, k * 3)} stroke="#1d5bbf" strokeOpacity={Math.min(1, k * 3)} strokeWidth="4" />;
  const olho = (i: number) => (
    <label className="olho" key={i}>
      <input type="checkbox" checked={mostra[i]} onChange={() => setMostra(mostra.map((v, j) => (i === j ? !v : v)))} />
      {t[`of_c${i + 1}`]}
    </label>
  );
  return (
    <>
      <div className="controles">
        <p>{t.juntar_p}</p>
        <label>
          <span className="rotulo">{t.of_separar}</span>
          <input type="range" min="0" max="100" value={Math.round(vao)} onChange={(e) => setVao(Number(e.target.value))} />
        </label>
        <fieldset><legend>{t.of_mostrar}</legend>{[0, 1, 2].map(olho)}</fieldset>
        <fieldset>
          <legend>{t.of_mescla}</legend>
          <div className="fichas">
            {MESCLAS.map(([nome, modo]) => (
              <label key={nome}>
                <input type="radio" name="mescla" checked={mescla === modo} onChange={() => setMescla(modo)} />
                <span>{t[`of_${nome}`]}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="mesa grade">
        <svg className="isolado" viewBox="-130 -150 1160 1200" role="img" aria-label={t.of_camadas}>
          {mostra[2] && <g transform={plano(2)}>{folha}<circle cx="470" cy="430" r="370" fill="#edae49" /></g>}
          {mostra[1] && (
            <g transform={plano(1)} className={mescla || undefined}>
              {folha}
              <path d="M330 640C300 730 270 800 215 880L300 885C350 820 390 750 410 670Z" fill="#141a22" />
              <path d="M430 175C300 175 235 290 235 430C235 590 320 720 455 720C590 720 660 600 640 455C628 365 600 300 590 262C575 205 510 175 430 175Z" fill="#30638e" />
              <path d="M455 262C420 300 420 380 450 440C490 515 575 520 610 455C628 400 612 330 590 285C560 235 495 225 455 262Z" fill="#fff6e3" />
              <path d="M560 235C660 165 800 190 850 300C872 350 868 400 850 430C815 385 735 368 600 372C565 340 548 285 560 235Z" fill="#f07f2d" />
              <circle cx="505" cy="292" r="44" fill="#d1495b" /><circle cx="507" cy="292" r="25" fill="#141a22" />
              <path d="M60 742C250 700 520 760 840 700C846 720 846 736 838 748C560 800 280 750 66 790C56 775 54 757 60 742Z" fill="#7a4a2b" />
            </g>
          )}
          {mostra[0] && (
            <g transform={plano(0)}>
              {folha}
              <g fill="none" strokeLinecap="round" strokeWidth="9">
                {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${300 + i * 9} ${440 + i * 27}q-22 34 ${30 + i} ${66 + i}`} stroke="#bcd3e6" />)}
                {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${640 + i * 22} ${250 + i * 9}q40 -26 84 -8`} stroke="#ffd9a0" />)}
                {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${120 + i * 78} ${756 + (i % 2) * 8}q24 -9 48 -2`} stroke="#c08a5e" />)}
              </g>
            </g>
          )}
        </svg>
      </div>
    </>
  );
}
