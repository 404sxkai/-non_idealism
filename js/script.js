// 모바일 메뉴 토글
document.addEventListener('DOMContentLoaded', function () {
  var menuBtn = document.querySelector('.menu-btn');
  var sidebar = document.querySelector('.sidebar');
  var closeBtn = document.querySelector('.sidebar-close');

  if (menuBtn && sidebar) {
    menuBtn.addEventListener('click', function () {
      sidebar.classList.toggle('open');
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        sidebar.classList.remove('open');
      });
    }

    sidebar.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        sidebar.classList.remove('open');
      });
    });
  }

  // 학교 설정 문서 목차 (스크롤 시 현재 위치 강조)
  var tocLinks = document.querySelectorAll('.wiki-toc a');
  var tocTargets = document.querySelectorAll('.wiki-article [id]');

  if (tocLinks.length && tocTargets.length && 'IntersectionObserver' in window) {
    var tocObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.getAttribute('id');
        tocLinks.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      });
    }, { rootMargin: '-30% 0px -55% 0px' });

    tocTargets.forEach(function (target) { tocObserver.observe(target); });
  }

  // 학생기록부 필터 (NPC / 2학년 그룹 단위)
  var filterBtns = document.querySelectorAll('.filter-btn');
  var memberGroups = document.querySelectorAll('.member-group');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');

      var target = btn.getAttribute('data-filter');

      memberGroups.forEach(function (group) {
        if (target === 'all' || group.getAttribute('data-group') === target) {
          group.style.display = '';
        } else {
          group.style.display = 'none';
        }
      });
    });
  });

  // 학사 일정 달력 (가로 스크롤 + 이전/다음 버튼)
  document.querySelectorAll('[data-calendar]').forEach(function (cal) {
    var track = cal.querySelector('[data-cal-track]');
    var months = cal.querySelectorAll('.cal-month');
    var label = cal.querySelector('[data-cal-label]');
    var prev = cal.querySelector('[data-cal-prev]');
    var next = cal.querySelector('[data-cal-next]');
    var dotsWrap = cal.querySelector('[data-cal-dots]');
    if (!track || !months.length) return;

    var current = 0;
    var dots = [];

    months.forEach(function (month, i) {
      if (!dotsWrap) return;
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'cal-dot';
      dot.setAttribute('aria-label', month.getAttribute('aria-label'));
      dot.addEventListener('click', function () { goTo(i); });
      dotsWrap.appendChild(dot);
      dots.push(dot);
    });

    function update(i) {
      current = i;
      if (label) label.textContent = months[i].getAttribute('aria-label');
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === months.length - 1;
      dots.forEach(function (d, j) { d.classList.toggle('active', j === i); });
    }

    function goTo(i) {
      i = Math.max(0, Math.min(months.length - 1, i));
      track.scrollTo({ left: months[i].offsetLeft - track.offsetLeft, behavior: 'smooth' });
      update(i);
    }

    if (prev) prev.addEventListener('click', function () { goTo(current - 1); });
    if (next) next.addEventListener('click', function () { goTo(current + 1); });

    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
    });

    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var i = Math.round(track.scrollLeft / track.clientWidth);
        if (i !== current) update(Math.max(0, Math.min(months.length - 1, i)));
      });
    });

    update(0);
  });
});
