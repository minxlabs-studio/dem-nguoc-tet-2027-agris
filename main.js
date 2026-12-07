const festival = Date.parse('2027-02-06T00:00:00+07:00');
const vietnamTime = {timeZone: 'Asia/Ho_Chi_Minh'};
const civilDate = new Intl.DateTimeFormat('en-CA', {...vietnamTime, year:'numeric', month:'2-digit', day:'2-digit'});
const vietnameseWeekday = new Intl.DateTimeFormat('vi-VN', {...vietnamTime, weekday:'long'});
const numberIds = ['days', 'hours', 'minutes', 'seconds'];
const numberFields = numberIds.map(id => document.getElementById(id));
const countdown = document.getElementById('countdown');
const wish = document.getElementById('wish');
const currentDate = document.getElementById('today');
const currentLunarDate = document.getElementById('lunar');
const lunarField = document.getElementById('lunar-field');
const twoDigits = value => String(value).padStart(2, '0');
let previousDate = '';

function updateDate(now) {
  const dateParts = Object.fromEntries(civilDate.formatToParts(now).map(({type,value}) => [type,value]));
  const {day, month, year} = dateParts;
  const isoDate = [year, month, day].join('-');
  if (isoDate === previousDate) return;
  previousDate = isoDate;
  currentDate.dateTime = isoDate;
  currentDate.textContent = vietnameseWeekday.format(now) + ', ' + [day, month, year].join('/');
  const lunar = window.lunarDate?.(Number(day), Number(month), Number(year));
  if (lunar) {
    currentLunarDate.textContent = [twoDigits(lunar.day), twoDigits(lunar.month), lunar.year].join('/') + (lunar.leap ? ' (nhuận)' : '');
  }
  lunarField.hidden = !lunar;
}

function tick() {
  const now = Date.now();
  const difference = festival - now;
  countdown.hidden = difference <= 0;
  wish.hidden = difference > 0;
  if (difference > 0) {
    const total = Math.ceil(difference / 1000);
    const time = [Math.floor(total / 86400), Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60];
    time.forEach((value, index) => {
      const formatted = index === 0 ? String(value) : twoDigits(value);
      if (numberFields[index].textContent !== formatted) numberFields[index].textContent = formatted;
    });
  }
  updateDate(now);
  setTimeout(tick, 1000 - now % 1000 + 15);
}

tick();
