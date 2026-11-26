// 스크롤하면 섹션이 하나씩 떠오르게
(() => {
  const els = document.querySelectorAll('.rv');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const siblings = [...e.target.parentElement.children].filter(c => c.classList.contains('rv'));
        const i = Math.max(0, siblings.indexOf(e.target));
        e.target.style.transitionDelay = Math.min(i * 60, 360) + 'ms';
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(el => io.observe(el));
  }

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // GitHub 공개 저장소 수 (실패하면 카드를 숨긴 채로 둠)
  const fact = document.getElementById('gh-fact');
  if (fact && window.fetch) {
    fetch('https://api.github.com/users/junha8070', { headers: { Accept: 'application/vnd.github+json' } })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => {
        if (typeof d.public_repos !== 'number') return;
        document.getElementById('gh-repos').textContent = d.public_repos;
        fact.hidden = false;
        fact.classList.add('in');
      })
      .catch(() => {});
  }
})();
