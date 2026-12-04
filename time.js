function updateTime() {
  const el = document.getElementById('time');
  if (!el) return;

  const now = new Date();

  const time = new Intl.DateTimeFormat('de-DE', {
    timeZone: 'Europe/Berlin',
    hour: '2-digit',
    minute: '2-digit',
  }).format(now);

  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Berlin',
      hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric'
    }).formatToParts(now).map(x => [x.type, x.value])
  );
  const berlinAsUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  const offset = Math.round((berlinAsUTC - now.getTime()) / 60000);

  const diff = offset + now.getTimezoneOffset();
  const hours = Math.abs(diff) / 60;

  let diffText;
  if (diff === 0) {
    diffText = 'same time';
  } else {
    const unit = hours === 1 ? 'hour' : 'hours';
    diffText = `${hours} ${unit} ${diff > 0 ? 'ahead' : 'behind'}`;
  }

  el.textContent = `${time} (${diffText})`;
}

updateTime();
setTimeout(() => {
  updateTime();
  setInterval(updateTime, 60000);
}, (60 - new Date().getSeconds()) * 1000);
