// Fixed discovery endpoints and article roots. Configuration cannot add arbitrary hosts.
export const NEWS_FEEDS=[
 {name:'Чемпионат',url:'https://www.championat.com/rss/news/football/',host:'championat.com',footballOnly:true},
 {name:'Спорт-Экспресс',url:'https://www.sport-express.ru/services/materials/news/se/',host:'sport-express.ru'},
 {name:'Sports.ru',url:'https://www.sports.ru/rss/all_news.xml',host:'sports.ru',footballPath:/^\/football\//},
 {name:'Soccer.ru',url:'https://www.soccer.ru/rss.xml',host:'soccer.ru',footballOnly:true}
];
export const OFFICIAL_NEWS_SOURCES=[
 {name:'РФС',url:'https://www.rfs.ru/news/index',body:'.imperavi-content p',date:'.article-cont-inner-date'},
 {name:'РПЛ',url:'https://premierliga.ru/news/rfpl/',body:'[itemprop="articleBody"]',articlePath:/^\/news\/rfpl\/[^/]+\/?$/,contentSelector:'[itemprop="articleBody"]',structured:true},
 {name:'Динамо Москва — официальный сайт',url:'https://fcdynamo.ru/news/',body:'article p'},
 {name:'Зенит — официальный сайт',url:'https://fc-zenit.ru/news/',body:'.article__content',date:'.article__date',articlePath:/^\/news\/\d{4}-\d{2}-\d{2}-[^/]+\.htm$/,contentSelector:'.article__content'},
 {name:'Локомотив — официальный сайт',url:'https://www.fclm.ru/news/',body:'.news-detail-text',links:'a.news-item[href]',articlePath:/^\/news\/n\/[^/]+\/?$/,contentSelector:'.news-detail-text'},
 {name:'ЦСКА — официальный сайт',url:'https://pfc-cska.com/ru/novosti/all/',body:'main .ui-rte p',date:'.ui-first-screen__caption time[datetime]',links:'a.ui-card-article[href]',articlePath:/^\/ru\/novosti\/vse-novosti\/[^/]+\/?$/,contentSelector:'main .ui-rte'}
];
export const ARTICLE_HOSTS=new Set([...NEWS_FEEDS.map(s=>s.host),...OFFICIAL_NEWS_SOURCES.map(s=>new URL(s.url).hostname.replace(/^www\./,''))]);
export const ARTICLE_SELECTORS={
 'sports.ru':['.news-content__structured-body-wrapper'],
 'soccer.ru':['.node.news .field-name-body'],
 ...Object.fromEntries(OFFICIAL_NEWS_SOURCES.filter(s=>s.contentSelector).map(s=>[new URL(s.url).hostname.replace(/^www\./,''),[s.contentSelector]]))
};
export function articleUrl(raw){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password&&(!u.port||u.port==='443')&&ARTICLE_HOSTS.has(u.hostname.replace(/^www\./,''))?u:null;}catch{return null;}}
export const feedDefinition=source=>NEWS_FEEDS.find(s=>s.url===source.url);
