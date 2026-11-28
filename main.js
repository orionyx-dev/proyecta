// Proyecta — animaciones del sitio. Sin librerías.
(function () {
  "use strict";
  var cfg = window.PROYECTA || {};
  var menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- enlaces de descarga y donación ----------
  document.querySelectorAll("[data-archivo]").forEach(function (a) {
    if (cfg.descarga) { a.href = cfg.descarga; a.setAttribute("download", ""); }
    else a.addEventListener("click", function (e) { e.preventDefault(); aviso("La descarga se habilita en unos días. ¡Volvé pronto!"); });
  });
  document.querySelectorAll("[data-donar]").forEach(function (a) {
    if (cfg.donar) { a.href = cfg.donar; a.target = "_blank"; a.rel = "noopener"; }
    else a.style.display = "none";
  });

  function aviso(texto) {
    var d = document.createElement("div");
    d.textContent = texto;
    d.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#123a30;border:1px solid #0f9d76;color:#e6f5ef;" +
      "padding:14px 22px;border-radius:14px;z-index:99;box-shadow:0 20px 50px -20px #000;font-size:15px;transition:opacity .4s";
    document.body.appendChild(d);
    setTimeout(function () { d.style.opacity = "0"; }, 2600);
    setTimeout(function () { d.remove(); }, 3100);
  }

  // ---------- barra de navegación y progreso ----------
  var nav = document.querySelector(".nav"), barra = document.querySelector(".progreso");
  function alBajar() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle("solida", y > 30);
    barra.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
  }
  addEventListener("scroll", alBajar, { passive: true });
  alBajar();

  // ---------- aparición al bajar ----------
  var obsAparece = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("visible"); obsAparece.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".aparece").forEach(function (el) { obsAparece.observe(el); });

  // Ejecuta fn mientras el elemento está a la vista (y la pausa cuando no).
  function mientrasVisible(el, iniciar, detener) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) iniciar(); else if (detener) detener(); });
    }, { threshold: 0.3 }).observe(el);
  }

  // ---------- chat de la portada (mismo en el iPhone y en la notebook) ----------
  var mensajes = [
    ["ellos", "¿Viste lo que te mandé? 😄"],
    ["yo", "Sí, lo estoy viendo en el monitor"],
    ["ellos", "¿En la compu? ¿Cómo?"],
    ["yo", "Con Proyecta. Se ve todo, con sonido 🎧"],
    ["ellos", "¡Pasámelo!"]
  ];
  var chats = document.querySelectorAll("[data-chat]"), iChat = 0;
  function siguienteMensaje() {
    if (iChat >= mensajes.length) { chats.forEach(function (c) { c.innerHTML = ""; }); iChat = 0; }
    var m = mensajes[iChat++];
    chats.forEach(function (c) {
      var b = document.createElement("div");
      b.className = "burbuja " + m[0];
      b.textContent = m[1];
      c.appendChild(b);
    });
  }
  siguienteMensaje();
  setInterval(siguienteMensaje, 1900);

  // ---------- pasos con panel fijo ----------
  var pasos = document.querySelectorAll(".paso"), clips = document.querySelectorAll(".clip");
  function activarPaso(n) {
    pasos.forEach(function (p) { p.classList.toggle("activo", +p.dataset.paso === n); });
    clips.forEach(function (c) {
      var activo = +c.dataset.clip === n;
      if (activo && !c.classList.contains("activo")) {
        c.classList.remove("activo"); void c.offsetWidth; // reinicia las animaciones
        c.classList.add("activo");
        var v = c.querySelector("video"); if (v) { v.currentTime = 0; v.play().catch(function () {}); }
      } else if (!activo) c.classList.remove("activo");
    });
  }
  var obsPasos = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) activarPaso(+e.target.dataset.paso); });
  }, { rootMargin: "-45% 0px -45% 0px" });
  pasos.forEach(function (p) { obsPasos.observe(p); });
  activarPaso(0);

  // ---------- videos cortos: si existe el archivo, reemplaza la animación ----------
  document.querySelectorAll("[data-video]").forEach(function (fig) {
    mientrasVisible(fig, function () {
      if (fig.dataset.cargado) return;
      fig.dataset.cargado = "1";
      var v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto";
      v.src = fig.dataset.video;
      v.addEventListener("loadeddata", function () {
        Array.prototype.forEach.call(fig.children, function (c) { c.style.visibility = "hidden"; });
        fig.appendChild(v);
        v.play().catch(function () {});
      });
    });
  });

  // ---------- demo de la barra de controles ----------
  var demo = document.querySelector("[data-demo-barra]");
  if (demo) {
    var funciones = ["grabar", "captura", "volumen", "fijar", "completa", "desconectar"];
    var iF = 0, timerDemo = null, timerRec = null, seg = 0;
    var tiempo = demo.querySelector("[data-tiempo]"), flash = demo.querySelector(".flash");
    function mostrarFuncion(f) {
      demo.querySelectorAll("[data-funcion]").forEach(function (el) { el.classList.toggle("activo", el.dataset.funcion === f); });
      if (f === "grabar") {
        demo.classList.add("grabando"); seg = 0; tiempo.textContent = "00:00";
        clearInterval(timerRec);
        timerRec = setInterval(function () { seg++; tiempo.textContent = "00:" + (seg < 10 ? "0" : "") + seg; }, 1000);
      } else if (f === "captura") {
        demo.classList.remove("grabando"); clearInterval(timerRec);
        flash.classList.remove("ya"); void flash.offsetWidth; flash.classList.add("ya");
      }
    }
    function avanzar() { mostrarFuncion(funciones[iF]); iF = (iF + 1) % funciones.length; }
    mientrasVisible(demo, function () {
      if (timerDemo) return;
      avanzar(); timerDemo = setInterval(avanzar, 2800);
    }, function () { clearInterval(timerDemo); timerDemo = null; });
    demo.querySelectorAll("[data-funcion]").forEach(function (el) {
      el.addEventListener("click", function () {
        clearInterval(timerDemo); timerDemo = null;
        iF = funciones.indexOf(el.dataset.funcion);
        avanzar();
        timerDemo = setInterval(avanzar, 2800);
      });
    });
  }

  // ---------- contador ----------
  document.querySelectorAll("[data-contar]").forEach(function (el) {
    mientrasVisible(el, function () {
      if (el.dataset.hecho) return; el.dataset.hecho = "1";
      var fin = +el.dataset.contar, n = 0;
      var t = setInterval(function () { el.textContent = ++n; if (n >= fin) clearInterval(t); }, 220);
    });
  });

  // ---------- PIN que se completa ----------
  document.querySelectorAll("[data-pin]").forEach(function (pin) {
    var puntos = pin.querySelectorAll("i"), k = 0;
    setInterval(function () {
      if (k === puntos.length + 2) { puntos.forEach(function (p) { p.classList.remove("lleno"); }); k = 0; return; }
      if (k < puntos.length) puntos[k].classList.add("lleno");
      k++;
    }, 450);
  });

  // ---------- demo "Proyecta Control": puntero y teclado ----------
  var control = document.querySelector("[data-demo-control]");
  if (control) {
    var puntero = control.querySelector(".puntero"), escribe = control.querySelector("[data-escribe]");
    var teclas = control.querySelectorAll(".teclado i"), texto = "¡Sí! Salgo en 5 min 👍";
    var corriendo = false;
    function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    async function ciclo() {
      while (corriendo) {
        escribe.textContent = "";
        puntero.style.left = "72%"; puntero.style.top = "78%";
        await esperar(900);
        puntero.style.left = "53%"; puntero.style.top = "60%";
        await esperar(1300);
        puntero.classList.add("clic"); await esperar(180); puntero.classList.remove("clic");
        await esperar(300);
        var letras = Array.from(texto);
        for (var i = 0; i < letras.length && corriendo; i++) {
          escribe.textContent += letras[i];
          var t = teclas[Math.floor(Math.random() * teclas.length)];
          t.classList.add("pulsada"); setTimeout(t.classList.remove.bind(t.classList, "pulsada"), 120);
          await esperar(90);
        }
        await esperar(2200);
      }
    }
    mientrasVisible(control, function () { if (!corriendo) { corriendo = true; ciclo(); } }, function () { corriendo = false; });
  }

  if (menosMovimiento) document.querySelectorAll(".aparece").forEach(function (el) { el.classList.add("visible"); });
})();
