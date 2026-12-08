/* Ale Bryle — drobne skrypty: menu, ostrość tablicy, status otwarcia, mapa na kliknięcie */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');

  // Menu mobilne
  var btn = document.querySelector('.menu-toggle');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Zamknij' : 'Menu';
    });
  }

  // Tablica wyostrza się po wczytaniu
  var chart = document.querySelector('.chart');
  if (chart) {
    requestAnimationFrame(function () {
      setTimeout(function () { chart.classList.add('focused'); }, 250);
    });
  }

  // Godziny otwarcia (czas w Lesznie). 0 = niedziela
  var HOURS = { 0: null, 1: [12, 20], 2: [10, 18], 3: [10, 18], 4: [12, 20], 5: [10, 18], 6: [10, 14] };
  var DAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];

  function nowInLeszno() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Warsaw', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[map.weekday];
      return { day: wd, mins: parseInt(map.hour, 10) % 24 * 60 + parseInt(map.minute, 10) };
    } catch (e) {
      var d = new Date();
      return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() };
    }
  }

  var now = nowInLeszno();

  document.querySelectorAll('[data-day]').forEach(function (row) {
    if (parseInt(row.getAttribute('data-day'), 10) === now.day) row.classList.add('today');
  });

  function nextOpening(day, mins) {
    for (var i = 0; i < 8; i++) {
      var d = (day + i) % 7, h = HOURS[d];
      if (!h) continue;
      if (i === 0 && mins >= h[0] * 60) continue;
      var when = i === 0 ? 'dziś' : i === 1 ? 'jutro' : 'w ' + (d === 2 ? 'wtorek' : d === 3 ? 'środę' : d === 5 ? 'piątek' : d === 6 ? 'sobotę' : DAYS[d]);
      return when + ' o ' + h[0] + ':00';
    }
    return '';
  }

  var h = HOURS[now.day];
  var isOpen = !!h && now.mins >= h[0] * 60 && now.mins < h[1] * 60;
  var text = isOpen
    ? 'Teraz otwarte, zapraszamy do ' + h[1] + ':00'
    : 'Teraz zamknięte. Otwieramy ' + nextOpening(now.day, now.mins);

  // Nagłówek zwęża się po przewinięciu
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-compact', window.scrollY > 40); };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  document.querySelectorAll('.status').forEach(function (el) {
    el.classList.add(isOpen ? 'is-open' : 'is-closed');
    var t = el.querySelector('.status-text');
    if (t) t.textContent = text;
    el.hidden = false;
  });



  // Kroki wizyty: animacja raz, gdy lista pojawi się na ekranie
  var steps = document.querySelector('.steps');
  if (steps) {
    if ('IntersectionObserver' in window) {
      var so = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { steps.classList.add('in'); so.disconnect(); }
      }, { threshold: .35 });
      so.observe(steps);
    } else steps.classList.add('in');
  }

  // Karuzela marek ma tę samą wysokość co pasek „Okulary w 2 dni robocze”
  var perks = document.querySelector('.perks'), brow = document.querySelector('.brands-row');
  if (perks && brow) {
    var syncH = function () { brow.style.setProperty('--perks-h', perks.offsetHeight + 'px'); };
    syncH();
    addEventListener('resize', syncH);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncH);
  }
})();
