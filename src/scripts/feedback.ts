// Formulário de feedback (SPEC-041). Versão e sistema chegam no fragmento do endereço, que o navegador não manda ao
// site: só saem daqui quando a pessoa envia, e do jeito que estão na tela.
const MAX = 80;
type Campo = HTMLInputElement | HTMLTextAreaElement;
const form = document.querySelector<HTMLFormElement>('form.feedback')!;
const $ = <T extends HTMLElement = HTMLInputElement>(id: string) => document.getElementById(id) as T;

const veio = new URLSearchParams(location.hash.slice(1));
$('fb-ver').value = (veio.get('v') ?? '').slice(0, MAX);
$('fb-os').value = (veio.get('os') ?? '').slice(0, MAX);

/** Mostra ou tira o erro de um campo; o texto de ajuda volta quando o erro some. */
function marcar(campo: Campo, errado: boolean) {
  const ajuda = $(`${campo.id}-h`);
  ajuda.dataset.ajuda ??= ajuda.textContent ?? '';
  campo.setAttribute('aria-invalid', String(errado));
  ajuda.textContent = (errado ? campo.dataset.erro : ajuda.dataset.ajuda) ?? '';
  ajuda.classList.toggle('erro', errado);
}

const mensagem = $<HTMLTextAreaElement>('fb-msg');
const email = $('fb-mail');
for (const campo of [mensagem, email]) campo.addEventListener('input', () => marcar(campo, false));

const escolha = (nome: string) => String(new FormData(form).get(nome) ?? '');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const destino = form.dataset.envio;
  if (!destino) return;
  const m = mensagem.value.trim();
  const r = email.value.trim();
  marcar(mensagem, !m);
  marcar(email, r !== '' && !/^\S+@\S+\.\S+$/.test(r));
  const errado = form.querySelector<HTMLElement>('[aria-invalid="true"]');
  if (errado) return errado.focus();
  const botao = form.querySelector('button')!;
  const texto = botao.textContent;
  botao.disabled = true;
  botao.textContent = form.dataset.enviando ?? '';
  $('fb-falha').hidden = true;
  try {
    const resposta = await fetch(destino, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        kind: escolha('kind'), message: m, version: $('fb-ver').value.trim(), system: $('fb-os').value.trim(),
        email: r, lang: document.documentElement.lang, website: escolha('website'),
      }),
    });
    if (!resposta.ok) throw new Error(String(resposta.status));
    mensagem.value = '';
    form.hidden = true;
    $('fb-feito').hidden = false;
    $('fb-feito').focus();
  } catch {
    $('fb-falha').hidden = false;
  }
  botao.disabled = false;
  botao.textContent = texto;
});

$('fb-outra').addEventListener('click', () => {
  $('fb-feito').hidden = true;
  form.hidden = false;
  mensagem.focus();
});
