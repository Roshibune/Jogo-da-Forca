const readline = require('readline');
const fs = require('fs');
const rl = readline.createInterface(
{
  input: process.stdin,
  output: process.stdout
});

const categorias = 
{
    Objeto: [
        "Computador",
        "Quadro",
        "Borracha",
        "Garfo",
        "Garrafinha",
        "Coleira",
        "Espelho",
        "Pulseira",
        "Broche",
        "Fones",
    ],

    Animal: [
        "Cachorro",
        "Gato",
        "Papagaio",
        "Elefante",
        "Lagosta",
        "Leopardo",
        "Calango",
        "Coala",
        "Baleia",
        "Girafa",
    ],

    Fruta: [
        "Uva",
        "Amora",
        "Banana",
        "Carambola",
        "Pitaya",
        "Tanjerina",
        "Acerola",
        "Mirtilo",
        "Cereja",
        "Jaca",
    ],
}

function iniciarJogo()
{
    rl.question("Informe seu nome: ", function(nome)
    {
        console.log("Olá " + nome + "!");
        console.log("\nCategorias:");
        console.log("1 - Objeto");
        console.log("2 - Animal");
        console.log("3 - Fruta");

        rl.question("\nEscolha uma categoria: ", (opcao) =>
        {
            console.log(`\nJogador: ${nome}`);
            console.log(`Categoria escolhida: ${opcao}`);

            let listaPalavras;

            if(opcao === "1")
            {
                listaPalavras = categorias.Objeto;
            }
            else if(opcao === "2")
            {
                listaPalavras = categorias.Animal;
            }
            else if(opcao === "3")
            {
                listaPalavras = categorias.Fruta;
            }
            else
            {
                console.log("Opção inválida. Escolha uma categoria válida.");
                return iniciarJogo();
            }

            const indice = Math.floor(Math.random() * listaPalavras.length);
            const palavra = listaPalavras[indice];

            let letrasTentadas = [];
            let erros = 0;
            const maxErros = 6;
            let pontuacao = 0;

            function mostrarPalavra()
            {
                let exibicao = "";

                for(let letraDaPalavra of palavra)
                {
                    if(letrasTentadas.includes(letraDaPalavra.toLowerCase()))
                    {
                        exibicao += letraDaPalavra + " ";
                    }
                    else
                    {
                        exibicao += "_ ";
                    }
                }

                return exibicao;
            }

            function mostrarEstado()
            {
                console.log("\n==================");
                console.log("Palavra:", mostrarPalavra());
                console.log("Letras tentadas:", letrasTentadas.join(", "));
                console.log("Tentativas restantes:", maxErros - erros);
                console.log("==================\n");
            }

            function venceu()
            {
                for(let letraDaPalavra of palavra)
                {
                    if(
                        !letrasTentadas.includes(
                            letraDaPalavra.toLowerCase()
                        )
                    )
                    {
                        return false;
                    }
                }

                return true;
            }

            function perdeu()
            {
                return erros >= maxErros;
            }

            function salvarRanking(nome, pontuacao)
            {
                let ranking = [];
                const dados = fs.readFileSync("ranking.json", "utf8");
                ranking = JSON.parse(dados);
                ranking.push(
                    {
                        nome: nome,
                        pontuacao: pontuacao
                    });
                    ranking.sort((a,b) => b.pontuacao - a.pontuacao);
                    fs.writeFileSync("ranking.json", JSON.stringify(ranking, null, 2));
            }

            function exibirRanking()
            {
                const dados = fs.readFileSync("ranking.json", "utf8");
                const ranking = JSON.parse(dados);
                console.log("\n===== RANKING =====");
                ranking.forEach((jogador, posicao) =>
                {
                    console.log(`${posicao +1}. ${jogador.nome} - ${jogador.pontuacao}`);
                });
            }

            function jogarNovamente()
            {
                rl.question("\nDeseja jogar novamente? (s/n): ", (resposta) =>
                {
                    resposta = resposta.toLowerCase();
                    if(resposta ==="s")
                    {
                        console.log("\nReiniciando o jogo...\n");
                        iniciarJogo();
                    }
                    else if(resposta ==="n")
                    {
                        console.log("\nObrigado por jogar!");
                        rl.close();
                    }
                    else
                    {
                        console.log("Resposta inválida. Digite 's' para sim ou 'n' para não.");
                        jogarNovamente();
                    }
                });
            }

            function rodada()
            {
                mostrarEstado();

                rl.question("Digite uma letra: ", (letra) =>
                {
                    letra = letra.toLowerCase();

                    if(!/^[a-z]$/i.test(letra))
                    {
                        console.log("Digite apenas uma letra.");
                        return rodada();
                    }

                    if(letrasTentadas.includes(letra))
                    {
                        console.log("Você já tentou essa letra.");
                        return rodada();
                    }

                    letrasTentadas.push(letra);

                    if(palavra.toLowerCase().includes(letra))
                    {
                        console.log("Acertou!");
                        pontuacao += 10;
                    }
                    else
                    {
                        console.log("Errou!");
                        erros++;
                        pontuacao -= 5;
                    }

                    if(venceu())
                    {
                        pontuacao += (maxErros - erros) * 5;
                        console.log("\n===== RESULTADO =====");
                        console.log("Jogador: " + nome + " Você venceu!");
                        console.log("A palavra era:", palavra);
                        console.log("Sua pontuação é:", pontuacao);
                        salvarRanking(nome, pontuacao);
                        exibirRanking();
                        jogarNovamente();
                        return;
                    }

                    if(perdeu())
                    {
                        pontuacao += (maxErros - erros) * 5;
                        console.log("\n===== RESULTADO =====");
                        console.log("Jogador: " + nome + " Você perdeu!");
                        console.log("A palavra era:", palavra);
                        console.log("Sua pontuação é:", pontuacao);
                        salvarRanking(nome, pontuacao);
                        exibirRanking();
                        jogarNovamente();
                        return;
                    }
                    rodada();
                });
            }

            rodada();
        });
    });
}
console.log("Bem-vindo ao Jogo da Forca!");
iniciarJogo();