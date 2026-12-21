// Abertura do portfólio. Carregue com defer, depois de conteudo.js e script.js.
(() => {
  const repetir = false; // Troque para true enquanto estiver testando.
  const duracao = 2150; // milissegundos
  const chave = 'portfolio.abertura.v1';
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  const alvo = document.querySelector('.marca svg, .marca img, .marca strong') ||
               document.querySelector('.marca');
  if (!alvo || reduzir.matches || location.hash || scrollY > 5) return;
  try { if (!repetir && sessionStorage.getItem(chave)) return; } catch {}

  const nome = (typeof perfil !== 'undefined' && perfil.nome) ||
               document.querySelector('h1')?.textContent || '';
  const palavras = nome.trim().split(/\s+/);
  const iniciais = (palavras[0].slice(0,1) +
    (palavras.length > 1 ? palavras.at(-1).slice(0,1) : '')).toUpperCase();
  if (!iniciais) return;

  const tela = document.createElement('div');
  const desenho = document.createElement('canvas');
  const ctx = desenho.getContext('2d');
  if (!ctx) return;
  const estilo = getComputedStyle(document.documentElement);
  const tinta = estilo.getPropertyValue('--tinta').trim() || '#191915';
  const cor = estilo.getPropertyValue('--cor').trim() || '#bc492e';
  const papel = estilo.getPropertyValue('--papel').trim() || '#f7f6f1';
  Object.assign(tela.style, {
    position:'fixed', inset:'0', background:papel, zIndex:'99990',
    pointerEvents:'auto', overflow:'hidden'
  });
  tela.setAttribute('aria-hidden','true');
  tela.append(desenho);
  document.body.append(tela);
  const largura = tela.clientWidth, altura = tela.clientHeight;
  const escala = Math.min(largura / 435, altura / 335, 1.48);
  const dpi = Math.min(devicePixelRatio || 1, 2);
  desenho.width = largura * dpi;
  desenho.height = altura * dpi;
  desenho.style.width = '100%';
  desenho.style.height = '100%';
  ctx.scale(dpi,dpi);
  ctx.translate(largura/2, altura/2);
  ctx.scale(escala, escala);

  // Planta esquemática com paredes, esquadrias e arcos de abertura.
  const linhas = [
    'M-142 -92H142V92H-142Z','M-136 -86H136V86H-136Z',
    'M-25 -86V-20H-136 M-25 -20V8 M-25 38V86',
    'M50 -86V-16 M50 14V86 M50 30H104 M128 30H136',
    'M-136 40H-90 M-60 40H-25 M-25 -20H50',
    'M-25 38H-55 A30 30 0 0 1 -25 8 M50 14H80 A30 30 0 0 0 50 -16',
    'M104 30V54 A24 24 0 0 0 128 30 M-90 40V10 A30 30 0 0 1 -60 40',
    'M-114 -92H-52 M-114 -89H-52 M-114 -86H-52 M80 86H120 M80 89H120 M80 92H120',
    'M-142 -100V-124 M142 -100V-124 M-150 -114H150 M-147 -109L-137 -119 M137 -109L147 -119',
    'M150 -92H174 M150 92H174 M164 -100V100 M159 -87L169 -97 M159 97L169 87'
  ].map(d => new Path2D(d));
  let frame, terminou = false;
  const eventos = ['pointerdown','keydown','wheel','resize','scroll','pagehide'];
  function encerrar() {
    terminou = true;
    cancelAnimationFrame(frame);
    tela.remove();
    eventos.forEach(e => window.removeEventListener(e, encerrar));
    reduzir.removeEventListener('change',encerrar);
  }
  eventos.forEach(e => window.addEventListener(e, encerrar, {passive:true}));
  reduzir.addEventListener('change',encerrar);
  setTimeout(encerrar, duracao + 450);
  try { sessionStorage.setItem(chave, '1'); } catch {}

  const logo = alvo.cloneNode(true);
  logo.removeAttribute('id');
  const caixa = alvo.getBoundingClientRect();
  Object.assign(logo.style, {
    position:'absolute', left:caixa.left+'px', top:caixa.top+'px',
    width:caixa.width+'px', height:caixa.height+'px', margin:'0',
    opacity:'0', color:getComputedStyle(alvo).color,
    font:getComputedStyle(alvo).font, animation:'none', transition:'none'
  });
  tela.append(logo);
  const inicio = performance.now();
  function animar(agora) {
    const t = (agora-inicio)/duracao;
    if (terminou || t>=1) return encerrar();
    const fase = (a,b) => {
      const v = Math.max(0, Math.min(1,(t-a)/(b-a)));
      return v*v*(3-2*v);
    };
    const juntar = fase(.32,.55);
    const voar = fase(.62,.92);
    const troca = fase(.59,.71);
    ctx.clearRect(-250,-170,500,340);
    ctx.save();
    ctx.globalAlpha = 1-juntar;
    ctx.strokeStyle = tinta;
    linhas.forEach((linha,i) => {
      ctx.save();
      const progresso = fase(i*.012,.29+i*.012);
      ctx.lineWidth = i<5 ? 1.8 : .85;
      ctx.translate(0,(i%2 ? -1 : 1)*juntar*14);
      ctx.scale(1-.39*juntar,1-.54*juntar);
      ctx.setLineDash([980*progresso, 1200]);
      ctx.stroke(linha);
      ctx.restore();
    });
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 1-troca;
    ctx.font = 'bold 112px Arial, sans-serif';
    ctx.textAlign = 'center';
    const x = 130 * fase(.33,.55);
    ctx.beginPath();
    ctx.rect(-x,-65,2*x,130);
    ctx.clip();
    ctx.fillStyle = tinta;
    ctx.fillText(iniciais, -6, 39, 200);
    ctx.fillStyle = cor;
    ctx.fillRect(ctx.measureText(iniciais).width/2, 27, 12, 12);
    ctx.restore();
    const dx = (largura/2-caixa.left-caixa.width/2)*(1-voar);
    const dy = (altura/2-caixa.top-caixa.height/2)*(1-voar);
    const zoom = 1 + (155*escala/Math.max(caixa.width,1)-1)*(1-voar);
    logo.style.opacity = troca;
    logo.style.transform = 'translate('+dx+'px,'+dy+'px) scale('+zoom+')';
    tela.style.opacity = 1-fase(.85,1);
    frame = requestAnimationFrame(animar);
  }
  frame = requestAnimationFrame(animar);
})();
