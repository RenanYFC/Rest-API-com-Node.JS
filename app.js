import http from 'http';
import rotas from './routes.js';

// A função de dentro será chamada sempre que houver uma requisição http no servidor
const servidor = http.createServer((req, res)=>{
    rotas(req, res, { mensagem:"API chamada com sucesso" })
});

const porta = 3500;
const host = 'localhost';

servidor.listen(porta,host,()=>{
    console.log(`servidor executando em http://${host}:${porta}/`)
})