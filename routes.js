import fs from "fs";

const rotas = (req, res, {mensagem}) => {
    res.setHeader('Content-Type', 'application/json', 'utf-8');

    if (req.method == 'GET' && req.url == "/") {
        res.statusCode = 200;

        const resposta =  {
            statuscode: 200,
            mensagem: mensagem
        }
        res.end(JSON.stringify(resposta));
        return;
    }

    else if (req.method == 'PUT' && req.url == '/arquivos') {

        // Variável que receberá todos os pedaços de bytes da requisição, unindo eles
        const corpoCompleto = [];

        // Evento: escuta os dados que estão sendo recebidos, como um forEach
        req.on('data', (parte)=>{
            // Guarda cada pedaço no corpo completo
            corpoCompleto.push(parte);
        });

        // Evento: executado quando todos os pedaços já foram recebidos
        req.on('end', ()=>{
            const arquivo = JSON.parse(corpoCompleto);
            res.statusCode = 400;

            // verifica se há o caminho 'nome', se houver, verifica se está preenchido,
            // se usasse sem a interrogação, ele assumiria que o caminho nome necessariamente existe,
            // causando travamento no servidor caso não encontre
            if (!arquivo?.nome) {
                const resposta = {
                    erro: {
                        mensagem: 'o atributo nome não foi encontrado'
                    }
                }
                res.end(JSON.stringify(resposta));
                return;
            }

            fs.writeFile(`${arquivo.nome}.txt`, arquivo?.conteudo ?? '', 'utf-8', (erro)=>{
                if (erro) {
                    console.log(`não foi possível criar o arquivo, ${erro}`)
                    res.statusCode = 500;
                    const resposta = {
                        erro: "não foi possível criar o arquivo "+arquivo.nome
                    }
                    res.end(JSON.stringify(resposta))
                    return;
                }

                res.statusCode = 201;

                const resposta = {
                    mensagem: 'arquivo '+arquivo.nome+".txt criado com sucesso"
                }

                res.end(JSON.stringify(resposta));

                return;
            });

        });

        req.on('error', (erro)=> {
            console.log('erro ao processar a requisição ',erro);
            res.statusCode = 400;

            const resposta = {
                erro: {
                    mensagem: 'erro ao processar a requisição'
                }
            }
            res.end(JSON.stringify(resposta))
            return;
        });

        return;
    }

    // Mesma rota, porém com o método PATCH, para simplesmente alterar o conteúdo de um txt já existente
    else if (req.method == 'PATCH' && req.url == '/arquivos') {

        const corpoCompleto = [];

        req.on('data', (parte)=>{
            corpoCompleto.push(parte);
        });

        req.on('end', ()=>{
            const arquivo = JSON.parse(corpoCompleto);

            if (!arquivo?.conteudo) {
                res.statusCode = 400;
                const resposta = {
                    erro: 'a propriedade "conteúdo" não existe'
                }

                res.end(JSON.stringify(resposta))
                return;
            }
            
            // Verifica se há permissão para acessar esse arquivo e, por tabela, se ele existe
            fs.access(`${arquivo?.nome}.txt`, fs.constants.W_OK, (error)=>{

                if (error) {
                    console.log('não foi possível achar o arquivo, ', error)

                    // Se o erro for de "arquivo nn econtrado", indique 404, senão 403 (falta de permissão)
                    res.statusCode = error === "ENOENT"? 404 : 403;

                    const resposta = {
                        erro: 'não foi possível achar o arquivo '+arquivo.nome
                    }

                    res.end(JSON.stringify(resposta))

                    return;
                }

                fs.appendFile(`${arquivo.nome}.txt`, `\n${arquivo.conteudo}`, (error)=>{

                    if (error) {
                        res.statusCode = 500;

                        const resposta = {
                            erro: {
                                mensagem: `Erro ao criar o arquivo ${arquivo.nome}.txt`
                            }
                        }

                        res.end(JSON.stringify(resposta))

                        return;
                    }

                    res.statusCode = 200;

                    const resposta = {
                        mensagem: `Arquivo ${arquivo.nome}.txt atualizado com sucesso`
                    }

                    res.end(JSON.stringify(resposta))

                    return;
                });
            });
        });

        req.on('error', (erro)=> {
            console.log('erro ao processar a requisição ',erro);
            res.statusCode = 400;

            const resposta = {
                erro: {
                    mensagem: 'erro ao processar a requisição'
                }
            }
            res.end(JSON.stringify(resposta))
            return;
        });
        return;
    }
    /*

    O ideal é não utilizar body para o método DELETE, mas nesse caso usaremos com o nome do arquivo,
    que será nosso atributo identificador.

    Em um cenário ideal, usaríamos um id na própria URL

    */
    else if (req.method == 'DELETE' && req.url == '/arquivos') {

        const corpoCompleto = [];

        req.on('data', (parte)=>{
            corpoCompleto.push(parte);
        });

        req.on('end', ()=>{
            const arquivo = JSON.parse(corpoCompleto);

            if (!arquivo?.nome) {
                res.statusCode = 400;
                const resposta = {
                    erro: "a propriedade 'nome' não existe"
                }

                res.end(JSON.stringify(resposta))
                return;
            }
            
            fs.rm(`${arquivo?.nome}.txt`, (error)=>{
                if (error) {
                    console.log('não foi possível deletar o arquivo, ', error)

                    res.statusCode = 500;

                    const resposta = {
                        erro: 'não foi possível deletar o arquivo '+arquivo.nome
                    }

                    res.end(JSON.stringify(resposta))

                    return;
                }
                res.statusCode = 200;

                const resposta = {
                    mensagem: `o arquivo ${arquivo.nome}.txt foi deletado com sucesso`
                }

                res.end(JSON.stringify(resposta));
            });
        });

        req.on('error', (erro)=> {
            console.log('erro ao processar a requisição ',erro);
            res.statusCode = 400;

            const resposta = {
                erro: {
                    mensagem: 'erro ao processar a requisição'
                }
            }
            res.end(JSON.stringify(resposta))
            return;
        });
        return;
    }

    else {
        res.statusCode = 404;

        const resposta = {
            statuscode: 404,
            mensagem: 'Rota não encontrada',
            url: req.url
        }

        res.end(JSON.stringify(resposta))
    }
    
    res.statusCode = 200;
    
    // Mensagem exibida assim que foi retornado
    res.end(`olá mundo\n${mensagem}`)
}

export default rotas;