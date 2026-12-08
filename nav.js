/* umasshockeystats.com shared nav.
   Each page loads it with <script src="nav.js"></script> as the first line inside <body>.
   Edit the lists below to change the nav on every page. */
(function () {
  // Set to true once feed.html is live.
  var FEED_LIVE = false;

  var MAIN = [
    { href: 'index.html', label: 'Home' },
    { href: 'feed.html', label: 'Feed', hidden: !FEED_LIVE },
    { href: 'career_stats.html', label: 'Career Stats' },
    { href: 'player_seasons.html', label: 'Player Seasons' },
    { href: 'recruiting_classes.html', label: 'Draft' },
    { href: 'minutemen_in_the_pros.html', label: 'Pros' },
    { href: 'game_log.html', label: 'Game Log', also: ['game.html'] }
  ];
  var OTHER = [
    { href: 'hea_allstars.html', label: 'HEA All-Stars' },
    { href: 'ncaa_nhl_pipeline.html', label: 'NCAA Pipeline' },
    { href: 'awards.html', label: 'Awards' }
  ];
  var BLOG = 'https://umasshockeyblog.substack.com/';

  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  function isActive(item) {
    return item.href === page || (item.also || []).indexOf(page) !== -1;
  }
  function link(item, extraClass) {
    var cls = (isActive(item) ? 'active ' : '') + (extraClass || '');
    return '<a href="' + item.href + '"' + (cls.trim() ? ' class="' + cls.trim() + '"' : '') +
      (isActive(item) ? ' aria-current="page"' : '') + '>' + item.label + '</a>';
  }

  var otherActive = OTHER.some(isActive);
  var html =
    '<nav id="site-nav" aria-label="Site">' +
      '<a href="index.html" class="sn-logo"><img src="UMass_Hockey_2_.png" alt="UMass Hockey Stats home"></a>' +
      '<div class="sn-links">' +
        MAIN.filter(function (i) { return !i.hidden; }).map(function (i) { return link(i); }).join('') +
        '<button type="button" class="sn-more-btn' + (otherActive ? ' active' : '') +
          '" aria-expanded="false" aria-controls="sn-other">Other</button>' +
        '<a href="' + BLOG + '" class="external" target="_blank" rel="noopener">Blog &#8599;</a>' +
      '</div>' +
      '<div class="sn-panel" id="sn-other">' + OTHER.map(function (i) { return link(i); }).join('') + '</div>' +
    '</nav>';

  var me = document.currentScript;
  if (me) { me.insertAdjacentHTML('afterend', html); }
  else { document.body.insertAdjacentHTML('afterbegin', html); }

  var nav = document.getElementById('site-nav');
  var btn = nav.querySelector('.sn-more-btn');
  var panel = nav.querySelector('.sn-panel');
  function close() { panel.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (panel.classList.contains('open')) { close(); return; }
    if (window.innerWidth > 760) {
      var b = btn.getBoundingClientRect(), n = nav.getBoundingClientRect();
      panel.style.left = (b.left - n.left) + 'px';
    } else {
      panel.style.left = '';
    }
    panel.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  nav.querySelector('.sn-links').addEventListener('scroll', close);
})();
