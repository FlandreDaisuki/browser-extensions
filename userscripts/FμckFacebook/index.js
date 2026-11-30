import { $getResourceText, $style } from '../common.js';

/* cSpell:ignoreRegExp \.[\w\d]{8}\b */
/* cSpell:ignore posinset */
/* global Winkblue */
const { winkblue } = Winkblue;

/*
推薦與以下樣式一起使用，效果更佳
https://github.com/FlandreDaisuki/browser-extensions/tree/main/userscripts/F%CE%BCckFacebook/FaceBullshit.user.css
*/

const faceBullshitStylesheetText = $getResourceText('faceBullshit');
$style(faceBullshitStylesheetText
  .replace(/@-moz-document[^{]+[{]([\s\S]+)\n[}]/g, '$1')
  .replace(/(\n\s*)if[^{]+[{]([\s\S]+?)(\1[}])/g, '$2')
  .replace(/--chatroom-height: custom-chatroom-height;/g, '--chatroom-height: 92vh;'));

/* fix: Facebook 壞壞 */
winkblue.on('html._8ykn', (htmlEl) => {
  // FaceBook add following rule to disable winkblue

  // ._8ykn :not(.always-enable-animations){
  //   animation-duration:0 !important;
  //   animation-name:none !important;
  //   transition-duration:0 !important;
  //   transition-property:none !important
  // }

  htmlEl.classList.remove('_8ykn');
});

const FEED_ROOT_SELECTOR = '[role="feed"] > div, [role="article"], [aria-posinset]';

/* Feature 1: 刪掉贊助 */

// ref: https://openuserjs.org/scripts/burn/Facebook_Hide_Ads_(a.k.a._sponsored_posts)/source
/* cSpell:disable */
/* eslint-disable */
const sponsorWords = {
  'af':      ['Geborg'],
  'am':      ['የተከፈለበት ማስታወቂያ'],
  'ar':      ['إعلان مُموَّل'],
  'as':      ['পৃষ্ঠপোষকতা কৰা'],
  'ay':      ['Yatiyanaka'],
  'az':      ['Sponsor dəstəkli'],
  'be':      ['Рэклама'],
  'bg':      ['Спонсорирано'],
  'br':      ['Paeroniet'],
  'bs':      ['Sponzorirano'],
  'bn':      ['সৌজন্যে'],
  'ca':      ['Patrocinat'],
  'cb':      ['پاڵپشتیکراو'],
  'co':      ['Spunsurizatu'],
  'cs':      ['Sponzorováno'],
  'cx':      ['Giisponsoran'],
  'cy':      ['Noddwyd'],
  'da':      ['Sponsoreret'],
  'de':      ['Gesponsert'],
  'el':      ['Χορηγούμενη'],
  'en':      ['Sponsored', 'Chartered'],
  'eo':      ['Reklamo'],
  'es':      ['Publicidad', 'Patrocinado'],
  'et':      ['Sponsitud'],
  'eu':      ['Babestua'],
  'fa':      ['دارای پشتیبانی مالی'],
  'fi':      ['Sponsoroitu'],
  'fo':      ['Stuðlað'],
  'fr':      ['Commandité', 'Sponsorisé'],
  'fy':      ['Sponsore'],
  'ga':      ['Urraithe'],
  'gl':      ['Patrocinado'],
  'gn':      ['Oñepatrosinapyre'],
  'gx':      ['Χορηγούμενον'],
  'hi':      ['प्रायोजित'],
  'hu':      ['Hirdetés'],
  'id':      ['Bersponsor'],
  'it':      ['Sponsorizzata'],
  'ja':      ['広告'],
  'jv':      ['Disponsori'],
  'kk':      ['Демеушілік көрсеткен'],
  'km':      ['បានឧបត្ថម្ភ'],
  'lo':      ['ໄດ້ຮັບການສະໜັບສະໜູນ'],
  'mk':      ['Спонзорирано'],
  'ml':      ['സ്പോൺസർ ചെയ്തത്'],
  'mn':      ['Ивээн тэтгэсэн'],
  'mr':      ['प्रायोजित'],
  'ms':      ['Ditaja'],
  'ne':      ['प्रायोजित'],
  'nl':      ['Gesponsord'],
  'or':      ['ପ୍ରଯୋଜିତ'],
  'pa':      ['ਸਰਪ੍ਰਸਤੀ ਪ੍ਰਾਪਤ'],
  'pl':      ['Sponsorowane'],
  'ps':      ['تمويل شوي'],
  'pt':      ['Patrocinado'],
  'ru':      ['Реклама'],
  'sa':      ['प्रायोजितः |'],
  'si':      ['අනුග්‍රහය දක්වන ලද'],
  'so':      ['La maalgeliyey'],
  'sv':      ['Sponsrad'],
  'te':      ['స్పాన్సర్ చేసినవి'],
  'th':      ['ได้รับการสนับสนุน'],
  'tl':      ['May Sponsor'],
  'tr':      ['Sponsorlu'],
  'tz':      ['ⵉⴷⵍ'],
  'uk':      ['Реклама'],
  'ur':      ['تعاون کردہ'],
  'vi':      ['Được tài trợ'],
  'zh-Hans': ['赞助内容'],
  'zh-Hant': ['贊助']
}[document.documentElement.lang] ?? ['Sponsored', '贊助', '赞助内容'];
/* eslint-enable */
/* cSpell:enable */

const normalizeLabel = (text) => text.replace(/[\s\u034f\u200b-\u200f\u2060\ufeff]/gu, '');
const isSponsorLabel = (text) => sponsorWords.some((word) => normalizeLabel(word) === normalizeLabel(text));

const getSvgLabel = (useEl) => {
  const pending = [useEl];
  const visited = new Set();
  const texts = [];
  while (pending.length) {
    const currentEl = pending.pop();
    if (visited.has(currentEl)) { continue; }
    visited.add(currentEl);
    const href = currentEl.getAttribute('href') ?? currentEl.getAttribute('xlink:href');
    if (!href?.startsWith('#')) { continue; }
    const targetEl = document.getElementById(href.slice(1));
    if (!targetEl) { continue; }
    texts.push(targetEl.textContent);
    pending.push(...targetEl.querySelectorAll('use'));
  }
  return texts;
};

winkblue.on('svg use', (svgUseEl) => {
  const feedRootEl = svgUseEl.closest(FEED_ROOT_SELECTOR);
  if (!feedRootEl || feedRootEl.hidden) { return; }
  if (!getSvgLabel(svgUseEl).some(isSponsorLabel)) { return; }

  /* eslint-disable-next-line no-console */
  console.count('🖕📘 NO_SPONSORS');
  feedRootEl.hidden = true;
});

winkblue.on('span[id^="jsc_c"], [aria-posinset] [attributionsrc] span[aria-labelledby] > span', (sponsorEl) => {
  const sponsorElText = sponsorEl.textContent;
  const hasSponsorWord = sponsorWords.some((word) => [...word].every((ch) => sponsorElText.includes(ch)));
  if (!hasSponsorWord) { return; }

  const feedRootEl = sponsorEl.closest(FEED_ROOT_SELECTOR);
  if (!feedRootEl) { return; }

  /* eslint-disable-next-line no-console */
  console.count('🖕📘 NO_SPONSORS');
  feedRootEl.hidden = true;
});

winkblue.on('[aria-labelledby], [aria-label]', (labelEl) => {
  const feedRootEl = labelEl.closest(FEED_ROOT_SELECTOR);
  if (!feedRootEl || feedRootEl.hidden) { return; }

  const labelIds = labelEl.getAttribute('aria-labelledby')?.trim().split(/\s+/u) ?? [];
  const labels = [
    labelEl.getAttribute('aria-label') ?? '',
    labelIds.map((id) => document.getElementById(id)?.textContent ?? '').join(' '),
  ];
  if (!labels.some(isSponsorLabel)) { return; }

  /* eslint-disable-next-line no-console */
  console.count('🖕📘 NO_SPONSORS');
  feedRootEl.hidden = true;
});

/* Feature 2: 刪掉未追蹤粉專與未加入社團的推薦貼文 */

winkblue.on('[aria-posinset] h4 [role="button"]', (recommendationActionEl) => {
  const feedRootEl = recommendationActionEl.closest(FEED_ROOT_SELECTOR);
  if (!feedRootEl) { return; }

  /* eslint-disable-next-line no-console */
  console.count('🖕📘 NO_RECOMMENDATIONS');
  feedRootEl.hidden = true;
});

const recommendationActions = new Set(['追蹤', '关注', '關注', '加入', 'Follow', 'Join']);

winkblue.on('h3 [role="button"]', (recommendationActionEl) => {
  if (!recommendationActions.has(recommendationActionEl.textContent.trim())) { return; }

  const feedRootEl = recommendationActionEl.closest(FEED_ROOT_SELECTOR);
  if (!feedRootEl || feedRootEl.hidden) { return; }

  /* eslint-disable-next-line no-console */
  console.count('🖕📘 NO_RECOMMENDATIONS');
  feedRootEl.hidden = true;
});
