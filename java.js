// ==============================
// CANVAS
// ==============================

const canvas = document.getElementById("jogo");
const ctx = canvas.getContext("2d");

function redimensionar() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener("resize", redimensionar);
redimensionar();


// ==============================
// CONFIGURAÇÕES
// ==============================

const TILE = 32;
const GRAVIDADE = 0.6;
const VELOCIDADE = 4;
const PULO = -12;


// ==============================
// MUNDO
// ==============================

const LARGURA_MUNDO = 500;
const ALTURA_MUNDO = 200;

const mundo = [];


// ==============================
// CÂMERA
// ==============================

const camera = {
    x: 0,
    y: 0
};


// ==============================
// JOGADOR
// ==============================

const jogador = {

    x: 300,

    y: 0,

    largura: 28,

    altura: 48,

    vx: 0,

    vy: 0,

    vida: 100,

    mana: 100,

    noChao: false

};


// ==============================
// TECLAS
// ==============================

const teclas = {};

window.addEventListener("keydown", e => {

    teclas[e.key.toLowerCase()] = true;

});

window.addEventListener("keyup", e => {

    teclas[e.key.toLowerCase()] = false;

});


// ==============================
// CONTROLES
// ==============================

function atualizarJogador(){

    jogador.vx = 0;

    if(teclas["a"])
        jogador.vx = -VELOCIDADE;

    if(teclas["d"])
        jogador.vx = VELOCIDADE;

    if((teclas[" "] || teclas["w"]) && jogador.noChao){

        jogador.vy = PULO;
        jogador.noChao = false;

    }

    jogador.vy += GRAVIDADE;

    // Movimento horizontal
    jogador.x += jogador.vx;

    if(colideBlocos()){

        jogador.x -= jogador.vx;

    }

    // Movimento vertical
    jogador.y += jogador.vy;

    if(colideBlocos()){

        jogador.y -= jogador.vy;

        if(jogador.vy > 0)
            jogador.noChao = true;

        jogador.vy = 0;

    }else{

        jogador.noChao = false;

    }

}
function colideBlocos(){

    const esquerda = Math.floor(jogador.x / TILE);

    const direita = Math.floor((jogador.x + jogador.largura - 1) / TILE);

    const topo = Math.floor(jogador.y / TILE);

    const baixo = Math.floor((jogador.y + jogador.altura - 1) / TILE);

    for(let y = topo; y <= baixo; y++){

        for(let x = esquerda; x <= direita; x++){

            if(blocoSolido(x, y))
                return true;

        }

    }

    return false;

}


// ==============================
// CÂMERA
// ==============================

function atualizarCamera() {

    camera.x = jogador.x - canvas.width / 2;

    camera.y = jogador.y - canvas.height / 2;

}


// ==============================
// HUD
// ==============================

function atualizarHUD() {

    document.getElementById("vidaValor").textContent = jogador.vida;

    document.getElementById("manaValor").textContent = jogador.mana;

    document.getElementById("coordenadas").textContent =
        `X: ${Math.floor(jogador.x)} | Y: ${Math.floor(jogador.y)}`;

}


// ==============================
// DESENHO
// ==============================

function desenharFundo() {

    ctx.fillStyle = "#75C8FF";

    ctx.fillRect(0,0,canvas.width,canvas.height);

}

function desenharJogador() {

    ctx.fillStyle = "#ff4444";

    ctx.fillRect(

        jogador.x - camera.x,

        jogador.y - camera.y,

        jogador.largura,

        jogador.altura

    );

}



// ==============================
// LOOP
// ==============================

function atualizar(){

    atualizarJogador();

    atualizarCamera();

    atualizarHUD();

}

function desenhar(){

    desenharFundo();

    desenharMundo();

    desenharJogador();

}

function loop(){

    atualizar();

    desenhar();

    requestAnimationFrame(loop);

}

gerarMundo();

loop();
function gerarMundo(){

    let superficie = 60;

    for(let x = 0; x < LARGURA_MUNDO; x++){

        // Faz a superfície subir ou descer aleatoriamente
        superficie += Math.floor(Math.random() * 3) - 1;

        // Limites de altura
        if(superficie < 45) superficie = 45;
        if(superficie > 75) superficie = 75;

        for(let y = 0; y < ALTURA_MUNDO; y++){

            if(!mundo[y]){
                mundo[y] = [];
            }

            let bloco = 0;

            if(y == superficie){

                bloco = 1; // Grama

            }else if(y > superficie && y <= superficie + 5){

                bloco = 2; // Terra

            }else if(y > superficie + 5){

                bloco = 3; // Pedra

            }

            mundo[y][x] = bloco;

        }

    }

}
function gerarArvores(){

    for(let x = 8; x < LARGURA_MUNDO - 8; x++){

        // chance de nascer uma árvore
        if(Math.random() > 0.08)
            continue;

        // encontra a superfície
        let yGrama = -1;

        for(let y = 0; y < ALTURA_MUNDO; y++){

            if(mundo[y][x] == 1){

                yGrama = y;
                break;

            }

        }

        if(yGrama == -1)
            continue;

        // evita árvores muito próximas
        let perto = false;

        for(let i = -4; i <= 4; i++){

            if(mundo[yGrama-1]?.[x+i] == 4){

                perto = true;
                break;

            }

        }

        if(perto)
            continue;

        const altura = 4 + Math.floor(Math.random()*4);

        // tronco
        for(let i = 1; i <= altura; i++){

            mundo[yGrama-i][x] = 4;

        }

        const topo = yGrama-altura;

        // copa
        for(let yy=-2; yy<=2; yy++){

            for(let xx=-2; xx<=2; xx++){

                if(Math.abs(xx)+Math.abs(yy) <=3){

                    if(mundo[topo+yy][x+xx]==0){

                        mundo[topo+yy][x+xx]=5;

                    }

                }

            }

        }

    }

}
function blocoSolido(x, y){

    if(x < 0 || y < 0)
        return false;

    if(x >= LARGURA_MUNDO || y >= ALTURA_MUNDO)
        return false;

    const bloco = mundo[y][x];

    return bloco != 0;

}