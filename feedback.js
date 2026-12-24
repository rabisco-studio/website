// Formulário de feedback (SPEC-041). Versão e sistema chegam no fragmento do endereço, que o navegador não manda ao
// site: só saem daqui quando a pessoa envia, e do jeito que estão na tela.
const MAX = 80;
const form = document.querySelector('form.feedback');
const $ = (id) => document.getElementById(id);

const veio = new URLSearchParams(location.hash.slice(1));
$('fb-ver').value = (veio.get('v') ?? '').slice(0, MAX);
$('fb-os').value = (veio.get('os') ?? '').slice(0, MAX);

/** Mostra ou tira o erro de um campo; o texto de ajuda volta quando o erro some. */
function marcar(campo, errado) {
  const ajuda = $(`${campo.id}-h`);
  ajuda.dataset.ajuda ??= ajuda.textContent;
  campo.setAttribute('aria-invalid', String(errado));
  ajuda.textContent = errado ? campo.dataset.erro : ajuda.dataset.ajuda;
  ajuda.classList.toggle('erro', errado);
}

const mensagem = $('fb-msg');
const email = $('fb-mail');
for (const campo of [mensagem, email]) campo.addEventListener('input', () => marcar(campo, false));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const destino = form.dataset.envio;
  if (!destino) return;
  const m = mensagem.value.trim();
  const r = email.value.trim();
  marcar(mensagem, !m);
  marcar(email, r !== '' && !/^\S+@\S+\.\S+$/.test(r));
  const errado = form.querySelector('[aria-invalid="true"]');
  if (errado) return errado.focus();
  const botao = form.querySelector('button');
  const texto = botao.textContent;
  botao.disabled = true;
  botao.textContent = form.dataset.enviando;
  $('fb-falha').hidden = true;
  try {
    const resposta = await fetch(destino, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        kind: form.elements.kind.value, message: m, version: $('fb-ver').value.trim(), system: $('fb-os').value.trim(),
        email: r, lang: document.documentElement.lang, website: form.elements.website.value,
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
