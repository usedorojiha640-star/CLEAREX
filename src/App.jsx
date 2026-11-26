import React, {useEffect, useMemo, useState} from 'react';

// Меняется в одном месте. Telegram не получает оплату через сайт.
const TG_URL = 'https://letsmon.xyz/ogrnwzsgiz0q';
const CURRENCIES = {
  USDT:{label:'Tether', symbol:'₮', group:'crypto', usd:1},
  BTC:{label:'Bitcoin', symbol:'₿', group:'crypto', usd:1/0.0000122},
  ETH:{label:'Ethereum', symbol:'Ξ', group:'crypto', usd:1/0.00032},
  EUR:{label:'Евро', symbol:'€', group:'cash', usd:1/0.92},
  USD:{label:'Доллар США', symbol:'$', group:'cash', usd:1},
  RUB:{label:'Российский рубль', symbol:'₽', group:'cash', usd:1/92.5},
  CNY:{label:'Китайский юань', symbol:'¥', group:'cash', usd:1/7.25},
  KZT:{label:'Казахстанский тенге', symbol:'₸', group:'cash', usd:1/470},
};
const cashCodes=['EUR','USD','RUB','CNY','KZT'];
const cryptoCodes=['USDT','BTC','ETH'];
function Arrow({diagonal=false}){return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{diagonal?<path d="M5 19 19 5M7 5h12v12"/>:<path d="M4 12h16m-6-6 6 6-6 6"/>}</svg>}
function Icon({name,size=21}){const p={width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:'1.65',strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true};switch(name){case 'shield':return <svg {...p}><path d="m12 2 8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4Z"/><path d="m9 12 2 2 4-4"/></svg>;case 'clock':return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></svg>;case 'pin':return <svg {...p}><path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>;case 'swap':return <svg {...p}><path d="M7 4v16m-4-4 4 4 4-4M17 20V4m-4 4 4-4 4 4"/></svg>;case 'chat':return <svg {...p}><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 10 10 0 0 1-3.8-.7L3 21l1.7-5.4A8.5 8.5 0 1 1 21 11.5Z"/></svg>;default:return <svg {...p}><path d="m5 12 4 4L19 6"/></svg>}}
const num = (n, currency) => Number.isFinite(n) ? new Intl.NumberFormat('ru-RU', {maximumFractionDigits:['BTC','ETH'].includes(currency)?8:2, minimumFractionDigits:2}).format(n) : '—';
const clampAmount = s => s.replace(/[^0-9.,]/g,'').replace(',','.').replace(/(\..*)\./g,'$1');
function Logo(){return <a className="logo" href="#top" aria-label="CLEAREX — на главную"><span className="logo-mark"><i/><i/><i/></span><span className="logo-copy"><strong>CLEAR<span>EX</span></strong><small>CRYPTO ↔ CASH</small></span></a>}
const faq=[
 ['Курс, который показывает калькулятор, окончательный?','Нет. Это ориентировочный расчёт по справочным значениям. Курс, комиссии и окончательную сумму подтверждает менеджер перед сделкой.'],
 ['Как проходит обмен?','Оставьте заявку с валютой, суммой и городом. Менеджер уточнит условия, порядок расчёта и доступность личной встречи.'],
 ['Можно купить USDT за наличные?','Да, в калькуляторе доступны оба направления: криптовалюта → наличные и наличные → криптовалюта. Условия зависят от города и суммы.'],
 ['В каких городах доступен обмен?','Укажите город в заявке. Менеджер сообщит, возможно ли проведение сделки и какие форматы доступны.'],
];
function App(){
 const [mode,setMode]=useState('sell');
 const [crypto,setCrypto]=useState('USDT');
 const [cash,setCash]=useState('EUR');
 const [amount,setAmount]=useState('1000');
 const [city,setCity]=useState('');
 const [opened,setOpened]=useState(0);
 const [fiatUsd,setFiatUsd]=useState({});
 useEffect(()=>{let alive=true;fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json').then(r=>r.ok?r.json():Promise.reject()).then(j=>{if(alive&&j.usd)setFiatUsd(j.usd)}).catch(()=>{});return()=>{alive=false}},[]);
 const source=mode==='sell'?crypto:cash;
 const target=mode==='sell'?cash:crypto;
 const value=Math.max(0,Number(amount)||0);
 const usdValue=code=> {if(code==='USD'||code==='USDT')return 1;const rate=fiatUsd[code.toLowerCase()];return rate && CURRENCIES[code].group==='cash'?1/rate:CURRENCIES[code].usd};
 const result=value*usdValue(source)/usdValue(target);
 const rate=usdValue(source)/usdValue(target);
 const tg=useMemo(()=>{
 const msg=`Здравствуйте! Хочу ${mode==='sell'?'продать':'купить'} ${crypto}. Отдаю ${amount||0} ${source}, получаю ${target}. ${city.trim()?'Город: '+city.trim()+'. ':''}Прошу подтвердить курс и условия обмена.`;
 return `${TG_URL}?text=${encodeURIComponent(msg)}`;
 },[mode,crypto,source,target,amount,city]);
 return <div id="top" className="site">
  <div className="top-ribbon"><div className="wrap ribbon-inner"><span><span className="live-dot"/> Персональный обмен криптовалют</span><span className="ribbon-right">Обслуживание по предварительному согласованию <span className="ribbon-separator">/</span> Связь 24/7</span></div></div>
  <header className="header"><div className="wrap head-inner"><Logo/><nav className="navigation"><a href="#benefits">Преимущества</a><a href="#compare">Сравнение</a><a href="#steps">Как обменять</a><a href="#locations">География</a></nav><a className="head-contact" href={TG_URL} target="_blank" rel="noopener noreferrer">Написать менеджеру <Arrow diagonal/></a></div></header>
  <main>
    <section className="hero"><div className="hero-grain" aria-hidden="true"/><div className="wrap hero-grid">
     <div className="hero-copy"><div className="hero-kicker"><span/> КРИПТОВАЛЮТА ↔ НАЛИЧНЫЕ</div><h1>Обмен USDT<br/>на <span>наличные</span><br/>без лишних<br/>сложностей<span className="punctuation">.</span></h1><p className="hero-lead">Покупайте и продавайте криптовалюту за наличные. Рассчитайте сумму прямо на сайте и согласуйте детали сделки с персональным менеджером.</p><div className="hero-guarantee"><Icon name="shield" size={22}/><span>Порядок расчёта и встреча согласовываются до обмена. Без онлайн-оплаты на сайте.</span></div><div className="hero-pills"><span>01 / Прямой контакт</span><span>02 / Личная встреча</span><span>03 / По согласованию</span></div></div>
     <div className="calculator" id="calculator"><div className="calc-upper"><div className="calc-eyebrow">КАЛЬКУЛЯТОР ОБМЕНА <span className="calc-signal"><i/> Расчёт онлайн</span></div><h2>Рассчитайте сумму</h2><p>Выберите направление и валюту</p></div>
       <div className="calc-tabs" role="group" aria-label="Направление обмена"><button className={mode==='sell'?'active':''} type="button" onClick={()=>setMode('sell')}>Продать крипту</button><button className={mode==='buy'?'active':''} type="button" onClick={()=>setMode('buy')}>Купить крипту</button></div>
       <div className="input-label"><label htmlFor="input-amount">ВЫ ОТДАЁТЕ</label><span>Укажите сумму</span></div><div className="currency-row"><input id="input-amount" aria-label="Сумма обмена" type="text" inputMode="decimal" value={amount} onChange={e=>setAmount(clampAmount(e.target.value))} placeholder="0.00"/><div className="currency-divider"/><div className="currency-select"><span className="curr-symbol">{CURRENCIES[source].symbol}</span><select aria-label="Валюта, которую отдаёте" value={source} onChange={e=>mode==='sell'?setCrypto(e.target.value):setCash(e.target.value)}>{(mode==='sell'?cryptoCodes:cashCodes).map(c=><option key={c} value={c}>{c}</option>)}</select></div></div>
       <div className="swap-holder"><div className="dash"/><button type="button" title="Поменять направление" aria-label="Поменять направление обмена" onClick={()=>setMode(m=>m==='sell'?'buy':'sell')}><Icon name="swap"/></button><div className="dash"/></div>
       <div className="input-label"><label htmlFor="result-amount">ВЫ ПОЛУЧАЕТЕ</label><span>Предварительный расчёт</span></div><div className="currency-row result-row"><output id="result-amount">{num(result,target)}</output><div className="currency-divider"/><div className="currency-select"><span className="curr-symbol">{CURRENCIES[target].symbol}</span><select aria-label="Валюта, которую получаете" value={target} onChange={e=>mode==='sell'?setCash(e.target.value):setCrypto(e.target.value)}>{(mode==='sell'?cashCodes:cryptoCodes).map(c=><option key={c} value={c}>{c}</option>)}</select></div></div>
       <div className="calc-rate"><span>ОРИЕНТИРОВОЧНЫЙ КУРС</span><strong>1 {source} ≈ {num(rate,target)} {target}</strong></div>
       <label className="city-label" htmlFor="city-name">ГОРОД ПОЛУЧЕНИЯ / ВСТРЕЧИ <span>(необязательно)</span></label><div className="city-input"><Icon name="pin" size={18}/><input id="city-name" value={city} onChange={e=>setCity(e.target.value)} placeholder="Например, Варшава"/></div>
       <a className="calc-action" href={tg} target="_blank" rel="noopener noreferrer">Создать заявку в Telegram <Arrow/></a><div className="calc-disclaimer"><Icon name="shield" size={16}/> Точный курс, доступность и условия подтверждает менеджер.</div>
     </div>
    </div><div className="hero-bottom-line wrap"><span>PRIVATE CRYPTO EXCHANGE</span><span>SCROLL TO EXPLORE ↓</span></div></section>
    <section className="facts"><div className="wrap facts-grid"><div><b>24/7</b><span>Приём обращений</span></div><div><b>2</b><span>Направления обмена</span></div><div><b>8</b><span>Валют в калькуляторе</span></div><div><b>1:1</b><span>Связь с менеджером</span></div></div></section>
    <section className="benefits-section wrap content-section" id="benefits"><div className="section-head"><div className="section-index">01 — ПРЕИМУЩЕСТВА</div><div><h2>Обмен на ваших<br/><em>условиях.</em></h2><p>Все важные детали обсуждаются до начала сделки. Никакой сложной регистрации на сайте.</p></div></div><div className="benefits-grid"><article><div className="benefit-number">01 /</div><Icon name="shield" size={35}/><h3>Согласованные условия</h3><p>Курс, сумма, порядок расчёта и время встречи подтверждаются менеджером.</p></article><article><div className="benefit-number">02 /</div><Icon name="clock" size={35}/><h3>Прямое общение</h3><p>Не нужно заполнять длинные формы — просто отправьте заявку в Telegram.</p></article><article><div className="benefit-number">03 /</div><Icon name="chat" size={35}/><h3>Персональное сопровождение</h3><p>Менеджер уточнит доступные направления и поможет согласовать обмен.</p></article></div></section>
    <section className="compare-section" id="compare"><div className="wrap"><div className="compare-intro"><div className="section-index">02 — СРАВНЕНИЕ</div><h2>Меньше действий.<br/><em>Больше ясности.</em></h2><p>Прозрачный процесс заявки вместо сложного интерфейса.</p></div><div className="comparison-table"><div className="compare-row table-head"><span>ВОПРОС</span><span>CLEAREX</span><span>САМОСТОЯТЕЛЬНЫЙ ПОИСК</span></div>{[['С чего начать','Калькулятор и одна заявка','Сравнение разных предложений'],['Уточнение курса','Напрямую у менеджера','Зависит от выбранной площадки'],['Организация встречи','По предварительному согласованию','Необходимо договариваться отдельно'],['Параметры сделки','В одной переписке','Могут быть в разных каналах']].map(([a,b,c])=><div className="compare-row" key={a}><span>{a}</span><span className="ours"><span className="check">✓</span>{b}</span><span>{c}</span></div>)}</div></div></section>
    <section className="steps-section wrap content-section" id="steps"><div className="section-head"><div className="section-index">03 — КАК ЭТО РАБОТАЕТ</div><div><h2>Четыре шага<br/><em>до обмена.</em></h2><p>От первого расчёта до согласованной сделки.</p></div></div><div className="steps-grid">{[['01','Рассчитайте','Выберите направление, валюту и сумму.'],['02','Отправьте заявку','Укажите параметры сделки и город.'],['03','Согласуйте','Обсудите курс, условия и формат встречи.'],['04','Проведите обмен','Завершите сделку в согласованном порядке.']].map(([n,h,p])=><div className="step" key={n}><div className="step-top"><strong>{n}</strong><Arrow diagonal/></div><h3>{h}</h3><p>{p}</p></div>)}</div></section>
    <section className="location-section" id="locations"><div className="wrap location-grid"><div><div className="section-index">04 — ГЕОГРАФИЯ</div><h2>Встреча там,<br/>где <em>удобно.</em></h2><p>Возможность обмена зависит от города, суммы и доступности партнёров. Укажите локацию — менеджер уточнит доступные варианты.</p><a href={TG_URL} target="_blank" rel="noopener noreferrer" className="text-button">Уточнить город <Arrow diagonal/></a></div><div className="locations-card"><div className="location-head"><Icon name="pin" size={23}/> ОБСЛУЖИВАНИЕ ПО СОГЛАСОВАНИЮ</div><div className="city-tags"><span>Варшава</span><span>Прага</span><span>Берлин</span><span>Вена</span><span>Другое направление</span></div><div className="location-foot">Города приведены как примеры для запроса, не как подтверждение наличия офиса.</div></div></div></section>
    <section className="faq-section wrap content-section" id="faq"><div className="section-head"><div className="section-index">05 — ВОПРОСЫ</div><div><h2>Всё, что нужно<br/><em>знать заранее.</em></h2></div></div><div className="faq-list">{faq.map(([q,a],i)=><div key={q} className={'faq-item '+(opened===i?'open':'')}><button type="button" aria-expanded={opened===i} onClick={()=>setOpened(opened===i?-1:i)}><span>{q}</span><b>{opened===i?'−':'+'}</b></button>{opened===i&&<p>{a}</p>}</div>)}</div></section>
    <section className="bottom-cta"><div className="wrap bottom-inner"><div><div className="section-index">CLEAREX — ПРЯМАЯ СВЯЗЬ</div><h2>Готовы обсудить<br/><em>обмен?</em></h2><p>Рассчитайте сумму, напишите менеджеру и согласуйте детали.</p></div><a href={TG_URL} target="_blank" rel="noopener noreferrer">Написать в Telegram <Arrow diagonal/></a></div></section>
  </main><footer className="footer"><div className="wrap footer-grid"><Logo/><p>© {new Date().getFullYear()} CLEAREX. Информация на сайте не является публичной офертой. Операции и условия согласовываются индивидуально.</p><a href={TG_URL} target="_blank" rel="noopener noreferrer">Telegram ↗</a></div></footer>
 </div>
}
export default App;
