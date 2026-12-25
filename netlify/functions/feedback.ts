// Entrega o feedback na caixa de e-mail. O endereço e a senha de app ficam no painel do Netlify, nunca aqui.
import { createTransport } from 'nodemailer';
import { receber } from '../feedback';

export default (pedido: Request) =>
  receber(pedido, async (c) => {
    const { FEEDBACK_EMAIL: caixa, FEEDBACK_SENHA: senha } = process.env;
    if (!caixa || !senha) throw Object.assign(new Error('sem configuração'), { code: 'sem_configuracao' });
    await createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: caixa, pass: senha.replace(/\s/g, '') },
      connectionTimeout: 7000,
      greetingTimeout: 7000,
      socketTimeout: 7000,
    }).sendMail({ from: caixa, to: caixa, subject: c.assunto, text: c.texto, replyTo: c.responder });
  });

export const config = {
  path: '/api/feedback',
  rateLimit: { windowSize: 60, windowLimit: 5, aggregateBy: ['ip', 'domain'] },
};
