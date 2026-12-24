# O que é o Rabisco
Um editor gráfico para computador que junta duas coisas que costumam viver em programas separados: pintura digital e desenho vetorial.

## Pintura e vetor, em poucas palavras
**Pintura** trabalha com pixels. É o traço do lápis, a textura, a mancha de cor: bonita de perto, mas presa ao tamanho em que foi feita.

**Vetor** trabalha com formas. Um círculo é guardado como círculo, com centro, tamanho e cor. Você muda o que quiser depois, e ele fica nítido num cartão de visita ou num outdoor.

Muita ilustração precisa das duas. O contorno de um personagem pede curvas limpas; a pele, o cabelo e o céu pedem pincel.

## O problema que ele resolve
Quem mistura as duas técnicas costuma começar num programa e terminar em outro. A cada troca, alguma coisa se perde: a forma vira pixel, a camada some, a cor muda, e voltar atrás significa refazer.

No Rabisco, uma camada de pintura e uma camada vetorial ficam uma sobre a outra, no mesmo arquivo. Máscaras, grupos e modos de mesclagem valem para as duas.

## Para quem é
- **Quem ilustra** e quer pincéis que respondem à pressão, camadas e controle fino.
- **Quem faz design** e precisa de curvas, formas, texto e cor exata, mas também de textura.
- **Quem está aprendendo** e precisa de um programa que funcione sem internet e explique o que faz.

## A história até aqui
"Rabisco" é o desenho rápido, feito sem compromisso, no canto do caderno. O nome lembra por onde quase todo desenho começa.

| Quando | O que aconteceu |
|---|---|
| Novembro de 2026 | O projeto começa no Brasil. Antes da primeira linha do editor, ficam escritos os princípios dele. O nome Rabisco e o formato de arquivo `.rbsc` são escolhidos no primeiro dia. |
| Início de dezembro de 2026 | Protótipos testam se um único motor consegue compor pintura e vetor com rapidez. Conseguem, e viram a base do editor. Linux passa a ter o mesmo peso de Windows e macOS. |
| Fim de dezembro de 2026 | O editor da primeira versão funciona de ponta a ponta: criar, pintar, desenhar, salvar e exportar. Começa a fase de testes. |

O que vem depois está na [situação do projeto](/#situacao).

## O que não muda
Estes princípios foram escritos antes do código e valem para tudo o que entra no Rabisco:

- **Primeiro grava, depois confirma.** O programa só diz que salvou quando a alteração já está no disco.
- **Funciona sem internet.** O editor local não depende de servidor nenhum.
- **O arquivo continua abrindo.** Uma versão nova precisa abrir os documentos das anteriores.
- **O que você não pediu não acontece.** Se uma ação perde alguma coisa, como transformar vetor em pixel, o programa avisa antes.

## O que ele não é
O Rabisco não tenta ser uma cópia do Photoshop, do Illustrator ou do Procreate. A primeira versão não trabalha com CMYK, não salva em PSD e não roda em tablet, celular ou navegador.
