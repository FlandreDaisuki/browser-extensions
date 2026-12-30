# Fμck Facebook

- Normal browsers: [install Fμck Facebook](https://flandredaisuki.github.io/browser-extensions/fuck-facebook.user.js)
- <ruby>Safari<rp>(</rp><rt>Modern IE</rt><rp>)</rp></ruby> with [quoid/userscripts](https://github.com/quoid/userscripts)
  - [install Fμck Facebook for iOS](https://flandredaisuki.github.io/browser-extensions/fuck-facebook-ios.user.js)

## Features

- 移除贊助
- 移除朋友推薦
- 移除推薦貼文
- 移除 Instagram（整合 [FaceBullshit]）
- 移除視訊圈（整合 [FaceBullshit]）
- 移除左引導欄（整合 [FaceBullshit]）
- 移除右聯絡欄（整合 [FaceBullshit]）

[FaceBullshit]: https://github.com/FlandreDaisuki/stylus-usercss/blob/master/FaceBullshit/face-bullshit.user.css

https://user-images.githubusercontent.com/5981459/169662117-3934aed2-4e8f-48fe-bae0-0e1648f9d595.mp4

## Build

The build downloads [FaceBullshit] from the `master` branch of `stylus-usercss`.
It uses the same file for the desktop resource and the iOS script.

1. Push style changes to `stylus-usercss` before you run `pnpm build`.
2. Check `@version` in `dist/face-bullshit.user.css`. If GitHub returns the previous version, wait five minutes and build again.
3. Open `test.html` in Firefox to check the filters.

## CHANGELOG

v1.6.2

feat: Support Safari with [quoid/userscripts](https://github.com/quoid/userscripts)
