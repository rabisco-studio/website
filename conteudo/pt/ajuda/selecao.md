# Seleção e filtros
Escolha uma parte do desenho para mover, apagar ou ajustar.

## Selecionar
| Ferramenta | Tecla | Como usar |
|---|---|---|
| Seleção retangular | [[M]] | Arraste |
| Seleção elíptica | [[O]] | Arraste |
| Laço | [[L]] | Contorne à mão livre |
| Seleção por cor | [[W]] | Clique numa cor e ajuste a tolerância |

Com [[Shift]], você soma à seleção; com [[Alt]], subtrai; com os dois, fica só o que é comum.

No menu **Seleção** estão expandir, contrair, suavizar a borda e inverter. [[Ctrl+A]] seleciona tudo e [[Ctrl+D]] limpa.

## Mover e transformar
[[Ctrl+T]] abre a transformação livre: mova, gire, incline ou mude o tamanho. [[Enter]] confirma e [[Esc]] cancela.

## Transformar seleção em máscara
**Seleção > Seleção para máscara** esconde tudo o que está fora da seleção, sem apagar nada.

## Filtros
Estão no menu **Filtro**, e a prévia aparece antes de aplicar:

- **Cor e luz**: brilho e contraste, matiz e saturação, níveis e curvas.
- **Desfoque**: gaussiano, de movimento, giratório e de zoom.
- **Detalhe**: nitidez, ruído e granulação.
- **Distorção**: ondulação, redemoinho e esfera.

Se houver uma seleção, o filtro que muda a camada age só dentro dela.

## Escolher como o filtro age
Na janela do filtro, **Como aplicar** tem três opções:

| Opção | O que acontece |
|---|---|
| **Mudar a camada** | Os pixels mudam. Para voltar atrás, use [[Ctrl+Z]] |
| **Filtro inteligente** | Vale só para aquela camada, e você muda os valores quando quiser |
| **Camada de ajuste** | Vale para tudo o que está abaixo dela no mesmo grupo, e você muda os valores quando quiser |

Os filtros inteligentes de uma camada ficam no painel **Camadas**: ali você edita, muda a ordem ou remove. Uma camada vetorial não tem filtro inteligente: agrupe-a, ou use uma camada de ajuste.
