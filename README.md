<a id="top"></a>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/billiards-game/"><picture>
    <source media="(max-width: 576px) and (prefers-color-scheme: light)" srcset="docs/look/compact-light.svg">
    <source media="(max-width: 576px)" srcset="docs/look/compact.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/look/cover-light.svg">
    <img src="docs/look/cover.svg" alt="Сукно. Бильярд, восьмёрка" width="100%">
  </picture></a>
</p>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/billiards-game/"><img src="docs/look/play.svg" alt="Играть" height="42"></a> &nbsp;
  <a href="#start"><img src="docs/look/start.svg" alt="Запуск" height="42"></a> &nbsp;
  <a href="#more"><img src="docs/look/all.svg" alt="Другие игры" height="42"></a>
</p>

<p align="center"><strong>Бильярд, восьмёрка: против компьютера или вдвоём.</strong></p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/billiards-game/actions/workflows/tests.yml"><img src="https://github.com/rnsnwk-afk/billiards-game/actions/workflows/tests.yml/badge.svg" alt="Тесты"></a>
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Canvas-ffd23f?logo=html5&logoColor=white" alt="Canvas">
  <img src="https://img.shields.io/badge/%D0%B1%D0%B5%D0%B7_%D0%B1%D0%B8%D0%B1%D0%BB%D0%B8%D0%BE%D1%82%D0%B5%D0%BA-2ea44f" alt="Без библиотек">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-lightgrey" alt="MIT"></a>
</p>

<p align="center">
  <picture><source media="(prefers-color-scheme: light)" srcset="docs/look/flow-light.svg"><img src="docs/look/flow.svg" alt="Прицелься → Выбери силу → Забей восьмёрку" width="100%"></picture>
</p>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/billiards-game/"><picture>
    <source media="(max-width: 576px)" srcset="docs/demo-phone.webp">
    <img src="docs/demo.webp" alt="Сукно: шары разлетаются после удара" width="100%">
  </picture></a>
</p>

## <a><img src="docs/look/what.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Что умеет

- **Настоящая физика.** Шар сначала скользит, потом катится. Работают накат, оттяжка и боковое вращение.
- **Три соперника** и игра вдвоём на одном телефоне.
- **Объёмные шары.** Номера крутятся вместе с шаром.
- **Прицел** показывает, куда уйдёт шар после удара.
- **Четыре цвета сукна.**

Рекорды и достижения хранятся в браузере.

## <a><img src="docs/look/keys.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Управление

| Действие | На телефоне | На компьютере |
|---|---|---|
| Прицел | вести пальцем по столу | вести мышью |
| Сила удара | тянуть полосу «Сила» и отпустить | то же мышью |
| Вращение | белый шар с точкой | щелчок по нему |
| Пауза | кнопка сверху | кнопка сверху |

## <a><img src="docs/look/how.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Как устроено

Обычные HTML, CSS и JavaScript, без сборки и библиотек. Вся графика и звуки созданы кодом.

| Файл | Что внутри |
|---|---|
| `physics.js` | качение, удары, борта, лузы |
| `rules.js` | правила восьмёрки и компьютерный игрок |
| `balls.js` | объёмные шары |
| `app.js` | стол и управление |
| `play.js` | общее для игр: кадры, искры, экраны, клавиши |
| `sound.js` | звуки |
| `kit.js` | мелочи: значки, сохранение |

<a id="start"></a>

## <a><img src="docs/look/run.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Запуск

<p align="center"><picture><source media="(prefers-color-scheme: light)" srcset="docs/look/terminal-light.svg"><img src="docs/look/terminal.svg" alt="Склонировать и запустить" width="100%"></picture></p>

```bash
git clone https://github.com/rnsnwk-afk/billiards-game.git
cd billiards-game
python3 -m http.server 8000   # открыть http://localhost:8000
```

## <a><img src="docs/look/test.svg" width="34" alt="" align="absmiddle"></a>&nbsp; Тесты

```bash
node --test   # нужен Node.js 20 или новее
```

Правила игры лежат отдельно от экрана, поэтому проверяются без браузера.

<p align="center"><img src="docs/look/line.svg" alt="" width="100%"></p>

<details>

<summary><strong>Статистика проекта</strong></summary>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/billiards-game/commits/main"><img src="https://img.shields.io/github/last-commit/rnsnwk-afk/billiards-game?style=flat&amp;color=24af9b" alt="Последний коммит"></a>
  <a href="https://github.com/rnsnwk-afk/billiards-game/stargazers"><img src="https://img.shields.io/github/stars/rnsnwk-afk/billiards-game?style=flat&amp;color=24af9b" alt="Звёзды"></a>
  <a href="https://github.com/rnsnwk-afk/billiards-game/forks"><img src="https://img.shields.io/github/forks/rnsnwk-afk/billiards-game?style=flat&amp;color=24af9b" alt="Форки"></a>
  <a href="https://github.com/rnsnwk-afk/billiards-game/issues"><img src="https://img.shields.io/github/issues/rnsnwk-afk/billiards-game?style=flat&amp;color=24af9b" alt="Открытые задачи"></a>
  <a href="https://github.com/rnsnwk-afk/billiards-game/"><img src="https://img.shields.io/github/repo-size/rnsnwk-afk/billiards-game?style=flat&amp;color=24af9b" alt="Размер репозитория"></a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/billiards-game/graphs/contributors"><picture><source media="(prefers-color-scheme: light)" srcset="docs/showcase/chart-light.svg"><img src="docs/showcase/chart.svg" alt="Языки и коммиты проекта" width="100%"></picture></a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/billiards-game/commits/main/"><picture><source media="(prefers-color-scheme: light)" srcset="docs/showcase/events-light.svg"><img src="docs/showcase/events.svg" alt="Коммиты за 30 дней" width="100%"></picture></a>
</p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk/billiards-game/commits/main/"><picture><source media="(prefers-color-scheme: light)" srcset="docs/showcase/grid-light.svg"><img src="docs/showcase/grid.svg" alt="Календарь коммитов" width="100%"></picture></a>
</p>

<p align="center">
  <sub>Графики на 23.12.2026 · <a href="docs/showcase/">Галерея оформления</a></sub>
</p>

</details>

<p align="center">
  <a href="https://rnsnwk-afk.github.io/rnsnwk-afk/?category=games#catalog">Большие игры</a> &nbsp;·&nbsp; <a href="https://github.com/rnsnwk-afk/billiards-game/discussions">Обсуждения</a> &nbsp;·&nbsp; <a href="https://github.com/rnsnwk-afk/billiards-game/releases/tag/showcase-2026.12">Скачать оформление</a>
</p>

<a id="more"></a>

<h3 align="center">Другие игры</h3>

<p align="center"><a href="https://rnsnwk-afk.github.io/platformer-game/"><img src="docs/look/tile-platformer-game.svg" width="112" alt="Лисёнок"></a> <a href="https://rnsnwk-afk.github.io/racing-game/"><img src="docs/look/tile-racing-game.svg" width="112" alt="Закат"></a> <a href="https://rnsnwk-afk.github.io/tower-defense-game/"><img src="docs/look/tile-tower-defense-game.svg" width="112" alt="Грядка"></a> <a href="https://rnsnwk-afk.github.io/space-shooter-game/"><img src="docs/look/tile-space-shooter-game.svg" width="112" alt="Рейд"></a> <a href="https://rnsnwk-afk.github.io/pinball-game/"><img src="docs/look/tile-pinball-game.svg" width="112" alt="Комета"></a> <a href="https://rnsnwk-afk.github.io/chess-game/"><img src="docs/look/tile-chess-game.svg" width="112" alt="Ферзь"></a> <a href="https://rnsnwk-afk.github.io/page-404-game/"><img src="docs/look/tile-page-404-game.svg" width="112" alt="404"></a></p>

<p align="center">
  <a href="https://github.com/rnsnwk-afk">Все проекты</a> · <a href="https://github.com/rnsnwk-afk/billiards-game/issues">Сообщить об ошибке</a> · <a href="LICENSE">Лицензия MIT</a>
</p>

<p align="center"><a href="#top"><picture><source media="(prefers-color-scheme: light)" srcset="docs/look/footer-light.svg"><img src="docs/look/footer.svg" alt="Наверх" width="100%"></picture></a></p>
