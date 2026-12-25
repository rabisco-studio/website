// Um pincel pequeno para as amostras do site. Não é o motor do Rabisco, que é nativo.
export type Pincel = 'lapis' | 'caneta' | 'marcador' | 'aerografo';
export interface Traco {
  pincel: Pincel;
  cor: string;
  tamanho: number;
}
export interface Ponto {
  x: number;
  y: number;
  /** De 0 a 1. */
  p: number;
}
export interface Folha {
  tela: HTMLCanvasElement;
  segmento(a: Ponto, b: Ponto, t: Traco): void;
  limpar(): void;
}

/** A tela acompanha o tamanho dela na página sem perder o que já foi riscado. */
export function prepara(tela: HTMLCanvasElement): Folha {
  const c = tela.getContext('2d')!;
  let escala = 1;
  const ajusta = () => {
    const { width, height } = tela.getBoundingClientRect();
    escala = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(width * escala);
    const h = Math.round(height * escala);
    if (!w || !h || (w === tela.width && h === tela.height)) return;
    const antes = tela.width && tela.height ? Object.assign(document.createElement('canvas'), { width: tela.width, height: tela.height }) : null;
    antes?.getContext('2d')!.drawImage(tela, 0, 0);
    tela.width = w;
    tela.height = h;
    if (antes) c.drawImage(antes, 0, 0);
  };
  ajusta();
  new ResizeObserver(ajusta).observe(tela);

  return {
    tela,
    limpar: () => c.clearRect(0, 0, tela.width, tela.height),
    segmento(a, b, t) {
      c.save();
      c.scale(escala, escala);
      c.lineCap = 'round';
      c.strokeStyle = c.fillStyle = t.cor;
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      if (t.pincel === 'caneta' || t.pincel === 'marcador') {
        c.lineWidth = t.pincel === 'caneta' ? t.tamanho * (0.35 + b.p) : t.tamanho * 1.8;
        if (t.pincel === 'marcador') {
          // Tinta clara e cheia que só escurece: o traço não mostra emendas, e dois traços se misturam.
          c.strokeStyle = `color-mix(in srgb, ${t.cor} 55%, white)`;
          c.globalCompositeOperation = 'darken';
        }
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.stroke();
      } else {
        // Marcas ao longo do traço: grão no lápis, névoa no aerógrafo.
        const raio = t.pincel === 'lapis' ? t.tamanho / 2 : t.tamanho * 1.6;
        const passo = t.pincel === 'lapis' ? 1 : 2;
        for (let i = 0; i <= d; i += passo) {
          const x = a.x + ((b.x - a.x) * i) / (d || 1);
          const y = a.y + ((b.y - a.y) * i) / (d || 1);
          const n = t.pincel === 'lapis' ? 3 + raio * 1.4 : 16;
          for (let k = 0; k < n; k++) {
            const r = raio * (0.4 + b.p * 0.8) * Math.sqrt(Math.random()) * (t.pincel === 'lapis' ? 1 : Math.random());
            const g = Math.random() * Math.PI * 2;
            const lado = t.pincel === 'lapis' ? 0.8 + Math.random() * 1.1 : 1.6;
            c.globalAlpha = t.pincel === 'lapis' ? 0.25 + Math.random() * 0.5 : 0.2;
            c.fillRect(x + Math.cos(g) * r, y + Math.sin(g) * r, lado, lado);
          }
        }
      }
      c.restore();
    },
  };
}

/** Liga o ponteiro à folha. `area` recebe os eventos; a folha pode ficar por baixo de outras coisas. */
export function riscar(area: HTMLElement, folha: Folha, traco: () => Traco, { aceita = () => true, comecou = () => {} }: { aceita?: (e: PointerEvent) => boolean; comecou?: () => void } = {}): () => void {
  let ultimo: Ponto | null = null;
  const ponto = (e: PointerEvent): Ponto => {
    const r = folha.tela.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, p: e.pointerType === 'mouse' ? 0.5 : e.pressure || 0.5 };
  };
  const desce = (e: PointerEvent) => {
    if (e.button !== 0 || !e.isPrimary || !aceita(e)) return;
    comecou();
    area.setPointerCapture(e.pointerId);
    ultimo = ponto(e);
    folha.segmento(ultimo, { ...ultimo, x: ultimo.x + 0.1 }, traco());
  };
  const move = (e: PointerEvent) => {
    if (!ultimo) return;
    for (const parte of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const novo = ponto(parte);
      folha.segmento(ultimo, novo, traco());
      ultimo = novo;
    }
  };
  const solta = () => (ultimo = null);
  const eventos: [string, (e: PointerEvent) => void][] = [['pointerdown', desce], ['pointermove', move], ['pointerup', solta], ['pointercancel', solta]];
  for (const [nome, f] of eventos) area.addEventListener(nome, f as EventListener);
  return () => {
    for (const [nome, f] of eventos) area.removeEventListener(nome, f as EventListener);
  };
}
