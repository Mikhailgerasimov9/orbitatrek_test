function eventCard(compact=false){
 const month=english?'January 2027':'Январь 2027'
 const title=english?'Ski date':'Лыжное свидание'
 if(compact)return `<button class="eventPreview" onclick="go(6)"><img src="ski.webp" loading="lazy" alt=""><span>${title}<time datetime="2027-01">${month}</time></span></button>`
 return `<article class="invitation">
 <time datetime="2027-01">${month}</time>
 <p>${english?'Anya, you’re invited':'Аня, вы приглашаетесь'}</p>
 <h2>${english?'on a ski date':'на лыжное<br>свидание'}</h2>
 <div>${english?'Yours, Misha':'Твой Миша'} ♡</div>
 </article>`
}
