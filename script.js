const navLinks = [...document.querySelectorAll('nav a')];
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of navLinks) {
        const active = link.hash === `#${entry.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, {rootMargin: '-15% 0px -65% 0px', threshold: 0});
  document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
}

async function refreshBenchmarkDownloads() {
  const metric = document.querySelector('[data-benchmark-downloads]');
  if (!metric) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch('https://huggingface.co/api/datasets/lzLiang/EmbodiedMemoryBench?expand[]=downloadsAllTime', {
      credentials: 'omit',
      signal: controller.signal
    });
    if (!response.ok) return;
    const { downloadsAllTime } = await response.json();
    if (!Number.isSafeInteger(downloadsAllTime) || downloadsAllTime < 0) return;

    metric.querySelector('[data-download-count]').textContent = new Intl.NumberFormat('en-US').format(downloadsAllTime);
    const date = metric.querySelector('[data-download-date]');
    const checkedAt = new Date();
    date.dateTime = checkedAt.toISOString().slice(0, 10);
    date.textContent = new Intl.DateTimeFormat('en-US', {
      year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC'
    }).format(checkedAt);
  } catch {
    // Retain the dated, verified snapshot if Hugging Face is unavailable.
  } finally {
    clearTimeout(timeout);
  }
}

refreshBenchmarkDownloads();
