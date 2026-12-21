// Dados do perfil
const buscar = seletor => document.querySelector(seletor);
const movimento = matchMedia('(prefers-reduced-motion: reduce)');
const hero = buscar('.hero');
const janela = buscar('dialog');
const numero = n => String(n).padStart(2, '0');
const ficha = p => p.tipo + ' / ' + p.ano;
document.title = perfil.nome + ' — Arquitetura e Urbanismo';
buscar('h1').textContent = perfil.nome;
for (const campo of ['bio','ferramentas','aviso','email']) {
  buscar('#' + campo).textContent = perfil[campo];
}
const email = buscar('#email');
let temporizador;

email.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(perfil.email);

        email.textContent = 'Copiado! ✓';
        email.classList.add('copiado');

        clearTimeout(temporizador);

        temporizador = setTimeout(() => {
            email.textContent = perfil.email;
            email.classList.remove('copiado');
        }, 2000);

    } catch (erro) {
        alert('Não foi possível copiar. E-mail: ' + perfil.email);
    }
});

let atual = 0;
let aberto = 0;
const fotos = buscar('#fotos');
const tracos = buscar('#tracos');

// Cada projeto gera uma foto de capa, um indicador e uma miniatura.
projetos.forEach((p, i) => {
  const foto = new Image();
  foto.src = p.imagem;
  foto.alt = p.alt;
  fotos.append(foto);

  const indicador = document.createElement('button');
  indicador.ariaLabel = 'Destacar ' + p.nome;
  indicador.onclick = () => destacar(i);
  tracos.append(indicador);

  const card = document.createElement('button');
  card.className = 'card';
  const moldura = document.createElement('span');
  const titulo = document.createElement('strong');
  const dados = document.createElement('small');
  titulo.textContent = p.nome + ' ↗';
  dados.textContent = ficha(p);
  moldura.append(foto.cloneNode());
  card.append(moldura, titulo, dados);
  card.onclick = () => mostrar(i);
  buscar('#galeria').append(card);
});

function destacar(i) {
  atual = (i + projetos.length) % projetos.length;
  projetos.forEach((p, j) => {
    fotos.children[j].classList.toggle('ativa', j === atual);
    fotos.children[j].setAttribute('aria-hidden', j !== atual);
    tracos.children[j].setAttribute('aria-current', j === atual);
  });
  const p = projetos[atual];
  buscar('#tipo').textContent = ficha(p);
  buscar('#nome').textContent = p.nome;
  buscar('.abrir').ariaLabel = 'Abrir ' + p.nome;
  buscar('#contador').textContent = numero(atual + 1) + ' / ' + numero(projetos.length);
  if (!movimento.matches) {
    buscar('.legenda').animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],550);
  }
}
destacar(0);
buscar('#voltar').onclick = () => destacar(atual - 1);
buscar('#avancar').onclick = () => destacar(atual + 1);
buscar('.abrir').onclick = () => mostrar(atual);

// Ficha ampliada
function mostrar(i) {
  aberto = (i + projetos.length) % projetos.length;
  const p = projetos[aberto];
  buscar('#ampliada').src = p.imagem;
  buscar('#ampliada').alt = p.alt;
  buscar('#detalhe').textContent = p.nome;
  buscar('#dados').textContent = ficha(p);
  buscar('#conceito').textContent = p.conceito;
  if (!janela.open) janela.showModal();
  janela.scrollTop = 0;
  if (!movimento.matches) buscar('article').animate([{opacity:0},{opacity:1}],450);
}
buscar('#fechar').onclick = () => janela.close();
buscar('#seguinte').onclick = () => mostrar(aberto + 1);
janela.onclick = e => { if (e.target === janela) janela.close(); };
document.addEventListener('keydown', e => {
  const passo = {ArrowRight:1, ArrowLeft:-1}[e.key];
  if (!passo) return;
  if (janela.open) mostrar(aberto + passo);
  else if (hero.getBoundingClientRect().bottom > 0) destacar(atual + passo);
});

let inicio;
hero.addEventListener('touchstart', e => { inicio = e.touches[0]; }, {passive:true});
hero.addEventListener('touchend', e => {
  if (!inicio || e.touches.length) return;
  const fim = e.changedTouches[0];
  const dx = fim.clientX - inicio.clientX;
  if (Math.abs(dx) > Math.max(48, Math.abs(fim.clientY - inicio.clientY))) {
    destacar(atual + (dx < 0 ? 1 : -1));
  }
  inicio = null;
});

// Revelação das imagens e movimento da capa ao rolar
const observador = new IntersectionObserver(entradas => {
  for (const item of entradas) {
    if (item.isIntersecting) {
      item.target.classList.add('revela');
      observador.unobserve(item.target);
    }
  }
}, {threshold:0.08});
document.querySelectorAll('.card,.texto,#projetos h2').forEach(el => observador.observe(el));
function paralaxe() {
  const y = Math.max(0, -hero.getBoundingClientRect().top);
  fotos.style.transform = movimento.matches ? 'none' : 'translateY(' + y * .22 + 'px)';
}
window.addEventListener('scroll', paralaxe, {passive:true});
movimento.addEventListener('change', paralaxe);
// CURSOR PERSONALIZADO

const dot = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');
const cursorText = document.querySelector('#cursor-text');

const podeUsarCursor = window.matchMedia(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
);

if (dot && ring && cursorText) {

    let mouseX = 0;
    let mouseY = 0;

    let ringX = 0;
    let ringY = 0;

    let frame = null;

    // Captura a posição do mouse
    document.addEventListener('mousemove', (e) => {

        if (!podeUsarCursor.matches) return;

        mouseX = e.clientX;
        mouseY = e.clientY;

        if (!document.body.classList.contains('cursor-ativo')) {
            ringX = mouseX;
            ringY = mouseY;
        }

        document.body.classList.add('cursor-ativo');

        dot.style.left = mouseX + 'px';
        dot.style.top = mouseY + 'px';

        if (frame === null) {
            animarCursor();
        }

        // Identifica o elemento abaixo do mouse
        const projeto = e.target.closest('.card, .abrir');
        const link = e.target.closest('a, button');

        ring.classList.toggle('projeto', !!projeto);
        ring.classList.toggle('hover', !!link && !projeto);

        cursorText.textContent = projeto ? 'VER' : '';
    });

    // Movimento suave do círculo
    function animarCursor() {

        ringX += (mouseX - ringX) * 0.15;
        ringY += (mouseY - ringY) * 0.15;

        ring.style.left = ringX + 'px';
        ring.style.top = ringY + 'px';

        frame = requestAnimationFrame(animarCursor);
    }

    // Esconde o cursor quando sair da página
    function esconderCursor() {
        document.body.classList.remove('cursor-ativo');

        cancelAnimationFrame(frame);
        frame = null;
    }

    document.documentElement.addEventListener(
        'mouseleave', esconderCursor
    );

    window.addEventListener('blur', esconderCursor);

    podeUsarCursor.addEventListener('change', esconderCursor);
}