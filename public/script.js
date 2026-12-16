/* Orddum — o pouco de JavaScript que a página precisa.
 *
 * O que saiu daqui, e por quê:
 *
 *  - O FORMULÁRIO DE CONTATO. Ele dizia "Mensagem enviada com sucesso!" e não
 *    enviava nada: não havia backend. Depois abria o WhatsApp. Uma confirmação
 *    de envio que não corresponde a envio nenhum é a pior coisa que uma página
 *    de contato pode fazer, porque quem acredita nela não tenta de novo. No
 *    lugar dele ficaram os canais diretos, que abrem o app certo.
 *  - A ROLAGEM SUAVE em JavaScript, que `scroll-behavior: smooth` no CSS faz
 *    melhor — e com `scroll-padding-top`, que a versão em JS não tinha, então a
 *    âncora parava embaixo do cabeçalho fixo.
 *  - O CABEÇALHO QUE SUMIA ao rolar para baixo: numa página curta ele piscava.
 *  - O CSS injetado por JS, que agora mora no `styles.css`.
 *
 * O que entrou: a GRADE DE APPS. Cada cartão abre o painel do app num
 * <dialog> nativo (o trilho de painéis vai para dentro dele); sem JS os
 * cartões são âncoras para os painéis empilhados. E a entrada suave dos
 * blocos ao rolar, que respeita "reduzir movimento".
 */

// A classe `js` também é posta no <head> (antes da primeira pintura, para a
// página não piscar empilhada); aqui só garante o caso de ela ter sido tirada.
document.documentElement.classList.add('js');

// Rolagem suave só depois do load: link de fora chega direto no alvo.
var ready = function () {
   window.requestAnimationFrame(function () { document.documentElement.classList.add('is-ready'); });
};
if (document.readyState === 'complete') ready();
else window.addEventListener('load', ready);

document.addEventListener('DOMContentLoaded', function () {
   var toggle = document.getElementById('navToggle');
   var menu = document.getElementById('navMenu');

   if (toggle && menu) {
      toggle.addEventListener('click', function () {
         var open = menu.classList.toggle('open');
         toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
         toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      });

      var close = function () {
         if (!menu.classList.contains('open')) return;
         menu.classList.remove('open');
         toggle.setAttribute('aria-expanded', 'false');
         toggle.setAttribute('aria-label', 'Abrir menu');
      };

      // Tocar num item fecha o menu — senão ele cobre a seção recém-aberta.
      menu.addEventListener('click', function (event) {
         if (event.target.closest('a')) close();
      });

      // Esc fecha, e devolve o foco ao botão: quem abriu pelo teclado precisa
      // de um jeito de sair sem percorrer o menu inteiro.
      document.addEventListener('keydown', function (event) {
         if (event.key === 'Escape' && menu.classList.contains('open')) {
            close();
            toggle.focus();
         }
      });
   }

   // Marcar no menu a seção que está na tela. IntersectionObserver em vez de
   // listener de scroll: o listener roda a cada quadro e recalcula offsets.
   // Os links do menu são absolutos (`/#apps`), iguais em todas as páginas: só
   // os que apontam para a página atual (`link.pathname`) viram seção na tela.
   var links = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
   var byId = {};
   links.forEach(function (link) {
      if (link.pathname === location.pathname && link.hash) byId[link.hash.slice(1)] = link;
   });

   // Nas páginas filhas não há seção para observar: o menu marca o grupo a que
   // a página pertence, "Privacidade" para política e termos, "Apps" para o guia
   // de importação do Lastro e a página do Sinete e "Software" para a página do Kerux.
   if (!Object.keys(byId).length) {
      var group = /\/(importar|lastro|ararinha|ipi|sponsor|faco-agora|kerux-app|sinete|midbar)\/?$/.test(location.pathname) ? '#apps'
         : /^\/kerux\/(acompanhar\/|doar\/)?$/.test(location.pathname) ? '#software' : '#privacidade';
      links.forEach(function (link) {
         if (link.hash === group) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
         }
      });
   }

   var sections = Object.keys(byId)
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

   if (sections.length && 'IntersectionObserver' in window) {
      var visible = new Set();

      var observer = new IntersectionObserver(function (entries) {
         entries.forEach(function (entry) {
            if (entry.isIntersecting) visible.add(entry.target.id);
            else visible.delete(entry.target.id);
         });

         // A primeira visível na ordem do documento é a que o menu marca.
         var current = null;
         for (var i = 0; i < sections.length; i++) {
            if (visible.has(sections[i].id)) { current = sections[i].id; break; }
         }

         links.forEach(function (link) { link.classList.remove('active'); });
         if (current && byId[current]) byId[current].classList.add('active');
      }, { rootMargin: '-45% 0px -45% 0px' });

      sections.forEach(function (section) { observer.observe(section); });
   }

   // ------------------------------------------------------------------------
   // Páginas legais: sumário "Nesta página", montado a partir dos h2. Sem JS ele
   // não existe e o texto inteiro funciona. Nenhum id existente é trocado (o
   // #exclusao do IPI e os do Ordinal estão em URLs das lojas): o h2 que já tem
   // id fica como está, e só o que não tem ganha um, derivado do texto.
   // ------------------------------------------------------------------------
   var layout = document.querySelector('.legal-layout');
   var legalMain = layout && layout.querySelector('.legal-main');
   var headings = legalMain ? Array.prototype.slice.call(legalMain.querySelectorAll('h2')) : [];

   if (headings.length >= 3) {
      var slug = function (text) {
         return text
            .replace(/^\s*\d+\.\s*/, '')
            .toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'secao';
      };

      var toc = document.createElement('nav');
      toc.className = 'toc';
      toc.setAttribute('aria-label', 'Nesta página');
      var details = document.createElement('details');
      var summary = document.createElement('summary');
      summary.textContent = 'Nesta página';
      var list = document.createElement('ol');

      headings.forEach(function (heading) {
         if (!heading.id) {
            var base = slug(heading.textContent);
            var id = base;
            for (var n = 2; document.getElementById(id); n++) id = base + '-' + n;
            heading.id = id;
         }
         var item = document.createElement('li');
         var anchor = document.createElement('a');
         anchor.href = '#' + heading.id;
         anchor.textContent = heading.textContent;
         item.appendChild(anchor);
         list.appendChild(item);
      });

      details.appendChild(summary);
      details.appendChild(list);
      toc.appendChild(details);
      layout.insertBefore(toc, legalMain);

      // Largo: o sumário fica sempre aberto, ao lado do texto. Estreito: um
      // <details> fechado logo abaixo do cabeçalho da página.
      var wide = window.matchMedia('(min-width: 960px)');
      var fit = function () {
         details.open = wide.matches;
         summary.tabIndex = wide.matches ? -1 : 0;
      };
      fit();
      if (wide.addEventListener) wide.addEventListener('change', fit);
      else if (wide.addListener) wide.addListener(fit);

      // Escolher um item no celular fecha o sumário, senão ele cobre o texto.
      list.addEventListener('click', function (event) {
         if (event.target.closest('a') && !wide.matches) details.open = false;
      });

      // Marca o item da seção que está sob o cabeçalho: o último h2 acima da
      // linha. Um listener de scroll passivo, uma vez por quadro: o observador
      // não dispara em saltos de rolagem (âncora, fim da página). No fim da
      // página, a última seção, que nunca chega ao topo, é a marcada.
      var anchors = Array.prototype.slice.call(list.querySelectorAll('a'));
      var marking = false;
      var mark = function () {
         marking = false;
         var index = -1;
         headings.forEach(function (heading, i) {
            if (heading.getBoundingClientRect().top <= 140) index = i;
         });
         if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
            index = headings.length - 1;
         }
         anchors.forEach(function (a, i) {
            if (i === index) a.setAttribute('aria-current', 'location');
            else a.removeAttribute('aria-current');
         });
      };
      window.addEventListener('scroll', function () {
         if (!marking) { marking = true; window.requestAnimationFrame(mark); }
      }, { passive: true });
      window.addEventListener('resize', mark);
      mark();
   }

   // ------------------------------------------------------------------------
   // Grade de apps e painel de detalhe.
   // ------------------------------------------------------------------------
   // Cada cartão da grade é um link para o painel do app (#lastro, #ipi...).
   // Com JS o trilho de painéis vai para dentro de um <dialog> nativo (Esc,
   // foco preso e fundo inerte de graça) e o cartão abre o painel do seu app.
   // O endereço acompanha o app aberto, então /#lastro continua abrindo o
   // Lastro, como nas antigas vitrines. Sem JS (ou sem <dialog>) os painéis
   // ficam empilhados abaixo da grade e os cartões são âncoras.
   //
   // O vídeo mudo de cada painel (bloco no começo da galeria) toca sozinho só
   // com o painel aberto e o vídeo a pelo menos 50% na tela. `wantPlay` é a
   // vontade da pessoa: se ela pausar, o vídeo não volta sozinho; com
   // movimento reduzido ou economia de dados, começa pausado.
   var syncVideos = function () {};
   var dialogOpen = false;

   var stage = document.querySelector('.stage');
   var rail = stage && stage.querySelector('.rail');

   if (stage && rail && typeof HTMLDialogElement !== 'function') stage.classList.add('no-sheet');

   if (stage && rail && typeof HTMLDialogElement === 'function') {
      var panels = Array.prototype.slice.call(rail.querySelectorAll('.panel'));
      var ids = panels.map(function (panel) { return panel.id; });
      var names = panels.map(function (panel) { return panel.getAttribute('aria-label') || panel.id; });
      var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      var current = -1;
      var sheetOpen = false;
      var opener = null;

      var icon = function (d) {
         return '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="' + d +
            '" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
      };
      var sheet = document.createElement('dialog');
      sheet.className = 'app-sheet';
      sheet.innerHTML =
         '<div class="sheet-bar">' +
            '<div class="sheet-nav">' +
               '<button class="arrow" type="button" data-dir="-1" aria-label="App anterior">' + icon('M15 5l-7 7 7 7') + '</button>' +
               '<button class="arrow" type="button" data-dir="1" aria-label="Próximo app">' + icon('M9 5l7 7-7 7') + '</button>' +
               '<span class="sheet-count" aria-live="polite"></span>' +
            '</div>' +
            '<button class="dialog-close" type="button" aria-label="Fechar">' + icon('M6 6l12 12M18 6L6 18') + '</button>' +
         '</div>';
      sheet.appendChild(rail);
      document.body.appendChild(sheet);
      var count = sheet.querySelector('.sheet-count');

      var setHash = function (hash) {
         try { history.replaceState(null, '', hash); } catch (e) { /* file:// */ }
      };

      var show = function (index) {
         index = (index + panels.length) % panels.length;
         current = index;
         panels.forEach(function (panel, i) { panel.classList.toggle('is-open', i === index); });
         sheet.setAttribute('aria-label', names[index]);
         count.textContent = names[index] + ' · ' + (index + 1) + ' de ' + panels.length;
         sheet.scrollTop = 0;
         setHash('#' + ids[index]);
         syncVideos();
      };

      var open = function (index, from) {
         opener = from || null;
         if (!sheet.open) {
            sheet.showModal();
            sheetOpen = true;
         }
         show(index);
         // O foco vai para a barra, não para o primeiro link do painel.
         sheet.querySelector('.dialog-close').focus({ preventScroll: true });
      };

      sheet.querySelector('.dialog-close').addEventListener('click', function () { sheet.close(); });
      Array.prototype.forEach.call(sheet.querySelectorAll('.arrow'), function (arrow) {
         arrow.addEventListener('click', function () { show(current + Number(arrow.getAttribute('data-dir'))); });
      });

      // Clique no fundo escuro (fora da caixa) fecha.
      sheet.addEventListener('click', function (event) {
         if (event.target !== sheet) return;
         var box = sheet.getBoundingClientRect();
         if (event.clientX < box.left || event.clientX > box.right ||
            event.clientY < box.top || event.clientY > box.bottom) sheet.close();
      });

      // ← → trocam de app, a não ser que o foco esteja num vídeo ou na galeria.
      sheet.addEventListener('keydown', function (event) {
         if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
         if (event.target.closest('video, .gallery')) return;
         event.preventDefault();
         show(current + (event.key === 'ArrowRight' ? 1 : -1));
      });

      sheet.addEventListener('close', function () {
         sheetOpen = false;
         syncVideos();
         if (ids.indexOf(decodeURIComponent(location.hash.slice(1))) >= 0) setHash('#apps');
         var back = opener || stage.querySelector('.app-card[data-open="' + ids[current] + '"]');
         if (back) back.focus({ preventScroll: true });
      });

      Array.prototype.forEach.call(stage.querySelectorAll('.app-card[data-open]'), function (card) {
         var index = ids.indexOf(card.getAttribute('data-open'));
         if (index < 0) return;
         card.setAttribute('aria-haspopup', 'dialog');
         card.addEventListener('click', function (event) {
            event.preventDefault();
            open(index, card);
         });
      });

      // Âncora: /#lastro, /#ipi... (as URLs das antigas vitrines) abrem o painel
      // do app, com a grade de apps atrás.
      var openFromHash = function () {
         var index = ids.indexOf(decodeURIComponent(location.hash.slice(1)));
         if (index < 0) return false;
         var apps = document.getElementById('apps');
         if (apps) apps.scrollIntoView({ behavior: 'instant', block: 'start' });
         open(index);
         return true;
      };

      var saveData = navigator.connection && navigator.connection.saveData;
      var clips = panels.map(function (panel, index) {
         var block = panel.querySelector('.shot-video');
         if (!block) return null;
         return {
            index: index,
            block: block,
            video: block.querySelector('video'),
            toggle: block.querySelector('[data-video-toggle]'),
            visible: false,
            wantPlay: !reduceMotion.matches && !saveData
         };
      });

      var paintToggle = function (clip) {
         clip.toggle.classList.toggle('is-paused', !clip.wantPlay);
         clip.toggle.setAttribute('aria-label', clip.wantPlay ? 'Pausar vídeo' : 'Tocar vídeo');
      };

      syncVideos = function () {
         clips.forEach(function (clip) {
            if (!clip) return;
            var play = clip.wantPlay && sheetOpen && !dialogOpen && clip.index === current && clip.visible;
            if (play) {
               var started = clip.video.play();
               if (started && started.catch) started.catch(function () { /* o botão fica à mão */ });
            } else {
               clip.video.pause();
            }
         });
      };

      clips.forEach(function (clip) {
         if (!clip) return;
         paintToggle(clip);
         clip.toggle.addEventListener('click', function () {
            clip.wantPlay = !clip.wantPlay;
            paintToggle(clip);
            syncVideos();
         });
      });

      if ('IntersectionObserver' in window) {
         var clipObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
               clips.forEach(function (clip) {
                  if (clip && clip.block === entry.target) clip.visible = entry.isIntersecting;
               });
            });
            syncVideos();
         }, { threshold: 0.5 });
         clips.forEach(function (clip) { if (clip) clipObserver.observe(clip.block); });
      }

      openFromHash();
      window.addEventListener('hashchange', function () {
         if (!openFromHash() && sheet.open) sheet.close();
      });
   }

   // ------------------------------------------------------------------------
   // Entrada ao rolar: cabeçalhos de seção e cartões sobem de leve quando
   // aparecem. Sem IntersectionObserver, ou com "reduzir movimento", aparecem já.
   // ------------------------------------------------------------------------
   var revealables = document.querySelectorAll('main .section-head, .app-card, .pillar, .maker, .contact-card, #software .sw-grid, .legal-list li');
   if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var revealObserver = new IntersectionObserver(function (entries) {
         entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
         });
      }, { rootMargin: '0px 0px -8% 0px' });
      Array.prototype.forEach.call(revealables, function (el, i) {
         el.classList.add('reveal');
         // Cartões vizinhos entram em cascata curta.
         el.style.transitionDelay = (el.matches('.app-card, .pillar, .contact-card, .legal-list li') ? (i % 4) * 60 : 0) + 'ms';
         revealObserver.observe(el);
      });
   }

   // ------------------------------------------------------------------------
   // Vídeo mudo fora da vitrine (a galeria do Kerux Controle Remoto em /kerux/):
   // a mesma regra dos painéis — toca quando metade aparece, nunca com
   // "reduzir movimento" ou economia de dados, pausa com o diálogo aberto e o
   // botão alterna.
   // ------------------------------------------------------------------------
   var looseClips = Array.prototype.filter.call(document.querySelectorAll('.shot-video'), function (block) {
      return !block.closest('.panel');
   }).map(function (block) {
      var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      var saving = navigator.connection && navigator.connection.saveData;
      return { block: block, video: block.querySelector('video'), toggle: block.querySelector('[data-video-toggle]'),
         visible: false, wantPlay: !motion.matches && !saving };
   });
   if (looseClips.length) {
      var paintLoose = function (clip) {
         if (!clip.toggle) return;
         clip.toggle.classList.toggle('is-paused', !clip.wantPlay);
         clip.toggle.setAttribute('aria-label', clip.wantPlay ? 'Pausar vídeo' : 'Tocar vídeo');
      };
      var syncLoose = function () {
         looseClips.forEach(function (clip) {
            if (clip.wantPlay && clip.visible && !dialogOpen) {
               var started = clip.video.play();
               if (started && started.catch) started.catch(function () { /* o botão fica à mão */ });
            } else {
               clip.video.pause();
            }
         });
      };
      var syncPanels = syncVideos;
      syncVideos = function () { syncPanels(); syncLoose(); };
      looseClips.forEach(function (clip) {
         paintLoose(clip);
         if (clip.toggle) clip.toggle.addEventListener('click', function () {
            clip.wantPlay = !clip.wantPlay;
            paintLoose(clip);
            syncLoose();
         });
      });
      if ('IntersectionObserver' in window) {
         var looseObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
               looseClips.forEach(function (clip) { if (clip.block === entry.target) clip.visible = entry.isIntersecting; });
            });
            syncLoose();
         }, { threshold: 0.5 });
         looseClips.forEach(function (clip) { looseObserver.observe(clip.block); });
      }
   }

   // ------------------------------------------------------------------------
   // Vídeo completo: o bloco é um link para o mp4 (funciona sem JS); com JS, o
   // link e o botão "Ver com som" abrem o <dialog> nativo, que já traz o Esc, o
   // foco preso e o fundo inerte. O vídeo mudo do bloco pausa enquanto ele está
   // aberto e só retoma se estava tocando.
   // ------------------------------------------------------------------------
   var dialogs = {};
   Array.prototype.forEach.call(document.querySelectorAll('[data-dialog]'), function (trigger) {
      var id = trigger.getAttribute('data-dialog');
      var dialog = document.getElementById(id);
      if (!dialog || typeof dialog.showModal !== 'function') return;
      var video = dialog.querySelector('video');

      if (!dialogs[id]) {
         dialogs[id] = { opener: null };

         dialog.querySelector('.dialog-close').addEventListener('click', function () { dialog.close(); });

         // Clique no fundo escuro fecha. O alvo é o próprio <dialog> também nas
         // margens internas dele, então confere se o ponto caiu fora da caixa.
         dialog.addEventListener('click', function (event) {
            var box = dialog.getBoundingClientRect();
            var outside = event.clientX < box.left || event.clientX > box.right ||
               event.clientY < box.top || event.clientY > box.bottom;
            if (event.target === dialog && outside) dialog.close();
         });

         // `close` vale para o botão, o Esc e o fundo: pausa, devolve o foco a
         // quem abriu e deixa o vídeo do bloco retomar.
         dialog.addEventListener('close', function () {
            if (video) video.pause();
            dialogOpen = false;
            syncVideos();
            if (dialogs[id].opener) dialogs[id].opener.focus({ preventScroll: true });
         });
      }

      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.addEventListener('click', function (event) {
         event.preventDefault();
         dialogs[id].opener = trigger;
         dialogOpen = true;
         syncVideos();
         dialog.showModal();
         if (video) {
            var started = video.play();
            if (started && started.catch) started.catch(function () { /* o controle fica à mão */ });
         }
      });
   });

   // ------------------------------------------------------------------------
   // Visualizador de imagens: `data-gallery="<nome>"` põe uma imagem (ou todas
   // as de um contêiner) num grupo. Clicar, ou Enter/Espaço com a miniatura em
   // foco, abre UM <dialog> por página com a imagem grande; ← →, os botões e o
   // deslizar no toque passam para as outras do mesmo grupo, dando a volta.
   // Logos, ícones e imagens dentro de link ficam de fora mesmo que estejam num
   // contêiner marcado. Sem JS a página é a mesma de antes.
   // ------------------------------------------------------------------------
   var groups = {};
   Array.prototype.forEach.call(document.querySelectorAll('[data-gallery]'), function (mark) {
      var name = mark.getAttribute('data-gallery');
      var found = mark.tagName === 'IMG' ? [mark] :
         Array.prototype.slice.call(mark.querySelectorAll('img'));
      found.forEach(function (img) {
         if (img.closest('a, .app-icon, .shot-soon') || !img.getAttribute('alt')) return;
         (groups[name] = groups[name] || []).push(img);
      });
   });

   var viewer = null;
   var buildViewer = function () {
      var arrow = function (d) {
         return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="' + d +
            '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
      };
      var dlg = document.createElement('dialog');
      dlg.className = 'image-dialog';
      dlg.setAttribute('aria-label', 'Visualizador de imagens');
      dlg.innerHTML =
         '<button class="dialog-close" type="button" aria-label="Fechar imagem">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/></svg>' +
         '</button>' +
         '<div class="image-stage">' +
            '<button class="image-nav image-prev" type="button" aria-label="Imagem anterior">' + arrow('M15 5l-7 7 7 7') + '</button>' +
            '<img class="image-big" alt="">' +
            '<button class="image-nav image-next" type="button" aria-label="Próxima imagem">' + arrow('M9 5l7 7-7 7') + '</button>' +
         '</div>' +
         '<p class="image-caption" aria-live="polite"><span class="image-text"></span><span class="image-count"></span></p>';
      document.body.appendChild(dlg);

      var v = {
         dialog: dlg,
         big: dlg.querySelector('.image-big'),
         text: dlg.querySelector('.image-text'),
         count: dlg.querySelector('.image-count'),
         prev: dlg.querySelector('.image-prev'),
         next: dlg.querySelector('.image-next'),
         list: [],
         index: 0,
         opened: 0
      };

      v.show = function (i) {
         var n = v.list.length;
         v.index = (i + n) % n;
         var img = v.list[v.index];
         v.big.src = img.currentSrc || img.src;
         v.big.alt = img.getAttribute('alt');
         v.text.textContent = img.getAttribute('alt');
         v.count.textContent = (v.index + 1) + ' / ' + n;
         // Pré-carrega a vizinha dos dois lados: a troca não espera a rede.
         if (n > 1) [1, -1].forEach(function (d) { new Image().src = v.list[(v.index + d + n) % n].src; });
      };
      v.step = function (d) { if (v.list.length > 1) v.show(v.index + d); };

      v.prev.addEventListener('click', function () { v.step(-1); });
      v.next.addEventListener('click', function () { v.step(1); });
      dlg.querySelector('.dialog-close').addEventListener('click', function () { dlg.close(); });

      // Clique no fundo (no <dialog> ou na área vazia ao redor da imagem) fecha.
      dlg.addEventListener('click', function (event) {
         if (event.target === dlg || event.target.classList.contains('image-stage')) dlg.close();
      });

      dlg.addEventListener('keydown', function (event) {
         if (event.key === 'ArrowLeft') { event.preventDefault(); v.step(-1); }
         else if (event.key === 'ArrowRight') { event.preventDefault(); v.step(1); }
      });

      // Deslizar no toque: só vale o movimento mais horizontal que vertical.
      var touch = null;
      dlg.addEventListener('touchstart', function (event) {
         touch = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
      }, { passive: true });
      dlg.addEventListener('touchend', function (event) {
         if (!touch) return;
         var dx = event.changedTouches[0].clientX - touch.x;
         var dy = event.changedTouches[0].clientY - touch.y;
         touch = null;
         if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) v.step(dx < 0 ? 1 : -1);
      }, { passive: true });

      // `close` vale para o botão, o Esc e o fundo: devolve o foco à miniatura
      // da imagem que estava na tela (não à que abriu) e deixa os vídeos voltarem.
      dlg.addEventListener('close', function () {
         dialogOpen = false;
         syncVideos();
         var thumb = v.list[v.index];
         if (thumb) thumb.focus({ preventScroll: v.index === v.opened });
      });
      return v;
   };

   var openViewer = function (list, index) {
      if (!viewer) viewer = buildViewer();
      viewer.list = list;
      viewer.opened = index;
      viewer.dialog.classList.toggle('is-single', list.length < 2);
      viewer.show(index);
      dialogOpen = true;
      syncVideos();
      viewer.dialog.showModal();
   };

   if (typeof HTMLDialogElement === 'function') {
      Object.keys(groups).forEach(function (name) {
         var list = groups[name];
         list.forEach(function (img, index) {
            img.classList.add('zoomable');
            img.setAttribute('tabindex', '0');
            img.setAttribute('role', 'button');
            img.setAttribute('aria-haspopup', 'dialog');
            img.setAttribute('aria-label', 'Ampliar: ' + img.getAttribute('alt'));
            img.addEventListener('click', function () { openViewer(list, index); });
            img.addEventListener('keydown', function (event) {
               if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  openViewer(list, index);
               }
            });
         });
      });
   }
});
