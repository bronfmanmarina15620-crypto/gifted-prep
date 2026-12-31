// ---------- Parent FAQ (multilingual) ----------
import { FAQ_DATA, MANKAL_URL, PARENTS_PORTAL, getLang } from './i18n'

export function faqHtml(officialDesc: string, officialEx: string): string {
  const f = FAQ_DATA[getLang()]
  return `<h2>${f.title}</h2>
  <p class="lead">${f.lead}</p>
  <div class="faq-list">${f.items.map((item, i) => `<details class="faq"><summary><span class="faq-n">${i + 1}</span><span class="faq-q">${item.q}</span></summary><div class="faq-a">${item.a}</div></details>`).join('')}</div>
  <div class="panel faq-src"><b>${f.sourcesTitle}</b>
    <ul class="faq-ul"><li><a href="${PARENTS_PORTAL}" target="_blank" rel="noopener">${f.srcPortal}</a></li>
    <li><a href="${MANKAL_URL}" target="_blank" rel="noopener">${f.srcMankal}</a></li>
    <li><a href="${officialDesc}" target="_blank" rel="noopener">${f.srcDesc}</a></li>
    <li><a href="${officialEx}" target="_blank" rel="noopener">${f.srcExample}</a></li></ul></div>`
}
