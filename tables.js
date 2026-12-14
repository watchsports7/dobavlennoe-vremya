// Таблицы и календари. Файл обновляет бот (auto/run.mjs), вручную не правьте.
window.TABLES = {
 "Россия": {
  "name": "РПЛ",
  "table": [
   {
    "n": 1,
    "team": "Динамо",
    "logo": "https://pictures.cdn.sports.ru/kF54WCnPErCRkCIE77TJq0A7by6UzXZQK9LoOuyES1E/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19kaW5hbW9fbW9zY293XzE3NDI4NDE5ODQucG5n.webp",
    "p": 17,
    "gd": "+12",
    "pts": 36
   },
   {
    "n": 2,
    "team": "Зенит",
    "logo": "https://pictures.cdn.sports.ru/fgUJGHLhJVTJj6QmWuo7XnpoIclPiXSjP3K9c12Uvh4/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi96ZW5pdF8xNzgyNTQ3NzI5LnBuZw.webp",
    "p": 17,
    "gd": "+18",
    "pts": 35
   },
   {
    "n": 3,
    "team": "Краснодар",
    "logo": "https://pictures.cdn.sports.ru/D4d-ai1q2mk2aEI8aQ4IN3y1k66-q1UB2rDG1HFZG4g/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19rcmFzbm9kYXJfMTc1MzAxNzA2Mi5wbmc.webp",
    "p": 17,
    "gd": "+8",
    "pts": 31
   },
   {
    "n": 4,
    "team": "Спартак",
    "logo": "https://pictures.cdn.sports.ru/I3tw0qkRpBrAh-1iaPEQDln_8On0cSCzocavtPfecmU/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcGFydGFrX21vc2Nvdy5wbmc.webp",
    "p": 17,
    "gd": "+14",
    "pts": 31
   },
   {
    "n": 5,
    "team": "ЦСКА",
    "logo": "https://pictures.cdn.sports.ru/rYXdNcCl_BNng3JmgA2JH5o9L2USy3XAXScAHdH2AUM/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jc2thX21vc2Nvd18xNzg0OTA2OTI5LnBuZw.webp",
    "p": 17,
    "gd": "-1",
    "pts": 26
   },
   {
    "n": 6,
    "team": "Рубин",
    "logo": "https://pictures.cdn.sports.ru/J-yZuw3z5Rer35QKjuf_1DLySI7bD_dWlAz91EGt2G0/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19ydWJpbl9rYXphbl8xNzgyNTQ3ODM0LnBuZw.webp",
    "p": 17,
    "gd": "0",
    "pts": 24
   },
   {
    "n": 7,
    "team": "Балтика",
    "logo": "https://pictures.cdn.sports.ru/1cSEkjTBE4eeUZ31_CFOVjCleDNFyM880mTory8DvlU/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19iYWx0aWthX2thbGluaW5ncmFkXzE3ODQ5MDY4MzYucG5n.webp",
    "p": 17,
    "gd": "+5",
    "pts": 24
   },
   {
    "n": 8,
    "team": "Ростов",
    "logo": "https://pictures.cdn.sports.ru/qm9muZ7xlCgS9MD718fHJT7Ij7h4T8sowk1l1l9G0ck/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19yb3N0b3YucG5n.webp",
    "p": 17,
    "gd": "+2",
    "pts": 24
   },
   {
    "n": 9,
    "team": "Крылья Советов",
    "logo": "https://pictures.cdn.sports.ru/G1x7XmCOWguEnTxeorIN9NH74-P5VYEyx7dL5WtOctM/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19rcnlsaXlhX3NvdmV0b3Zfc2FtYXJhLnBuZw.webp",
    "p": 17,
    "gd": "-3",
    "pts": 22
   },
   {
    "n": 10,
    "team": "Локомотив",
    "logo": "https://pictures.cdn.sports.ru/VCfTXlrT-I21g8IzXFxZS-2IWegxa_iLdsq32rKtlzo/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19sb2tvbW90aXZfbW9zY293XzE3NTI5MzYzMDgucG5n.webp",
    "p": 17,
    "gd": "-3",
    "pts": 18
   },
   {
    "n": 11,
    "team": "Оренбург",
    "logo": "https://pictures.cdn.sports.ru/9RVDudxlz5FfCY_DpE4z8C5ba4PWiJStnklNCnpopS0/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19vcmVuYnVyZ18xNzUxODMyMzAyLnBuZw.webp",
    "p": 17,
    "gd": "-3",
    "pts": 18
   },
   {
    "n": 12,
    "team": "Ахмат",
    "logo": "https://pictures.cdn.sports.ru/0I7kR0lbtB3Lo1MmpCM4sDcMMTGeIAkR-JaD9WKX24s/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19ha2htYXRfZ3Jvem55LnBuZw.webp",
    "p": 17,
    "gd": "-3",
    "pts": 18
   },
   {
    "n": 13,
    "team": "Родина",
    "logo": "https://pictures.cdn.sports.ru/4ziN1k3eqQHcVPJSNRrLp2rknV--M5gS30sUHk7DH10/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yb2RpbmFfbW9za3ZhXzE3ODQ2MjgzMTAucG5n.webp",
    "p": 17,
    "gd": "-10",
    "pts": 18
   },
   {
    "n": 14,
    "team": "Динамо Махачкала",
    "logo": "https://pictures.cdn.sports.ru/mEDCVzkXND7W-4ryZ7Mu--tN41QBof7ufjA3lUG8_-k/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYWtoYWNoa2FsYV8xNzgyNTQ4Mjg4LnBuZw.webp",
    "p": 17,
    "gd": "-11",
    "pts": 17
   },
   {
    "n": 15,
    "team": "Акрон",
    "logo": "https://pictures.cdn.sports.ru/2X1j9aIBzbfk7rM5wcVAS99-1yJQLG68hqIYKD9N9kM/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ha3Jvbl90b2x5YXR0aV8xNzgyNTQ3NTQ5LnBuZw.webp",
    "p": 17,
    "gd": "-13",
    "pts": 13
   },
   {
    "n": 16,
    "team": "Факел",
    "logo": "https://pictures.cdn.sports.ru/GZWkJmaGKL6jAw2VnfBjGYmm6MZa0omObIOgloId4Zc/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mYWtlbF93b3JlbmVzY2hfMTc4MjU0ODEyMC5wbmc.webp",
    "p": 17,
    "gd": "-12",
    "pts": 11
   }
  ],
  "calendar": [
   {
    "t": "2027-02-27T10:00:00Z",
    "h": "Крылья Советов",
    "a": "Локомотив",
    "hl": "https://pictures.cdn.sports.ru/-P74MHkq66-dFjDq67qV_hhyab6TSZrlCNh4Va-xjnY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19rcnlsaXlhX3NvdmV0b3Zfc2FtYXJhLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/t_M-rcJfJP7fblqgn8fXlHNLCdoM35S6OoCyarsJflQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19sb2tvbW90aXZfbW9zY293XzE3NTI5MzYzMDgucG5n.png"
   },
   {
    "t": "2027-02-27T12:15:00Z",
    "h": "Ростов",
    "a": "ЦСКА",
    "hl": "https://pictures.cdn.sports.ru/dV6t3hPiAcNZAQKUOofw3k8f_132xw5mpn_VNGitG2s/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19yb3N0b3YucG5n.png",
    "al": "https://pictures.cdn.sports.ru/sH5aAIBble0eRhjCvCXZtwtliO_uNYefuKs-v0GcLqk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jc2thX21vc2Nvd18xNzg0OTA2OTI5LnBuZw.png"
   },
   {
    "t": "2027-02-27T14:45:00Z",
    "h": "Краснодар",
    "a": "Спартак",
    "hl": "https://pictures.cdn.sports.ru/vnhtHbeFW7knQBnhmuCFcSReCP9PbQy3KkINnTJPwgg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19rcmFzbm9kYXJfMTc1MzAxNzA2Mi5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/YCaQ0Nu2kcKnt2tzwNzmk_Ex59iydsWHs8qEPy4Nvv4/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcGFydGFrX21vc2Nvdy5wbmc.png"
   },
   {
    "t": "2027-02-27T17:00:00Z",
    "h": "Динамо Махачкала",
    "a": "Оренбург",
    "hl": "https://pictures.cdn.sports.ru/hpPupfCxC3opA3dFSrF9xWmgUwEQLyevLWLkwMDs-QA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYWtoYWNoa2FsYV8xNzgyNTQ4Mjg4LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/o25g2rcWuo-ocF564-ofyVWpAKT5fzJJD2f5vsK03ZM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19vcmVuYnVyZ18xNzUxODMyMzAyLnBuZw.png"
   },
   {
    "t": "2027-02-28T12:00:00Z",
    "h": "Балтика",
    "a": "Родина",
    "hl": "https://pictures.cdn.sports.ru/VJ130Pi6zh8E82gg6LujIE1Wwk2kg6zRFFDwtAf7Leo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19iYWx0aWthX2thbGluaW5ncmFkXzE3ODQ5MDY4MzYucG5n.png",
    "al": "https://pictures.cdn.sports.ru/RGho5IQOgJk4id9FswOcSsuI1uh09BL40QeyhS64ADU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yb2RpbmFfbW9za3ZhXzE3ODQ2MjgzMTAucG5n.png"
   },
   {
    "t": "2027-02-28T14:15:00Z",
    "h": "Зенит",
    "a": "Факел",
    "hl": "https://pictures.cdn.sports.ru/d5fiKoAkQlvb7H7FpYPWdJupr1BYJ8gYBtA54AsGRpE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi96ZW5pdF8xNzgyNTQ3NzI5LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/CUwF2lfqCFKfhrMkCwqKfa-KComUCj3QlToz8D6lx7A/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mYWtlbF93b3JlbmVzY2hfMTc4MjU0ODEyMC5wbmc.png"
   },
   {
    "t": "2027-02-28T16:45:00Z",
    "h": "Динамо",
    "a": "Рубин",
    "hl": "https://pictures.cdn.sports.ru/z7ZmFyPxtGfI5soEP8RAva1QmwAT24Wk5stPF5IFF1g/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19kaW5hbW9fbW9zY293XzE3NDI4NDE5ODQucG5n.png",
    "al": "https://pictures.cdn.sports.ru/vI_iDs-WvjXEIAmTgNg-w49pt1c-zNpPNFvnbJ4Zmxs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19ydWJpbl9rYXphbl8xNzgyNTQ3ODM0LnBuZw.png"
   },
   {
    "t": "2027-03-01T16:45:00Z",
    "h": "Ахмат",
    "a": "Акрон",
    "hl": "https://pictures.cdn.sports.ru/KMgN9xobiD9FKBmiucdps6S2rHu9iRUP9wWhJldIUfU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19ha2htYXRfZ3Jvem55LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/FqiLJq3Uwqttp7QeMPkFTS6vIu49Vlqqxt1ALiPuruM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ha3Jvbl90b2x5YXR0aV8xNzgyNTQ3NTQ5LnBuZw.png"
   },
   {
    "t": "2027-03-06T16:30:00Z",
    "h": "Динамо Махачкала",
    "a": "Факел",
    "hl": "https://pictures.cdn.sports.ru/hpPupfCxC3opA3dFSrF9xWmgUwEQLyevLWLkwMDs-QA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYWtoYWNoa2FsYV8xNzgyNTQ4Mjg4LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/CUwF2lfqCFKfhrMkCwqKfa-KComUCj3QlToz8D6lx7A/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mYWtlbF93b3JlbmVzY2hfMTc4MjU0ODEyMC5wbmc.png"
   },
   {
    "t": "2027-03-07T10:00:00Z",
    "h": "Акрон",
    "a": "Спартак",
    "hl": "https://pictures.cdn.sports.ru/FqiLJq3Uwqttp7QeMPkFTS6vIu49Vlqqxt1ALiPuruM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ha3Jvbl90b2x5YXR0aV8xNzgyNTQ3NTQ5LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/YCaQ0Nu2kcKnt2tzwNzmk_Ex59iydsWHs8qEPy4Nvv4/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcGFydGFrX21vc2Nvdy5wbmc.png"
   },
   {
    "t": "2027-03-07T12:15:00Z",
    "h": "Краснодар",
    "a": "Крылья Советов",
    "hl": "https://pictures.cdn.sports.ru/vnhtHbeFW7knQBnhmuCFcSReCP9PbQy3KkINnTJPwgg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19rcmFzbm9kYXJfMTc1MzAxNzA2Mi5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/-P74MHkq66-dFjDq67qV_hhyab6TSZrlCNh4Va-xjnY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19rcnlsaXlhX3NvdmV0b3Zfc2FtYXJhLnBuZw.png"
   },
   {
    "t": "2027-03-07T14:45:00Z",
    "h": "Локомотив",
    "a": "ЦСКА",
    "hl": "https://pictures.cdn.sports.ru/t_M-rcJfJP7fblqgn8fXlHNLCdoM35S6OoCyarsJflQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19sb2tvbW90aXZfbW9zY293XzE3NTI5MzYzMDgucG5n.png",
    "al": "https://pictures.cdn.sports.ru/sH5aAIBble0eRhjCvCXZtwtliO_uNYefuKs-v0GcLqk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jc2thX21vc2Nvd18xNzg0OTA2OTI5LnBuZw.png"
   },
   {
    "t": "2027-03-07T17:00:00Z",
    "h": "Ахмат",
    "a": "Рубин",
    "hl": "https://pictures.cdn.sports.ru/KMgN9xobiD9FKBmiucdps6S2rHu9iRUP9wWhJldIUfU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19ha2htYXRfZ3Jvem55LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/vI_iDs-WvjXEIAmTgNg-w49pt1c-zNpPNFvnbJ4Zmxs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19ydWJpbl9rYXphbl8xNzgyNTQ3ODM0LnBuZw.png"
   },
   {
    "t": "2027-03-08T11:00:00Z",
    "h": "Родина",
    "a": "Динамо",
    "hl": "https://pictures.cdn.sports.ru/RGho5IQOgJk4id9FswOcSsuI1uh09BL40QeyhS64ADU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yb2RpbmFfbW9za3ZhXzE3ODQ2MjgzMTAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/z7ZmFyPxtGfI5soEP8RAva1QmwAT24Wk5stPF5IFF1g/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19kaW5hbW9fbW9zY293XzE3NDI4NDE5ODQucG5n.png"
   },
   {
    "t": "2027-03-08T13:30:00Z",
    "h": "Зенит",
    "a": "Оренбург",
    "hl": "https://pictures.cdn.sports.ru/d5fiKoAkQlvb7H7FpYPWdJupr1BYJ8gYBtA54AsGRpE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi96ZW5pdF8xNzgyNTQ3NzI5LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/o25g2rcWuo-ocF564-ofyVWpAKT5fzJJD2f5vsK03ZM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19vcmVuYnVyZ18xNzUxODMyMzAyLnBuZw.png"
   },
   {
    "t": "2027-03-08T16:00:00Z",
    "h": "Ростов",
    "a": "Балтика",
    "hl": "https://pictures.cdn.sports.ru/dV6t3hPiAcNZAQKUOofw3k8f_132xw5mpn_VNGitG2s/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19yb3N0b3YucG5n.png",
    "al": "https://pictures.cdn.sports.ru/VJ130Pi6zh8E82gg6LujIE1Wwk2kg6zRFFDwtAf7Leo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19iYWx0aWthX2thbGluaW5ncmFkXzE3ODQ5MDY4MzYucG5n.png"
   },
   {
    "t": "2027-03-12T16:00:00Z",
    "h": "Акрон",
    "a": "Динамо Махачкала",
    "hl": "https://pictures.cdn.sports.ru/FqiLJq3Uwqttp7QeMPkFTS6vIu49Vlqqxt1ALiPuruM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ha3Jvbl90b2x5YXR0aV8xNzgyNTQ3NTQ5LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/hpPupfCxC3opA3dFSrF9xWmgUwEQLyevLWLkwMDs-QA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYWtoYWNoa2FsYV8xNzgyNTQ4Mjg4LnBuZw.png"
   },
   {
    "t": "2027-03-13T10:00:00Z",
    "h": "Оренбург",
    "a": "Крылья Советов",
    "hl": "https://pictures.cdn.sports.ru/o25g2rcWuo-ocF564-ofyVWpAKT5fzJJD2f5vsK03ZM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19vcmVuYnVyZ18xNzUxODMyMzAyLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/-P74MHkq66-dFjDq67qV_hhyab6TSZrlCNh4Va-xjnY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19rcnlsaXlhX3NvdmV0b3Zfc2FtYXJhLnBuZw.png"
   },
   {
    "t": "2027-03-13T12:15:00Z",
    "h": "Факел",
    "a": "ЦСКА",
    "hl": "https://pictures.cdn.sports.ru/CUwF2lfqCFKfhrMkCwqKfa-KComUCj3QlToz8D6lx7A/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mYWtlbF93b3JlbmVzY2hfMTc4MjU0ODEyMC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/sH5aAIBble0eRhjCvCXZtwtliO_uNYefuKs-v0GcLqk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jc2thX21vc2Nvd18xNzg0OTA2OTI5LnBuZw.png"
   },
   {
    "t": "2027-03-13T14:30:00Z",
    "h": "Рубин",
    "a": "Ростов",
    "hl": "https://pictures.cdn.sports.ru/vI_iDs-WvjXEIAmTgNg-w49pt1c-zNpPNFvnbJ4Zmxs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19ydWJpbl9rYXphbl8xNzgyNTQ3ODM0LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/dV6t3hPiAcNZAQKUOofw3k8f_132xw5mpn_VNGitG2s/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19yb3N0b3YucG5n.png"
   },
   {
    "t": "2027-03-13T16:45:00Z",
    "h": "Балтика",
    "a": "Краснодар",
    "hl": "https://pictures.cdn.sports.ru/VJ130Pi6zh8E82gg6LujIE1Wwk2kg6zRFFDwtAf7Leo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19iYWx0aWthX2thbGluaW5ncmFkXzE3ODQ5MDY4MzYucG5n.png",
    "al": "https://pictures.cdn.sports.ru/vnhtHbeFW7knQBnhmuCFcSReCP9PbQy3KkINnTJPwgg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19rcmFzbm9kYXJfMTc1MzAxNzA2Mi5wbmc.png"
   },
   {
    "t": "2027-03-14T11:30:00Z",
    "h": "Родина",
    "a": "Зенит",
    "hl": "https://pictures.cdn.sports.ru/RGho5IQOgJk4id9FswOcSsuI1uh09BL40QeyhS64ADU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yb2RpbmFfbW9za3ZhXzE3ODQ2MjgzMTAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/d5fiKoAkQlvb7H7FpYPWdJupr1BYJ8gYBtA54AsGRpE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi96ZW5pdF8xNzgyNTQ3NzI5LnBuZw.png"
   },
   {
    "t": "2027-03-14T14:00:00Z",
    "h": "Динамо",
    "a": "Локомотив",
    "hl": "https://pictures.cdn.sports.ru/z7ZmFyPxtGfI5soEP8RAva1QmwAT24Wk5stPF5IFF1g/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19kaW5hbW9fbW9zY293XzE3NDI4NDE5ODQucG5n.png",
    "al": "https://pictures.cdn.sports.ru/t_M-rcJfJP7fblqgn8fXlHNLCdoM35S6OoCyarsJflQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19sb2tvbW90aXZfbW9zY293XzE3NTI5MzYzMDgucG5n.png"
   },
   {
    "t": "2027-03-14T16:30:00Z",
    "h": "Спартак",
    "a": "Ахмат",
    "hl": "https://pictures.cdn.sports.ru/YCaQ0Nu2kcKnt2tzwNzmk_Ex59iydsWHs8qEPy4Nvv4/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcGFydGFrX21vc2Nvdy5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/KMgN9xobiD9FKBmiucdps6S2rHu9iRUP9wWhJldIUfU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19ha2htYXRfZ3Jvem55LnBuZw.png"
   },
   {
    "t": "2027-03-20T10:00:00Z",
    "h": "Крылья Советов",
    "a": "Ахмат",
    "hl": "https://pictures.cdn.sports.ru/-P74MHkq66-dFjDq67qV_hhyab6TSZrlCNh4Va-xjnY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19rcnlsaXlhX3NvdmV0b3Zfc2FtYXJhLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/KMgN9xobiD9FKBmiucdps6S2rHu9iRUP9wWhJldIUfU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19ha2htYXRfZ3Jvem55LnBuZw.png"
   },
   {
    "t": "2027-03-20T12:15:00Z",
    "h": "Динамо Махачкала",
    "a": "Балтика",
    "hl": "https://pictures.cdn.sports.ru/hpPupfCxC3opA3dFSrF9xWmgUwEQLyevLWLkwMDs-QA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYWtoYWNoa2FsYV8xNzgyNTQ4Mjg4LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/VJ130Pi6zh8E82gg6LujIE1Wwk2kg6zRFFDwtAf7Leo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19iYWx0aWthX2thbGluaW5ncmFkXzE3ODQ5MDY4MzYucG5n.png"
   },
   {
    "t": "2027-03-20T14:30:00Z",
    "h": "Локомотив",
    "a": "Факел",
    "hl": "https://pictures.cdn.sports.ru/t_M-rcJfJP7fblqgn8fXlHNLCdoM35S6OoCyarsJflQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19sb2tvbW90aXZfbW9zY293XzE3NTI5MzYzMDgucG5n.png",
    "al": "https://pictures.cdn.sports.ru/CUwF2lfqCFKfhrMkCwqKfa-KComUCj3QlToz8D6lx7A/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mYWtlbF93b3JlbmVzY2hfMTc4MjU0ODEyMC5wbmc.png"
   },
   {
    "t": "2027-03-20T16:45:00Z",
    "h": "Ростов",
    "a": "Родина",
    "hl": "https://pictures.cdn.sports.ru/dV6t3hPiAcNZAQKUOofw3k8f_132xw5mpn_VNGitG2s/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19yb3N0b3YucG5n.png",
    "al": "https://pictures.cdn.sports.ru/RGho5IQOgJk4id9FswOcSsuI1uh09BL40QeyhS64ADU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yb2RpbmFfbW9za3ZhXzE3ODQ2MjgzMTAucG5n.png"
   },
   {
    "t": "2027-03-21T11:00:00Z",
    "h": "Рубин",
    "a": "Спартак",
    "hl": "https://pictures.cdn.sports.ru/vI_iDs-WvjXEIAmTgNg-w49pt1c-zNpPNFvnbJ4Zmxs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19ydWJpbl9rYXphbl8xNzgyNTQ3ODM0LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/YCaQ0Nu2kcKnt2tzwNzmk_Ex59iydsWHs8qEPy4Nvv4/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcGFydGFrX21vc2Nvdy5wbmc.png"
   },
   {
    "t": "2027-03-21T13:30:00Z",
    "h": "ЦСКА",
    "a": "Оренбург",
    "hl": "https://pictures.cdn.sports.ru/sH5aAIBble0eRhjCvCXZtwtliO_uNYefuKs-v0GcLqk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jc2thX21vc2Nvd18xNzg0OTA2OTI5LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/o25g2rcWuo-ocF564-ofyVWpAKT5fzJJD2f5vsK03ZM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19vcmVuYnVyZ18xNzUxODMyMzAyLnBuZw.png"
   }
  ],
  "url": "https://www.sports.ru/football/tournament/rfpl/"
 },
 "Англия": {
  "name": "АПЛ",
  "table": [
   {
    "n": 1,
    "team": "Арсенал",
    "logo": "https://pictures.cdn.sports.ru/tobxl6HPHbkXueUQ9Ftyvd5PLg7hVwo_kpwCtRrwK6A/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hcnNlbmFsXzE3NTkzNDQ3NzkucG5n.webp",
    "p": 15,
    "gd": "+13",
    "pts": 34
   },
   {
    "n": 2,
    "team": "Манчестер Сити",
    "logo": "https://pictures.cdn.sports.ru/wheRTralsiv3kTFBncSlUxqn44SXPNiRJFurMKguIGI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX2NpdHlfMTc1OTM0NDk0MC5wbmc.webp",
    "p": 15,
    "gd": "+10",
    "pts": 28
   },
   {
    "n": 3,
    "team": "Брайтон",
    "logo": "https://pictures.cdn.sports.ru/EqndTZ_ZqKuRqiJVKRdRgdYsh9P3Mv_PGU2M05w_bQ0/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9icmlnaHRvbl9ob3ZlX2FsYmlvbl9mY18xNzY0NzU0ODY1LnBuZw.webp",
    "p": 15,
    "gd": "+17",
    "pts": 27
   },
   {
    "n": 4,
    "team": "Ливерпуль",
    "logo": "https://pictures.cdn.sports.ru/kPWS5G5KbiRgOV6dV1FojzcikKQC0dKsM91E-7KTIbA/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saXZlcnBvb2xfMTc3OTYxMjEzNy5wbmc.webp",
    "p": 15,
    "gd": "+6",
    "pts": 26
   },
   {
    "n": 5,
    "team": "Брентфорд",
    "logo": "https://pictures.cdn.sports.ru/liRxpDsuQ8MyZdCc5gOQyBbWZmxBW_h6RyorgWastXk/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9icmVudGZvcmRfZmNfMTc2NDc1NDg1NC5wbmc.webp",
    "p": 15,
    "gd": "+15",
    "pts": 25
   },
   {
    "n": 6,
    "team": "Лидс",
    "logo": "https://pictures.cdn.sports.ru/RkXukq2TsmVGDTVIRQiDkL2SKJv22f34Ld9RcRd9jy8/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sZWVkc191bml0ZWRfMTc3OTYxMjA5Ni5wbmc.webp",
    "p": 15,
    "gd": "+7",
    "pts": 24
   },
   {
    "n": 7,
    "team": "Челси",
    "logo": "https://pictures.cdn.sports.ru/Ec6El9jdRg6RXtbtbQ8KsqasEswnWXltiijTiD0FOgY/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jaGVsc2VhXzE3NTkyNTgzNDQucG5n.webp",
    "p": 15,
    "gd": "+3",
    "pts": 23
   },
   {
    "n": 8,
    "team": "Астон Вилла",
    "logo": "https://pictures.cdn.sports.ru/ItkJvTtS5S8dXzIrreKK0AAlS9Rk7HoZefYaXTAvG3Y/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc3Rvbl92aWxsYV8xNzU4ODI5NTE2LnBuZw.webp",
    "p": 15,
    "gd": "+4",
    "pts": 22
   },
   {
    "n": 9,
    "team": "Ньюкасл",
    "logo": "https://pictures.cdn.sports.ru/hhN0ARVw3t53vg-JVg-95x6VJuKPcZAWFDuZhXaxc6k/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9uZXdjYXN0bGVfdW5pdGVkXzE3OTA4NzA4MTAucG5n.webp",
    "p": 15,
    "gd": "+1",
    "pts": 22
   },
   {
    "n": 10,
    "team": "Борнмут",
    "logo": "https://pictures.cdn.sports.ru/5Ej8OsRoNR7uoTmOicFqO4VlO6p-j52Gvk5_d_rbVSk/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hZmNfYm91cm5lbW91dGhfMTc2NDc1MDU5OS5wbmc.webp",
    "p": 15,
    "gd": "0",
    "pts": 22
   },
   {
    "n": 11,
    "team": "Халл",
    "logo": "https://pictures.cdn.sports.ru/40bqmByVpXPh_B62MheLOHb1PupcUUNVdEe-Q2VblNI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9odWxsX2NpdHlfMTc3OTYxMTc4Ny5wbmc.webp",
    "p": 14,
    "gd": "+5",
    "pts": 21
   },
   {
    "n": 12,
    "team": "Тоттенхэм",
    "logo": "https://pictures.cdn.sports.ru/iIhZHn6vbVWSX5UDA0m6Q2i0TH_WwMqY2PwjQohJu1Q/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90b3R0ZW5oYW1faG90c3B1cl8xNzg5OTkzNjk0LnBuZw.webp",
    "p": 14,
    "gd": "+3",
    "pts": 20
   },
   {
    "n": 13,
    "team": "Эвертон",
    "logo": "https://pictures.cdn.sports.ru/5j0MHuwQ8VZ0Fg-1RYILfHtW-q017qmP2HNa3NqcU4I/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ldmVydG9uX2ZjXzE3NjQ3NTA2MTQucG5n.webp",
    "p": 15,
    "gd": "-4",
    "pts": 18
   },
   {
    "n": 14,
    "team": "Ноттингем Форест",
    "logo": "https://pictures.cdn.sports.ru/jSdC_lfobPpc0Fnam381I6RZi50faACSIwkHSdQJ-3I/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ub3R0aW5naGFtX2ZvcmVzdF8xNzc5NjEyMTIzLnBuZw.webp",
    "p": 15,
    "gd": "-5",
    "pts": 15
   },
   {
    "n": 15,
    "team": "Ковентри",
    "logo": "https://pictures.cdn.sports.ru/lIBraoLcwdRs0AT5UXDw9Lp9UkQ_JYYuFgm98DDQgkc/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jb3ZlbnRyeV9jaXR5XzE3Nzk2MTE4MDQucG5n.webp",
    "p": 15,
    "gd": "-17",
    "pts": 15
   },
   {
    "n": 16,
    "team": "Фулхэм",
    "logo": "https://pictures.cdn.sports.ru/lBeTaMAn1YU0F1zdD96G2S8bVRxYlldq-yA5ZrOjuWs/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mdWxoYW1fZmNfMTc2NDc1MDU4Ni5wbmc.webp",
    "p": 15,
    "gd": "-5",
    "pts": 13
   },
   {
    "n": 17,
    "team": "Сандерленд",
    "logo": "https://pictures.cdn.sports.ru/zpHWXJ5517ur0N8v7uRXwV_Ev0JEuetks3uLFPtsB_8/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdW5kZXJsYW5kX2FmY18xNzc5NjEyMTA4LnBuZw.webp",
    "p": 15,
    "gd": "-11",
    "pts": 13
   },
   {
    "n": 18,
    "team": "Ипсвич",
    "logo": "https://pictures.cdn.sports.ru/qmeYGyLmx5dmft7E7qdJjnDS2DSpnPLllPVvSB6NF7M/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9pcHN3aWNoX3Rvd25fMTc3OTYxMTk2Ni5wbmc.webp",
    "p": 15,
    "gd": "-13",
    "pts": 12
   },
   {
    "n": 19,
    "team": "Манчестер Юнайтед",
    "logo": "https://pictures.cdn.sports.ru/wL91wFQLCZhWp6wbzKDL-M-bULJEYXvykWt9IG_7wlQ/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX3VuaXRlZF8xNzY0NzU0OTAzLnBuZw.webp",
    "p": 15,
    "gd": "-13",
    "pts": 11
   },
   {
    "n": 20,
    "team": "Кристал Пэлас",
    "logo": "https://pictures.cdn.sports.ru/livlci5FRO6NT5RZv3UxXaFwHf6jia-S1Dlqs8uTtEU/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jcnlzdGFsX3BhbGFjZV8xNzY0NzU0ODkwLnBuZw.webp",
    "p": 15,
    "gd": "-16",
    "pts": 11
   }
  ],
  "calendar": [
   {
    "t": "2026-12-14T20:00:00Z",
    "h": "Халл",
    "a": "Тоттенхэм",
    "hl": "https://pictures.cdn.sports.ru/ee5fxSqqteVrpcQIIw8Hc64p5LBvgcA1EdVuPljTjHM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9odWxsX2NpdHlfMTc3OTYxMTc4Ny5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/iW97p3PnZClxxfvP2l6z3V6zpLvsDHOJfs3Yhbax7mU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90b3R0ZW5oYW1faG90c3B1cl8xNzg5OTkzNjk0LnBuZw.png"
   },
   {
    "t": "2026-12-19T12:30:00Z",
    "h": "Брентфорд",
    "a": "Ньюкасл",
    "hl": "https://pictures.cdn.sports.ru/naHlVxOXpuSEj9QFWDqTppbEJ85oN2bqeYD45Cs_bGc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9icmVudGZvcmRfZmNfMTc2NDc1NDg1NC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/yQDzw648pclwT0WhPoAGkzUlqeArBfnhujFiKEl2Bj8/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9uZXdjYXN0bGVfdW5pdGVkXzE3OTA4NzA4MTAucG5n.png"
   },
   {
    "t": "2026-12-19T15:00:00Z",
    "h": "Борнмут",
    "a": "Ковентри",
    "hl": "https://pictures.cdn.sports.ru/Vv7t40V27gu0lbdfhu1Qj_47vpIahskczMjMi-LjPfE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hZmNfYm91cm5lbW91dGhfMTc2NDc1MDU5OS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/lpkMuocMjdyaUj1WB_3jLB0lfnAugFmRN79wrm-IU9o/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jb3ZlbnRyeV9jaXR5XzE3Nzk2MTE4MDQucG5n.png"
   },
   {
    "t": "2026-12-19T15:00:00Z",
    "h": "Лидс",
    "a": "Фулхэм",
    "hl": "https://pictures.cdn.sports.ru/UwipEGZkUhtxdbYim1KHJb8_XFb-G3BVbyn5asxxy9k/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sZWVkc191bml0ZWRfMTc3OTYxMjA5Ni5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/-Q-0IR-9D-K8Hq0ytA1YPsYW8W9YjaHBe-QAe7kUq7U/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mdWxoYW1fZmNfMTc2NDc1MDU4Ni5wbmc.png"
   },
   {
    "t": "2026-12-19T15:00:00Z",
    "h": "Манчестер Сити",
    "a": "Халл",
    "hl": "https://pictures.cdn.sports.ru/4g-cUfJdl79gp34HJ7dLZuMqwzek9s9wQAYNqRy36VE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX2NpdHlfMTc1OTM0NDk0MC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/ee5fxSqqteVrpcQIIw8Hc64p5LBvgcA1EdVuPljTjHM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9odWxsX2NpdHlfMTc3OTYxMTc4Ny5wbmc.png"
   },
   {
    "t": "2026-12-19T17:30:00Z",
    "h": "Ливерпуль",
    "a": "Тоттенхэм",
    "hl": "https://pictures.cdn.sports.ru/zBTj-FnAf3JY7ySQZ_V5dR6Rknrsu-DrsM1Od9gJVTg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saXZlcnBvb2xfMTc3OTYxMjEzNy5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/iW97p3PnZClxxfvP2l6z3V6zpLvsDHOJfs3Yhbax7mU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90b3R0ZW5oYW1faG90c3B1cl8xNzg5OTkzNjk0LnBuZw.png"
   },
   {
    "t": "2026-12-20T14:00:00Z",
    "h": "Брайтон",
    "a": "Ипсвич",
    "hl": "https://pictures.cdn.sports.ru/oVmNK4dil3otoh_if8_2aq9wzn3OX4dZU81OqBraUbw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9icmlnaHRvbl9ob3ZlX2FsYmlvbl9mY18xNzY0NzU0ODY1LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/gvIOV5nYK_mxUNcBXsTwUY4awLvFpEUPyF-Zm1b54qg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9pcHN3aWNoX3Rvd25fMTc3OTYxMTk2Ni5wbmc.png"
   },
   {
    "t": "2026-12-20T14:00:00Z",
    "h": "Ноттингем Форест",
    "a": "Эвертон",
    "hl": "https://pictures.cdn.sports.ru/qL6FotRXvb5rjSxep-guI24CtWYzkC1n3-o7RpgHeTw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ub3R0aW5naGFtX2ZvcmVzdF8xNzc5NjEyMTIzLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/CuFT6lTn9iO_llJZD4Ce57b0hsmYLK9BAXTBjoVhJ4M/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ldmVydG9uX2ZjXzE3NjQ3NTA2MTQucG5n.png"
   },
   {
    "t": "2026-12-20T14:00:00Z",
    "h": "Сандерленд",
    "a": "Кристал Пэлас",
    "hl": "https://pictures.cdn.sports.ru/aMC0TiPMIkAs9V2P_s4lit9tTpQATVz68pEtBynl7yo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdW5kZXJsYW5kX2FmY18xNzc5NjEyMTA4LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/zSljImLenJezfXXBjG8tNwf5qJwvVO7kWkqOeybCcms/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jcnlzdGFsX3BhbGFjZV8xNzY0NzU0ODkwLnBuZw.png"
   },
   {
    "t": "2026-12-20T16:30:00Z",
    "h": "Арсенал",
    "a": "Манчестер Юнайтед",
    "hl": "https://pictures.cdn.sports.ru/Ee7dAj2jR4csc31Wi2x3nUrVwzbTHLgeprZCkDUYGAA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hcnNlbmFsXzE3NTkzNDQ3NzkucG5n.png",
    "al": "https://pictures.cdn.sports.ru/SoaDWhGNvmQrxkB41h0gpfUfbXAPLh4wddNRUmBfAYI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX3VuaXRlZF8xNzY0NzU0OTAzLnBuZw.png"
   },
   {
    "t": "2026-12-21T20:00:00Z",
    "h": "Челси",
    "a": "Астон Вилла",
    "hl": "https://pictures.cdn.sports.ru/evSRwT2VGclHw-rx7-MY3ebMcrtB4jVLPYibIExwxWU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jaGVsc2VhXzE3NTkyNTgzNDQucG5n.png",
    "al": "https://pictures.cdn.sports.ru/BKnS6kmMMZNvhSplg-eLMI_4AK_wKPj5zqogUz9RNok/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc3Rvbl92aWxsYV8xNzU4ODI5NTE2LnBuZw.png"
   },
   {
    "t": "2026-12-26T12:30:00Z",
    "h": "Астон Вилла",
    "a": "Лидс",
    "hl": "https://pictures.cdn.sports.ru/BKnS6kmMMZNvhSplg-eLMI_4AK_wKPj5zqogUz9RNok/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc3Rvbl92aWxsYV8xNzU4ODI5NTE2LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/UwipEGZkUhtxdbYim1KHJb8_XFb-G3BVbyn5asxxy9k/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sZWVkc191bml0ZWRfMTc3OTYxMjA5Ni5wbmc.png"
   },
   {
    "t": "2026-12-26T15:00:00Z",
    "h": "Эвертон",
    "a": "Сандерленд",
    "hl": "https://pictures.cdn.sports.ru/CuFT6lTn9iO_llJZD4Ce57b0hsmYLK9BAXTBjoVhJ4M/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ldmVydG9uX2ZjXzE3NjQ3NTA2MTQucG5n.png",
    "al": "https://pictures.cdn.sports.ru/aMC0TiPMIkAs9V2P_s4lit9tTpQATVz68pEtBynl7yo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdW5kZXJsYW5kX2FmY18xNzc5NjEyMTA4LnBuZw.png"
   },
   {
    "t": "2026-12-26T15:00:00Z",
    "h": "Фулхэм",
    "a": "Брайтон",
    "hl": "https://pictures.cdn.sports.ru/-Q-0IR-9D-K8Hq0ytA1YPsYW8W9YjaHBe-QAe7kUq7U/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mdWxoYW1fZmNfMTc2NDc1MDU4Ni5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/oVmNK4dil3otoh_if8_2aq9wzn3OX4dZU81OqBraUbw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9icmlnaHRvbl9ob3ZlX2FsYmlvbl9mY18xNzY0NzU0ODY1LnBuZw.png"
   },
   {
    "t": "2026-12-26T15:00:00Z",
    "h": "Ипсвич",
    "a": "Брентфорд",
    "hl": "https://pictures.cdn.sports.ru/gvIOV5nYK_mxUNcBXsTwUY4awLvFpEUPyF-Zm1b54qg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9pcHN3aWNoX3Rvd25fMTc3OTYxMTk2Ni5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/naHlVxOXpuSEj9QFWDqTppbEJ85oN2bqeYD45Cs_bGc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9icmVudGZvcmRfZmNfMTc2NDc1NDg1NC5wbmc.png"
   },
   {
    "t": "2026-12-26T15:00:00Z",
    "h": "Тоттенхэм",
    "a": "Борнмут",
    "hl": "https://pictures.cdn.sports.ru/iW97p3PnZClxxfvP2l6z3V6zpLvsDHOJfs3Yhbax7mU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90b3R0ZW5oYW1faG90c3B1cl8xNzg5OTkzNjk0LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/Vv7t40V27gu0lbdfhu1Qj_47vpIahskczMjMi-LjPfE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hZmNfYm91cm5lbW91dGhfMTc2NDc1MDU5OS5wbmc.png"
   },
   {
    "t": "2026-12-26T17:30:00Z",
    "h": "Халл",
    "a": "Ливерпуль",
    "hl": "https://pictures.cdn.sports.ru/ee5fxSqqteVrpcQIIw8Hc64p5LBvgcA1EdVuPljTjHM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9odWxsX2NpdHlfMTc3OTYxMTc4Ny5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/zBTj-FnAf3JY7ySQZ_V5dR6Rknrsu-DrsM1Od9gJVTg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saXZlcnBvb2xfMTc3OTYxMjEzNy5wbmc.png"
   },
   {
    "t": "2026-12-26T20:00:00Z",
    "h": "Ньюкасл",
    "a": "Манчестер Сити",
    "hl": "https://pictures.cdn.sports.ru/yQDzw648pclwT0WhPoAGkzUlqeArBfnhujFiKEl2Bj8/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9uZXdjYXN0bGVfdW5pdGVkXzE3OTA4NzA4MTAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/4g-cUfJdl79gp34HJ7dLZuMqwzek9s9wQAYNqRy36VE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX2NpdHlfMTc1OTM0NDk0MC5wbmc.png"
   },
   {
    "t": "2026-12-27T14:00:00Z",
    "h": "Ковентри",
    "a": "Челси",
    "hl": "https://pictures.cdn.sports.ru/lpkMuocMjdyaUj1WB_3jLB0lfnAugFmRN79wrm-IU9o/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jb3ZlbnRyeV9jaXR5XzE3Nzk2MTE4MDQucG5n.png",
    "al": "https://pictures.cdn.sports.ru/evSRwT2VGclHw-rx7-MY3ebMcrtB4jVLPYibIExwxWU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jaGVsc2VhXzE3NTkyNTgzNDQucG5n.png"
   },
   {
    "t": "2026-12-27T16:30:00Z",
    "h": "Манчестер Юнайтед",
    "a": "Ноттингем Форест",
    "hl": "https://pictures.cdn.sports.ru/SoaDWhGNvmQrxkB41h0gpfUfbXAPLh4wddNRUmBfAYI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX3VuaXRlZF8xNzY0NzU0OTAzLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/qL6FotRXvb5rjSxep-guI24CtWYzkC1n3-o7RpgHeTw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ub3R0aW5naGFtX2ZvcmVzdF8xNzc5NjEyMTIzLnBuZw.png"
   },
   {
    "t": "2026-12-27T19:00:00Z",
    "h": "Кристал Пэлас",
    "a": "Арсенал",
    "hl": "https://pictures.cdn.sports.ru/zSljImLenJezfXXBjG8tNwf5qJwvVO7kWkqOeybCcms/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jcnlzdGFsX3BhbGFjZV8xNzY0NzU0ODkwLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/Ee7dAj2jR4csc31Wi2x3nUrVwzbTHLgeprZCkDUYGAA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hcnNlbmFsXzE3NTkzNDQ3NzkucG5n.png"
   },
   {
    "t": "2026-12-29T19:30:00Z",
    "h": "Халл",
    "a": "Лидс",
    "hl": "https://pictures.cdn.sports.ru/ee5fxSqqteVrpcQIIw8Hc64p5LBvgcA1EdVuPljTjHM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9odWxsX2NpdHlfMTc3OTYxMTc4Ny5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/UwipEGZkUhtxdbYim1KHJb8_XFb-G3BVbyn5asxxy9k/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sZWVkc191bml0ZWRfMTc3OTYxMjA5Ni5wbmc.png"
   },
   {
    "t": "2026-12-29T19:30:00Z",
    "h": "Тоттенхэм",
    "a": "Брайтон",
    "hl": "https://pictures.cdn.sports.ru/iW97p3PnZClxxfvP2l6z3V6zpLvsDHOJfs3Yhbax7mU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90b3R0ZW5oYW1faG90c3B1cl8xNzg5OTkzNjk0LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/oVmNK4dil3otoh_if8_2aq9wzn3OX4dZU81OqBraUbw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9icmlnaHRvbl9ob3ZlX2FsYmlvbl9mY18xNzY0NzU0ODY1LnBuZw.png"
   },
   {
    "t": "2026-12-29T20:15:00Z",
    "h": "Эвертон",
    "a": "Манчестер Сити",
    "hl": "https://pictures.cdn.sports.ru/CuFT6lTn9iO_llJZD4Ce57b0hsmYLK9BAXTBjoVhJ4M/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ldmVydG9uX2ZjXzE3NjQ3NTA2MTQucG5n.png",
    "al": "https://pictures.cdn.sports.ru/4g-cUfJdl79gp34HJ7dLZuMqwzek9s9wQAYNqRy36VE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX2NpdHlfMTc1OTM0NDk0MC5wbmc.png"
   },
   {
    "t": "2026-12-30T19:30:00Z",
    "h": "Ковентри",
    "a": "Брентфорд",
    "hl": "https://pictures.cdn.sports.ru/lpkMuocMjdyaUj1WB_3jLB0lfnAugFmRN79wrm-IU9o/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jb3ZlbnRyeV9jaXR5XzE3Nzk2MTE4MDQucG5n.png",
    "al": "https://pictures.cdn.sports.ru/naHlVxOXpuSEj9QFWDqTppbEJ85oN2bqeYD45Cs_bGc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9icmVudGZvcmRfZmNfMTc2NDc1NDg1NC5wbmc.png"
   },
   {
    "t": "2026-12-30T19:30:00Z",
    "h": "Кристал Пэлас",
    "a": "Борнмут",
    "hl": "https://pictures.cdn.sports.ru/zSljImLenJezfXXBjG8tNwf5qJwvVO7kWkqOeybCcms/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jcnlzdGFsX3BhbGFjZV8xNzY0NzU0ODkwLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/Vv7t40V27gu0lbdfhu1Qj_47vpIahskczMjMi-LjPfE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hZmNfYm91cm5lbW91dGhfMTc2NDc1MDU5OS5wbmc.png"
   },
   {
    "t": "2026-12-30T19:30:00Z",
    "h": "Фулхэм",
    "a": "Арсенал",
    "hl": "https://pictures.cdn.sports.ru/-Q-0IR-9D-K8Hq0ytA1YPsYW8W9YjaHBe-QAe7kUq7U/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mdWxoYW1fZmNfMTc2NDc1MDU4Ni5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/Ee7dAj2jR4csc31Wi2x3nUrVwzbTHLgeprZCkDUYGAA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hcnNlbmFsXzE3NTkzNDQ3NzkucG5n.png"
   },
   {
    "t": "2026-12-30T19:30:00Z",
    "h": "Манчестер Юнайтед",
    "a": "Сандерленд",
    "hl": "https://pictures.cdn.sports.ru/SoaDWhGNvmQrxkB41h0gpfUfbXAPLh4wddNRUmBfAYI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX3VuaXRlZF8xNzY0NzU0OTAzLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/aMC0TiPMIkAs9V2P_s4lit9tTpQATVz68pEtBynl7yo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdW5kZXJsYW5kX2FmY18xNzc5NjEyMTA4LnBuZw.png"
   },
   {
    "t": "2026-12-30T19:30:00Z",
    "h": "Ньюкасл",
    "a": "Ноттингем Форест",
    "hl": "https://pictures.cdn.sports.ru/yQDzw648pclwT0WhPoAGkzUlqeArBfnhujFiKEl2Bj8/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9uZXdjYXN0bGVfdW5pdGVkXzE3OTA4NzA4MTAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/qL6FotRXvb5rjSxep-guI24CtWYzkC1n3-o7RpgHeTw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ub3R0aW5naGFtX2ZvcmVzdF8xNzc5NjEyMTIzLnBuZw.png"
   },
   {
    "t": "2026-12-30T20:15:00Z",
    "h": "Астон Вилла",
    "a": "Ливерпуль",
    "hl": "https://pictures.cdn.sports.ru/BKnS6kmMMZNvhSplg-eLMI_4AK_wKPj5zqogUz9RNok/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc3Rvbl92aWxsYV8xNzU4ODI5NTE2LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/zBTj-FnAf3JY7ySQZ_V5dR6Rknrsu-DrsM1Od9gJVTg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saXZlcnBvb2xfMTc3OTYxMjEzNy5wbmc.png"
   }
  ],
  "url": "https://www.sports.ru/football/tournament/premier-league/"
 },
 "Испания": {
  "name": "Ла Лига",
  "table": [
   {
    "n": 1,
    "team": "Барселона",
    "logo": "https://pictures.cdn.sports.ru/uNUuSS-k0cK4o-8ooqqdcyAerLDjHroQTCUOVa3znwY/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXJjZWxvbmFfMTc1MTkyODMyNS5wbmc.webp",
    "p": 17,
    "gd": "+50",
    "pts": 48
   },
   {
    "n": 2,
    "team": "Реал Мадрид",
    "logo": "https://pictures.cdn.sports.ru/QXwTeWrd5e-QVt3j-YXzWrYNf2HPcHla-BeCG1pEKkI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX21hZHJpZF8xNzUxOTI5MDc0LnBuZw.webp",
    "p": 17,
    "gd": "+30",
    "pts": 40
   },
   {
    "n": 3,
    "team": "Атлетико",
    "logo": "https://pictures.cdn.sports.ru/6Wip2WRDDPl5MpQ-4TJz7urNN_ImkopNzg6lTf4lJVk/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hdGxldGljb19tYWRyaWRfMTc1MTkyODkxNi5wbmc.webp",
    "p": 17,
    "gd": "+15",
    "pts": 35
   },
   {
    "n": 4,
    "team": "Бетис",
    "logo": "https://pictures.cdn.sports.ru/Q7c6xDRbKINDhLW_yO2sNbDm4IDqMXr7j0Ut8x0lZ-g/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX2JldGlzX2JhbG9tcGllXzE3NTE5Mjg5OTgucG5n.webp",
    "p": 16,
    "gd": "+5",
    "pts": 31
   },
   {
    "n": 5,
    "team": "Севилья",
    "logo": "https://pictures.cdn.sports.ru/znYAFGRaPBGhN19ZxSq7bI6XUskYS6DD_v5jijPB5tI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zZXZpbGxhX2ZjXzE3NTE5Mjg3ODAucG5n.webp",
    "p": 16,
    "gd": "+5",
    "pts": 26
   },
   {
    "n": 6,
    "team": "Реал Сосьедад",
    "logo": "https://pictures.cdn.sports.ru/Fkg3GjLdTp6e6meWPMnhOgC1SiVvnxJryR1UnQ_XSQc/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX3NvY2llZGFkXzE3ODI4OTQzODIucG5n.webp",
    "p": 17,
    "gd": "-6",
    "pts": 25
   },
   {
    "n": 7,
    "team": "Атлетик",
    "logo": "https://pictures.cdn.sports.ru/c1jFw67A4igbm8AJLqEj6SLcE-mqBzgYALtqqDhBvpE/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hdGhsZXRpY19iaWxiYW9fMTc2NDU3NjAxMC5wbmc.webp",
    "p": 16,
    "gd": "+9",
    "pts": 24
   },
   {
    "n": 8,
    "team": "Вильярреал",
    "logo": "https://pictures.cdn.sports.ru/Z7rj8E2o_sEymGHbPSiygBjqSrGGBNlXe6ZW1cDEIWc/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92aWxsYXJyZWFsX2NmXzE3NTkzNDQ3MDEucG5n.webp",
    "p": 16,
    "gd": "+6",
    "pts": 24
   },
   {
    "n": 9,
    "team": "Алавес",
    "logo": "https://pictures.cdn.sports.ru/Z-EWcuCUkC6boReOVKYIYmgOyyhkwPaIXbuySIaEh8E/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZF9hbGF2ZXNfMTc1MTkyODE4OS5wbmc.webp",
    "p": 16,
    "gd": "+1",
    "pts": 21
   },
   {
    "n": 10,
    "team": "Расинг",
    "logo": "https://pictures.cdn.sports.ru/fTpDG_IyWBe9V2tfVx42CySLTEZ2pnUoHDzWr2ShT0E/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYWNpbmdfc2FudGFuZGVyXzE3ODI4OTQ0MDgucG5n.webp",
    "p": 16,
    "gd": "-11",
    "pts": 21
   },
   {
    "n": 11,
    "team": "Депортиво",
    "logo": "https://pictures.cdn.sports.ru/I8D6wvCVIrCZPDRBIKqLI4wtTK9SFpWVZmDwZUDLCSg/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9kZXBvcnRpdm9fbGFfY29ydW5hXzE3NTE5MzEyOTYucG5n.webp",
    "p": 16,
    "gd": "-4",
    "pts": 19
   },
   {
    "n": 12,
    "team": "Осасуна",
    "logo": "https://pictures.cdn.sports.ru/YfnWr4dRTVbwcTLPzXVduoX7nuG8yOCZBztsU0FN34M/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jYV9vc2FzdW5hXzE3NTE5MjkxMzkucG5n.webp",
    "p": 16,
    "gd": "-13",
    "pts": 19
   },
   {
    "n": 13,
    "team": "Райо Вальекано",
    "logo": "https://pictures.cdn.sports.ru/Ytn4yqWz9ZHLP3QqJlUtKlrB0P8J-jN0BzC0pnJjaOE/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYXlvX3ZhbGxlY2Fub18xNzUxOTI3OTExLnBuZw.webp",
    "p": 16,
    "gd": "-12",
    "pts": 18
   },
   {
    "n": 14,
    "team": "Эспаньол",
    "logo": "https://pictures.cdn.sports.ru/C-R5TftWEAOLWZ1ppXnW9471mCa4lm9Eu3e2eviBpmU/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9lc3BhbnlvbF9iYXJjZWxvbmFfMTc1MTkyODg1MC5wbmc.webp",
    "p": 15,
    "gd": "0",
    "pts": 17
   },
   {
    "n": 15,
    "team": "Валенсия",
    "logo": "https://pictures.cdn.sports.ru/xZbYnnvOcvLyLp8wVwqXSm0MLSHecAievT0iLOceOsU/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92YWxlbmNpYV9jZl8xNzUxOTI4NTIzLnBuZw.webp",
    "p": 16,
    "gd": "-8",
    "pts": 17
   },
   {
    "n": 16,
    "team": "Сельта",
    "logo": "https://pictures.cdn.sports.ru/DRowYy9A9421Zrb0MQHdQapEK0PalRj6uiEJVBqZGBM/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZWx0YV9kZV92aWdvXzE3NTE5Mjg1ODUucG5n.webp",
    "p": 15,
    "gd": "-5",
    "pts": 13
   },
   {
    "n": 17,
    "team": "Леванте",
    "logo": "https://pictures.cdn.sports.ru/DN5hurNl2mBYslntqJBy6zi8Z0cpkqL_dhbSFuhJBOM/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi91ZF9sZXZhbnRlXzE3ODI4OTQyNzgucG5n.webp",
    "p": 16,
    "gd": "-8",
    "pts": 13
   },
   {
    "n": 18,
    "team": "Хетафе",
    "logo": "https://pictures.cdn.sports.ru/UF5J5XkrDzmaCUgfbRatq5N5zyprdQFlMgasfj_bt-U/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9nZXRhZmVfY2ZfMTc1MTkyODYyOS5wbmc.webp",
    "p": 16,
    "gd": "-18",
    "pts": 13
   },
   {
    "n": 19,
    "team": "Эльче",
    "logo": "https://pictures.cdn.sports.ru/5-GrXktbArYOOSXH9HP8OaSHenR3krlMfPVGPcNRWmA/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9lbGNoZV9jZl8xNzgyODk0MzA3LnBuZw.webp",
    "p": 16,
    "gd": "-9",
    "pts": 12
   },
   {
    "n": 20,
    "team": "Малага",
    "logo": "https://pictures.cdn.sports.ru/nVRo3QgTXVUAbBkSaDnXLWhI9D0wcNbwhyRcXjB9PU4/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYWxhZ2FfY2ZfMTc4Mjg5NDQ2NC5wbmc.webp",
    "p": 16,
    "gd": "-27",
    "pts": 5
   }
  ],
  "calendar": [
   {
    "t": "2026-12-14T20:00:00Z",
    "h": "Эспаньол",
    "a": "Сельта",
    "hl": "https://pictures.cdn.sports.ru/kVEztTDeab6q1kUL4Kv6BM-iwFGwWtqJhaRIPewzE1U/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9lc3BhbnlvbF9iYXJjZWxvbmFfMTc1MTkyODg1MC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/L_vA7S5aArnN9pPBySh_NKVZp0X5ua6KKkdjCLiJ-zY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZWx0YV9kZV92aWdvXzE3NTE5Mjg1ODUucG5n.png"
   },
   {
    "t": "2026-12-19T13:00:00Z",
    "h": "Севилья",
    "a": "Расинг",
    "hl": "https://pictures.cdn.sports.ru/1qkzYNpno-yQMBF16RZazBZpc3E7GUMmgQxqbhO9-Vk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zZXZpbGxhX2ZjXzE3NTE5Mjg3ODAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/_P3ikl4afXi2n3uQgOz1_Ap0vy1OGZYWbMHKUSfg7Zg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYWNpbmdfc2FudGFuZGVyXzE3ODI4OTQ0MDgucG5n.png"
   },
   {
    "t": "2026-12-19T15:15:00Z",
    "h": "Валенсия",
    "a": "Эспаньол",
    "hl": "https://pictures.cdn.sports.ru/T07kxCly3_paO13LulwTkAfKbrjxd6igbcXuEhm-k7s/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92YWxlbmNpYV9jZl8xNzUxOTI4NTIzLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/kVEztTDeab6q1kUL4Kv6BM-iwFGwWtqJhaRIPewzE1U/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9lc3BhbnlvbF9iYXJjZWxvbmFfMTc1MTkyODg1MC5wbmc.png"
   },
   {
    "t": "2026-12-19T17:30:00Z",
    "h": "Осасуна",
    "a": "Вильярреал",
    "hl": "https://pictures.cdn.sports.ru/Fd2sFCCqpvKwfcLgD6us1JkHSrQSPGH3RDyojlohb_A/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jYV9vc2FzdW5hXzE3NTE5MjkxMzkucG5n.png",
    "al": "https://pictures.cdn.sports.ru/pGVIVVLBu0TseCmV1ZF0rsfbptLoYLCJh9JY4QVpHlg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92aWxsYXJyZWFsX2NmXzE3NTkzNDQ3MDEucG5n.png"
   },
   {
    "t": "2026-12-19T20:00:00Z",
    "h": "Барселона",
    "a": "Реал Сосьедад",
    "hl": "https://pictures.cdn.sports.ru/wItkjhwvP9lSj2Th7ZVlnVKam-Uj00C5Zs0Mgqi4s9Q/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXJjZWxvbmFfMTc1MTkyODMyNS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/egxyd7cUGQiez62Y9mecj2GuoYLWmV5xK_aC3bGYDvY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX3NvY2llZGFkXzE3ODI4OTQzODIucG5n.png"
   },
   {
    "t": "2026-12-20T13:00:00Z",
    "h": "Райо Вальекано",
    "a": "Малага",
    "hl": "https://pictures.cdn.sports.ru/LXVyMKWCRw_N05yYKtC1ceSJalRgLh-npcKe0qqwqkw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYXlvX3ZhbGxlY2Fub18xNzUxOTI3OTExLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/iBRDLtxa1qIm31poX5clUPYGD-iwf158JtRomhMJEwM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYWxhZ2FfY2ZfMTc4Mjg5NDQ2NC5wbmc.png"
   },
   {
    "t": "2026-12-20T15:15:00Z",
    "h": "Сельта",
    "a": "Атлетико",
    "hl": "https://pictures.cdn.sports.ru/L_vA7S5aArnN9pPBySh_NKVZp0X5ua6KKkdjCLiJ-zY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZWx0YV9kZV92aWdvXzE3NTE5Mjg1ODUucG5n.png",
    "al": "https://pictures.cdn.sports.ru/-MXZFh6Xj3bCT0JBfRkROSfbMweJXYLkdnN68tsYARM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hdGxldGljb19tYWRyaWRfMTc1MTkyODkxNi5wbmc.png"
   },
   {
    "t": "2026-12-20T17:30:00Z",
    "h": "Алавес",
    "a": "Эльче",
    "hl": "https://pictures.cdn.sports.ru/TCfDs6nc_FbW3qFZh6-StFg-f93rfCLhypHzxQbit88/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZF9hbGF2ZXNfMTc1MTkyODE4OS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/MBFp2p1uJ91zmwIC3RIPvRNol54PqefW7pDzRHVOkRI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9lbGNoZV9jZl8xNzgyODk0MzA3LnBuZw.png"
   },
   {
    "t": "2026-12-20T17:30:00Z",
    "h": "Хетафе",
    "a": "Леванте",
    "hl": "https://pictures.cdn.sports.ru/gM5tasUJRo1RSHngmyFf2SgKe52KayDIqZUXHeJYx3E/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9nZXRhZmVfY2ZfMTc1MTkyODYyOS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/fqpTFykxfT0pqg2zSZnFvcCkwaTc6nADQNuen6GhldY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi91ZF9sZXZhbnRlXzE3ODI4OTQyNzgucG5n.png"
   },
   {
    "t": "2026-12-20T20:00:00Z",
    "h": "Депортиво",
    "a": "Реал Мадрид",
    "hl": "https://pictures.cdn.sports.ru/8P2CKeFsxiBWbXdjl5_-yD6dAUicQN12oB6HoS5cyWU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9kZXBvcnRpdm9fbGFfY29ydW5hXzE3NTE5MzEyOTYucG5n.png",
    "al": "https://pictures.cdn.sports.ru/lzMdcwrbY7Qjk86DIu6DsE8aa8bsraSAW8bf9TWfkEA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX21hZHJpZF8xNzUxOTI5MDc0LnBuZw.png"
   },
   {
    "t": "2026-12-21T20:00:00Z",
    "h": "Атлетик",
    "a": "Бетис",
    "hl": "https://pictures.cdn.sports.ru/ihF3QelbFtDPT5354Rgyyk9oRbQGuLw_c5pn819X3GQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hdGhsZXRpY19iaWxiYW9fMTc2NDU3NjAxMC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/VRUWF26-Wl7wz6AliksKx98DQV1kzDg2JGAD0XoX2-k/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX2JldGlzX2JhbG9tcGllXzE3NTE5Mjg5OTgucG5n.png"
   },
   {
    "t": "2027-01-02T13:00:00Z",
    "h": "Райо Вальекано",
    "a": "Атлетико",
    "hl": "https://pictures.cdn.sports.ru/LXVyMKWCRw_N05yYKtC1ceSJalRgLh-npcKe0qqwqkw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYXlvX3ZhbGxlY2Fub18xNzUxOTI3OTExLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/-MXZFh6Xj3bCT0JBfRkROSfbMweJXYLkdnN68tsYARM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hdGxldGljb19tYWRyaWRfMTc1MTkyODkxNi5wbmc.png"
   },
   {
    "t": "2027-01-02T15:15:00Z",
    "h": "Леванте",
    "a": "Валенсия",
    "hl": "https://pictures.cdn.sports.ru/fqpTFykxfT0pqg2zSZnFvcCkwaTc6nADQNuen6GhldY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi91ZF9sZXZhbnRlXzE3ODI4OTQyNzgucG5n.png",
    "al": "https://pictures.cdn.sports.ru/T07kxCly3_paO13LulwTkAfKbrjxd6igbcXuEhm-k7s/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92YWxlbmNpYV9jZl8xNzUxOTI4NTIzLnBuZw.png"
   },
   {
    "t": "2027-01-02T17:30:00Z",
    "h": "Реал Сосьедад",
    "a": "Осасуна",
    "hl": "https://pictures.cdn.sports.ru/egxyd7cUGQiez62Y9mecj2GuoYLWmV5xK_aC3bGYDvY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX3NvY2llZGFkXzE3ODI4OTQzODIucG5n.png",
    "al": "https://pictures.cdn.sports.ru/Fd2sFCCqpvKwfcLgD6us1JkHSrQSPGH3RDyojlohb_A/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jYV9vc2FzdW5hXzE3NTE5MjkxMzkucG5n.png"
   },
   {
    "t": "2027-01-02T20:00:00Z",
    "h": "Эспаньол",
    "a": "Барселона",
    "hl": "https://pictures.cdn.sports.ru/kVEztTDeab6q1kUL4Kv6BM-iwFGwWtqJhaRIPewzE1U/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9lc3BhbnlvbF9iYXJjZWxvbmFfMTc1MTkyODg1MC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/wItkjhwvP9lSj2Th7ZVlnVKam-Uj00C5Zs0Mgqi4s9Q/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXJjZWxvbmFfMTc1MTkyODMyNS5wbmc.png"
   },
   {
    "t": "2027-01-03T13:00:00Z",
    "h": "Вильярреал",
    "a": "Севилья",
    "hl": "https://pictures.cdn.sports.ru/pGVIVVLBu0TseCmV1ZF0rsfbptLoYLCJh9JY4QVpHlg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92aWxsYXJyZWFsX2NmXzE3NTkzNDQ3MDEucG5n.png",
    "al": "https://pictures.cdn.sports.ru/1qkzYNpno-yQMBF16RZazBZpc3E7GUMmgQxqbhO9-Vk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zZXZpbGxhX2ZjXzE3NTE5Mjg3ODAucG5n.png"
   },
   {
    "t": "2027-01-03T15:15:00Z",
    "h": "Реал Мадрид",
    "a": "Хетафе",
    "hl": "https://pictures.cdn.sports.ru/lzMdcwrbY7Qjk86DIu6DsE8aa8bsraSAW8bf9TWfkEA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX21hZHJpZF8xNzUxOTI5MDc0LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/gM5tasUJRo1RSHngmyFf2SgKe52KayDIqZUXHeJYx3E/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9nZXRhZmVfY2ZfMTc1MTkyODYyOS5wbmc.png"
   },
   {
    "t": "2027-01-03T17:30:00Z",
    "h": "Малага",
    "a": "Эльче",
    "hl": "https://pictures.cdn.sports.ru/iBRDLtxa1qIm31poX5clUPYGD-iwf158JtRomhMJEwM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYWxhZ2FfY2ZfMTc4Mjg5NDQ2NC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/MBFp2p1uJ91zmwIC3RIPvRNol54PqefW7pDzRHVOkRI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9lbGNoZV9jZl8xNzgyODk0MzA3LnBuZw.png"
   },
   {
    "t": "2027-01-03T17:30:00Z",
    "h": "Расинг",
    "a": "Атлетик",
    "hl": "https://pictures.cdn.sports.ru/_P3ikl4afXi2n3uQgOz1_Ap0vy1OGZYWbMHKUSfg7Zg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYWNpbmdfc2FudGFuZGVyXzE3ODI4OTQ0MDgucG5n.png",
    "al": "https://pictures.cdn.sports.ru/ihF3QelbFtDPT5354Rgyyk9oRbQGuLw_c5pn819X3GQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hdGhsZXRpY19iaWxiYW9fMTc2NDU3NjAxMC5wbmc.png"
   },
   {
    "t": "2027-01-03T20:00:00Z",
    "h": "Сельта",
    "a": "Депортиво",
    "hl": "https://pictures.cdn.sports.ru/L_vA7S5aArnN9pPBySh_NKVZp0X5ua6KKkdjCLiJ-zY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZWx0YV9kZV92aWdvXzE3NTE5Mjg1ODUucG5n.png",
    "al": "https://pictures.cdn.sports.ru/8P2CKeFsxiBWbXdjl5_-yD6dAUicQN12oB6HoS5cyWU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9kZXBvcnRpdm9fbGFfY29ydW5hXzE3NTE5MzEyOTYucG5n.png"
   },
   {
    "t": "2027-01-04T20:00:00Z",
    "h": "Бетис",
    "a": "Алавес",
    "hl": "https://pictures.cdn.sports.ru/VRUWF26-Wl7wz6AliksKx98DQV1kzDg2JGAD0XoX2-k/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX2JldGlzX2JhbG9tcGllXzE3NTE5Mjg5OTgucG5n.png",
    "al": "https://pictures.cdn.sports.ru/TCfDs6nc_FbW3qFZh6-StFg-f93rfCLhypHzxQbit88/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZF9hbGF2ZXNfMTc1MTkyODE4OS5wbmc.png"
   },
   {
    "t": "2027-01-10T00:00:00Z",
    "h": "Алавес",
    "a": "Реал Сосьедад",
    "hl": "https://pictures.cdn.sports.ru/TCfDs6nc_FbW3qFZh6-StFg-f93rfCLhypHzxQbit88/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZF9hbGF2ZXNfMTc1MTkyODE4OS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/egxyd7cUGQiez62Y9mecj2GuoYLWmV5xK_aC3bGYDvY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX3NvY2llZGFkXzE3ODI4OTQzODIucG5n.png"
   },
   {
    "t": "2027-01-10T00:00:00Z",
    "h": "Атлетик",
    "a": "Вильярреал",
    "hl": "https://pictures.cdn.sports.ru/ihF3QelbFtDPT5354Rgyyk9oRbQGuLw_c5pn819X3GQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hdGhsZXRpY19iaWxiYW9fMTc2NDU3NjAxMC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/pGVIVVLBu0TseCmV1ZF0rsfbptLoYLCJh9JY4QVpHlg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92aWxsYXJyZWFsX2NmXzE3NTkzNDQ3MDEucG5n.png"
   },
   {
    "t": "2027-01-10T00:00:00Z",
    "h": "Атлетико",
    "a": "Расинг",
    "hl": "https://pictures.cdn.sports.ru/-MXZFh6Xj3bCT0JBfRkROSfbMweJXYLkdnN68tsYARM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hdGxldGljb19tYWRyaWRfMTc1MTkyODkxNi5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/_P3ikl4afXi2n3uQgOz1_Ap0vy1OGZYWbMHKUSfg7Zg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYWNpbmdfc2FudGFuZGVyXzE3ODI4OTQ0MDgucG5n.png"
   },
   {
    "t": "2027-01-10T00:00:00Z",
    "h": "Депортиво",
    "a": "Райо Вальекано",
    "hl": "https://pictures.cdn.sports.ru/8P2CKeFsxiBWbXdjl5_-yD6dAUicQN12oB6HoS5cyWU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9kZXBvcnRpdm9fbGFfY29ydW5hXzE3NTE5MzEyOTYucG5n.png",
    "al": "https://pictures.cdn.sports.ru/LXVyMKWCRw_N05yYKtC1ceSJalRgLh-npcKe0qqwqkw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYXlvX3ZhbGxlY2Fub18xNzUxOTI3OTExLnBuZw.png"
   },
   {
    "t": "2027-01-10T00:00:00Z",
    "h": "Эльче",
    "a": "Хетафе",
    "hl": "https://pictures.cdn.sports.ru/MBFp2p1uJ91zmwIC3RIPvRNol54PqefW7pDzRHVOkRI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9lbGNoZV9jZl8xNzgyODk0MzA3LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/gM5tasUJRo1RSHngmyFf2SgKe52KayDIqZUXHeJYx3E/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9nZXRhZmVfY2ZfMTc1MTkyODYyOS5wbmc.png"
   },
   {
    "t": "2027-01-10T00:00:00Z",
    "h": "Эспаньол",
    "a": "Бетис",
    "hl": "https://pictures.cdn.sports.ru/kVEztTDeab6q1kUL4Kv6BM-iwFGwWtqJhaRIPewzE1U/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9lc3BhbnlvbF9iYXJjZWxvbmFfMTc1MTkyODg1MC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/VRUWF26-Wl7wz6AliksKx98DQV1kzDg2JGAD0XoX2-k/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX2JldGlzX2JhbG9tcGllXzE3NTE5Mjg5OTgucG5n.png"
   },
   {
    "t": "2027-01-10T00:00:00Z",
    "h": "Осасуна",
    "a": "Барселона",
    "hl": "https://pictures.cdn.sports.ru/Fd2sFCCqpvKwfcLgD6us1JkHSrQSPGH3RDyojlohb_A/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jYV9vc2FzdW5hXzE3NTE5MjkxMzkucG5n.png",
    "al": "https://pictures.cdn.sports.ru/wItkjhwvP9lSj2Th7ZVlnVKam-Uj00C5Zs0Mgqi4s9Q/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXJjZWxvbmFfMTc1MTkyODMyNS5wbmc.png"
   },
   {
    "t": "2027-01-10T00:00:00Z",
    "h": "Реал Мадрид",
    "a": "Леванте",
    "hl": "https://pictures.cdn.sports.ru/lzMdcwrbY7Qjk86DIu6DsE8aa8bsraSAW8bf9TWfkEA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX21hZHJpZF8xNzUxOTI5MDc0LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/fqpTFykxfT0pqg2zSZnFvcCkwaTc6nADQNuen6GhldY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi91ZF9sZXZhbnRlXzE3ODI4OTQyNzgucG5n.png"
   },
   {
    "t": "2027-01-10T00:00:00Z",
    "h": "Севилья",
    "a": "Сельта",
    "hl": "https://pictures.cdn.sports.ru/1qkzYNpno-yQMBF16RZazBZpc3E7GUMmgQxqbhO9-Vk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zZXZpbGxhX2ZjXzE3NTE5Mjg3ODAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/L_vA7S5aArnN9pPBySh_NKVZp0X5ua6KKkdjCLiJ-zY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZWx0YV9kZV92aWdvXzE3NTE5Mjg1ODUucG5n.png"
   }
  ],
  "url": "https://www.sports.ru/football/tournament/la-liga/"
 },
 "Франция": {
  "name": "Лига 1",
  "table": [
   {
    "n": 1,
    "team": "ПСЖ",
    "logo": "https://pictures.cdn.sports.ru/3Bbt09KKCk0mHlEIufCqFyGSwoCw0f_E1lrv8a3V0YI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wYXJpc19zYWludF9nZXJtYWluXzE3NDgyNzI0MzIucG5n.webp",
    "p": 14,
    "gd": "+19",
    "pts": 35
   },
   {
    "n": 2,
    "team": "Марсель",
    "logo": "https://pictures.cdn.sports.ru/u_fwotMv9-u_7DL_fv8IkuNZcQl33mepHtXwPAFPIfw/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbWFyc2VpbGxlXzE3NzU4MDQzNzEucG5n.webp",
    "p": 14,
    "gd": "+11",
    "pts": 27
   },
   {
    "n": 3,
    "team": "Париж",
    "logo": "https://pictures.cdn.sports.ru/4T7IiE2hSOtESk2KIr-FMcULrPShOmR5Boq018stO6E/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wYXJpc19mY185OF8xNzgxMTc5MDE1LnBuZw.webp",
    "p": 14,
    "gd": "+8",
    "pts": 24
   },
   {
    "n": 4,
    "team": "Лион",
    "logo": "https://pictures.cdn.sports.ru/7S-yi5RrzEofvC5J_hHOHqhR65yKaIH1CsHNFeqIw1M/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbHlvbl8xNzc3ODMxNDkwLnBuZw.webp",
    "p": 14,
    "gd": "+5",
    "pts": 23
   },
   {
    "n": 5,
    "team": "Монако",
    "logo": "https://pictures.cdn.sports.ru/g2Lv_w2RNLTcLHxHIm4Mn91xvBHM7KDX7f1HXvQckdc/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc19tb25hY29fMTc4MTE3OTMxNi5wbmc.webp",
    "p": 14,
    "gd": "+3",
    "pts": 23
   },
   {
    "n": 6,
    "team": "Ренн",
    "logo": "https://pictures.cdn.sports.ru/ep4UTKxfOYaWi6_T8-2HNhNOy7zb81rquOIIOk2wOZs/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdGFkZV9yZW5uZXNfMTc3NzgzMTU2My5wbmc.webp",
    "p": 14,
    "gd": "+2",
    "pts": 23
   },
   {
    "n": 7,
    "team": "Лилль",
    "logo": "https://pictures.cdn.sports.ru/ZbvAjUPNo2KvdCmlvqKKwp01B0xK5kav6ad09CjjkEg/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saWxsZV9vc2NfMTc4MTE3OTQwNy5wbmc.webp",
    "p": 14,
    "gd": "+3",
    "pts": 22
   },
   {
    "n": 8,
    "team": "Лорьян",
    "logo": "https://pictures.cdn.sports.ru/ond150dPmDaWWy2dd5S2q7YmcA3PaV4Nxj6b7lZXUkc/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19sb3JpZW50XzE3ODExNzkwOTgucG5n.webp",
    "p": 14,
    "gd": "+3",
    "pts": 22
   },
   {
    "n": 9,
    "team": "Брест",
    "logo": "https://pictures.cdn.sports.ru/_kgK8xFw0hlLhlrACyybYYNjxpNdFgvkaQEpynhNg2w/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdGFkZV9icmVzdF8xNzgxMTc5MjYwLnBuZw.webp",
    "p": 14,
    "gd": "+6",
    "pts": 21
   },
   {
    "n": 10,
    "team": "Ланс",
    "logo": "https://pictures.cdn.sports.ru/jZRk4nl7SOmxqKNwvLqmBI0W1j5XyzA4oSnSYT4rHFk/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yY19sZW5zXzE3ODExNzkyMTgucG5n.webp",
    "p": 14,
    "gd": "+5",
    "pts": 20
   },
   {
    "n": 11,
    "team": "Ницца",
    "logo": "https://pictures.cdn.sports.ru/WdwxEEHMh-sozxvPunHxnPcVZzgbYcoIu9UjutDM5dw/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vZ2NfbmljZV8xNzgxMTc5MTQzLnBuZw.webp",
    "p": 14,
    "gd": "+3",
    "pts": 20
   },
   {
    "n": 12,
    "team": "Тулуза",
    "logo": "https://pictures.cdn.sports.ru/Xn7VsKtL6VLK97Q1XXYhR_h6w_LOhwiP2mW4QQWEyaI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90b3Vsb3VzZV9mY18xNzgxMTc5MDYzLnBuZw.webp",
    "p": 14,
    "gd": "0",
    "pts": 18
   },
   {
    "n": 13,
    "team": "Ле-Ман",
    "logo": "https://pictures.cdn.sports.ru/VyMrCJGFpFKqTcxuWOOYl4sIDunG-75n6JAYZP3xOzI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sZV9tYW5zX3VjXzcyXzE3ODExNzkyNzYucG5n.webp",
    "p": 14,
    "gd": "-7",
    "pts": 15
   },
   {
    "n": 14,
    "team": "Труа",
    "logo": "https://pictures.cdn.sports.ru/fg-RUSixSc3wTMhvVU_xbyuSnvpQxwV3HkdB1RcJVL4/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90cm95ZXNfYWNfMTc4MTE3OTAzMS5wbmc.webp",
    "p": 14,
    "gd": "-11",
    "pts": 14
   },
   {
    "n": 15,
    "team": "Страсбур",
    "logo": "https://pictures.cdn.sports.ru/g4kslEXmFZKvuTNPhnUbAlyJAIEl2qfIUcYgshejH8w/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYWNpbmdfc3RyYXNib3VyZ18xNzgxMTc5MTg4LnBuZw.webp",
    "p": 14,
    "gd": "-6",
    "pts": 13
   },
   {
    "n": 16,
    "team": "Осер",
    "logo": "https://pictures.cdn.sports.ru/Qh6g5c80EQjsD1HN-vWLxBlBqjlCWqt2Y_71qk6Kb9s/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hal9hdXhlcnJlXzE3ODExNzkyMDQucG5n.webp",
    "p": 14,
    "gd": "-13",
    "pts": 13
   },
   {
    "n": 17,
    "team": "Анже",
    "logo": "https://pictures.cdn.sports.ru/kHxSQM0BUf2c4SAJ5FE7VDghbQURRSiD8EVaiEq0UUM/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY29fYW5nZXJzXzE3ODExNzk0NDcucG5n.webp",
    "p": 14,
    "gd": "-17",
    "pts": 11
   },
   {
    "n": 18,
    "team": "Гавр",
    "logo": "https://pictures.cdn.sports.ru/oFE4hfKXfdumqKItqUQNauCE5lozUNr8T5On3iC8ebk/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hY19oYXZyZV8xNzgxMTc5Mzc0LnBuZw.webp",
    "p": 14,
    "gd": "-14",
    "pts": 8
   }
  ],
  "calendar": [
   {
    "t": "2027-01-02T16:00:00Z",
    "h": "Брест",
    "a": "Марсель",
    "hl": "https://pictures.cdn.sports.ru/vUhTn6123ILIk4lb4-QTuTRWLNH95bIivVu0WkkZT-4/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdGFkZV9icmVzdF8xNzgxMTc5MjYwLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/XVFIcV7KySaXcP4QiPgtWkxINB177S4i1RayUMBFjxI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbWFyc2VpbGxlXzE3NzU4MDQzNzEucG5n.png"
   },
   {
    "t": "2027-01-02T20:00:00Z",
    "h": "Лорьян",
    "a": "Осер",
    "hl": "https://pictures.cdn.sports.ru/rKncZ1YRmGprLla6mYemqRROI0Cj6k5r_y46c3-34IE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19sb3JpZW50XzE3ODExNzkwOTgucG5n.png",
    "al": "https://pictures.cdn.sports.ru/Y5EBF6ihLA7Wuc5DsupBI0xkIXcCFou_CuiqkAGy658/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hal9hdXhlcnJlXzE3ODExNzkyMDQucG5n.png"
   },
   {
    "t": "2027-01-02T20:00:00Z",
    "h": "Монако",
    "a": "Ницца",
    "hl": "https://pictures.cdn.sports.ru/rh0nSxQWL3RVNJTMA8bzbOQ085zkNbX3uMwkoxR5YoQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc19tb25hY29fMTc4MTE3OTMxNi5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/FyQHtSbnJPujsOEIculAL97MpsNHjbwfH5FeBwawTtA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vZ2NfbmljZV8xNzgxMTc5MTQzLnBuZw.png"
   },
   {
    "t": "2027-01-02T20:00:00Z",
    "h": "Тулуза",
    "a": "Анже",
    "hl": "https://pictures.cdn.sports.ru/cZ7oPnTqEyeE93v72Bp78c41LLVdhIBSt91XOk3GVwo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90b3Vsb3VzZV9mY18xNzgxMTc5MDYzLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/rnuUMonRovHvUYAfPPhY3lfmFTVTD8Bu_dPEU7qmJSo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY29fYW5nZXJzXzE3ODExNzk0NDcucG5n.png"
   },
   {
    "t": "2027-01-02T20:00:00Z",
    "h": "Труа",
    "a": "Ренн",
    "hl": "https://pictures.cdn.sports.ru/nTcKxb7mU4EfCMqGAdF904DvD-nfihwAvbC6FSJbM3M/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90cm95ZXNfYWNfMTc4MTE3OTAzMS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/AhOqiSFjxDkWHhMLsISqZfQqGV9RvWW2Gs2pknsj8GI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdGFkZV9yZW5uZXNfMTc3NzgzMTU2My5wbmc.png"
   },
   {
    "t": "2027-01-03T14:00:00Z",
    "h": "Ле-Ман",
    "a": "Лион",
    "hl": "https://pictures.cdn.sports.ru/kiku2pQ2daWQ1OToaLzULk7IXjKMP2enswfoG1YT3XI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sZV9tYW5zX3VjXzcyXzE3ODExNzkyNzYucG5n.png",
    "al": "https://pictures.cdn.sports.ru/vKk34o_0eCIlJuBdBMjC6MmYZ6bNwQNwkzEgvZ4-Mrk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbHlvbl8xNzc3ODMxNDkwLnBuZw.png"
   },
   {
    "t": "2027-01-03T16:15:00Z",
    "h": "Лилль",
    "a": "Страсбур",
    "hl": "https://pictures.cdn.sports.ru/mHAYbVDZPVqV29-7rdoBEPSHu04XI0UU6ok9XVl-pas/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saWxsZV9vc2NfMTc4MTE3OTQwNy5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/i4br5RZppGKEND61KK2d7Eb8A3uNjXdhrvgR9KWoLr0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYWNpbmdfc3RyYXNib3VyZ18xNzgxMTc5MTg4LnBuZw.png"
   },
   {
    "t": "2027-01-03T16:15:00Z",
    "h": "Париж",
    "a": "Гавр",
    "hl": "https://pictures.cdn.sports.ru/eFsyShhe9t0QG_7AnBoah8Lw9u6jeRFnz49Eh0wnxZ4/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wYXJpc19mY185OF8xNzgxMTc5MDE1LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/L-IHVuKvxVBxejYnKbTHHg01dI8CIMXinsBOFu6A_OQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hY19oYXZyZV8xNzgxMTc5Mzc0LnBuZw.png"
   },
   {
    "t": "2027-01-03T19:45:00Z",
    "h": "Ланс",
    "a": "ПСЖ",
    "hl": "https://pictures.cdn.sports.ru/rJKQDSvo_tpHKG7n8om3EK_5l1A1devbJOlpWhHAGxc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yY19sZW5zXzE3ODExNzkyMTgucG5n.png",
    "al": "https://pictures.cdn.sports.ru/ug4ZZ3lXt2BeRZotIxGF0o2iZDvjJLVtM4GQecl7HIQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wYXJpc19zYWludF9nZXJtYWluXzE3NDgyNzI0MzIucG5n.png"
   },
   {
    "t": "2027-01-15T19:45:00Z",
    "h": "Марсель",
    "a": "Лилль",
    "hl": "https://pictures.cdn.sports.ru/XVFIcV7KySaXcP4QiPgtWkxINB177S4i1RayUMBFjxI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbWFyc2VpbGxlXzE3NzU4MDQzNzEucG5n.png",
    "al": "https://pictures.cdn.sports.ru/mHAYbVDZPVqV29-7rdoBEPSHu04XI0UU6ok9XVl-pas/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saWxsZV9vc2NfMTc4MTE3OTQwNy5wbmc.png"
   },
   {
    "t": "2027-01-16T16:15:00Z",
    "h": "Анже",
    "a": "ПСЖ",
    "hl": "https://pictures.cdn.sports.ru/rnuUMonRovHvUYAfPPhY3lfmFTVTD8Bu_dPEU7qmJSo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY29fYW5nZXJzXzE3ODExNzk0NDcucG5n.png",
    "al": "https://pictures.cdn.sports.ru/ug4ZZ3lXt2BeRZotIxGF0o2iZDvjJLVtM4GQecl7HIQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wYXJpc19zYWludF9nZXJtYWluXzE3NDgyNzI0MzIucG5n.png"
   },
   {
    "t": "2027-01-16T19:45:00Z",
    "h": "Осер",
    "a": "Труа",
    "hl": "https://pictures.cdn.sports.ru/Y5EBF6ihLA7Wuc5DsupBI0xkIXcCFou_CuiqkAGy658/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hal9hdXhlcnJlXzE3ODExNzkyMDQucG5n.png",
    "al": "https://pictures.cdn.sports.ru/nTcKxb7mU4EfCMqGAdF904DvD-nfihwAvbC6FSJbM3M/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90cm95ZXNfYWNfMTc4MTE3OTAzMS5wbmc.png"
   },
   {
    "t": "2027-01-16T19:45:00Z",
    "h": "Ницца",
    "a": "Гавр",
    "hl": "https://pictures.cdn.sports.ru/FyQHtSbnJPujsOEIculAL97MpsNHjbwfH5FeBwawTtA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vZ2NfbmljZV8xNzgxMTc5MTQzLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/L-IHVuKvxVBxejYnKbTHHg01dI8CIMXinsBOFu6A_OQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hY19oYXZyZV8xNzgxMTc5Mzc0LnBuZw.png"
   },
   {
    "t": "2027-01-16T19:45:00Z",
    "h": "Ренн",
    "a": "Ланс",
    "hl": "https://pictures.cdn.sports.ru/AhOqiSFjxDkWHhMLsISqZfQqGV9RvWW2Gs2pknsj8GI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdGFkZV9yZW5uZXNfMTc3NzgzMTU2My5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/rJKQDSvo_tpHKG7n8om3EK_5l1A1devbJOlpWhHAGxc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yY19sZW5zXzE3ODExNzkyMTgucG5n.png"
   },
   {
    "t": "2027-01-16T19:45:00Z",
    "h": "Страсбур",
    "a": "Ле-Ман",
    "hl": "https://pictures.cdn.sports.ru/i4br5RZppGKEND61KK2d7Eb8A3uNjXdhrvgR9KWoLr0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYWNpbmdfc3RyYXNib3VyZ18xNzgxMTc5MTg4LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/kiku2pQ2daWQ1OToaLzULk7IXjKMP2enswfoG1YT3XI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sZV9tYW5zX3VjXzcyXzE3ODExNzkyNzYucG5n.png"
   },
   {
    "t": "2027-01-17T14:00:00Z",
    "h": "Париж",
    "a": "Тулуза",
    "hl": "https://pictures.cdn.sports.ru/eFsyShhe9t0QG_7AnBoah8Lw9u6jeRFnz49Eh0wnxZ4/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wYXJpc19mY185OF8xNzgxMTc5MDE1LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/cZ7oPnTqEyeE93v72Bp78c41LLVdhIBSt91XOk3GVwo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90b3Vsb3VzZV9mY18xNzgxMTc5MDYzLnBuZw.png"
   },
   {
    "t": "2027-01-17T16:15:00Z",
    "h": "Монако",
    "a": "Брест",
    "hl": "https://pictures.cdn.sports.ru/rh0nSxQWL3RVNJTMA8bzbOQ085zkNbX3uMwkoxR5YoQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc19tb25hY29fMTc4MTE3OTMxNi5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/vUhTn6123ILIk4lb4-QTuTRWLNH95bIivVu0WkkZT-4/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdGFkZV9icmVzdF8xNzgxMTc5MjYwLnBuZw.png"
   },
   {
    "t": "2027-01-17T19:45:00Z",
    "h": "Лион",
    "a": "Лорьян",
    "hl": "https://pictures.cdn.sports.ru/vKk34o_0eCIlJuBdBMjC6MmYZ6bNwQNwkzEgvZ4-Mrk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbHlvbl8xNzc3ODMxNDkwLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/rKncZ1YRmGprLla6mYemqRROI0Cj6k5r_y46c3-34IE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19sb3JpZW50XzE3ODExNzkwOTgucG5n.png"
   },
   {
    "t": "2027-01-22T19:45:00Z",
    "h": "Труа",
    "a": "Монако",
    "hl": "https://pictures.cdn.sports.ru/nTcKxb7mU4EfCMqGAdF904DvD-nfihwAvbC6FSJbM3M/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90cm95ZXNfYWNfMTc4MTE3OTAzMS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/rh0nSxQWL3RVNJTMA8bzbOQ085zkNbX3uMwkoxR5YoQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc19tb25hY29fMTc4MTE3OTMxNi5wbmc.png"
   },
   {
    "t": "2027-01-23T16:15:00Z",
    "h": "Лилль",
    "a": "Париж",
    "hl": "https://pictures.cdn.sports.ru/mHAYbVDZPVqV29-7rdoBEPSHu04XI0UU6ok9XVl-pas/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saWxsZV9vc2NfMTc4MTE3OTQwNy5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/eFsyShhe9t0QG_7AnBoah8Lw9u6jeRFnz49Eh0wnxZ4/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wYXJpc19mY185OF8xNzgxMTc5MDE1LnBuZw.png"
   },
   {
    "t": "2027-01-23T19:45:00Z",
    "h": "Ле-Ман",
    "a": "Анже",
    "hl": "https://pictures.cdn.sports.ru/kiku2pQ2daWQ1OToaLzULk7IXjKMP2enswfoG1YT3XI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sZV9tYW5zX3VjXzcyXzE3ODExNzkyNzYucG5n.png",
    "al": "https://pictures.cdn.sports.ru/rnuUMonRovHvUYAfPPhY3lfmFTVTD8Bu_dPEU7qmJSo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY29fYW5nZXJzXzE3ODExNzk0NDcucG5n.png"
   },
   {
    "t": "2027-01-23T19:45:00Z",
    "h": "Ланс",
    "a": "Брест",
    "hl": "https://pictures.cdn.sports.ru/rJKQDSvo_tpHKG7n8om3EK_5l1A1devbJOlpWhHAGxc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yY19sZW5zXzE3ODExNzkyMTgucG5n.png",
    "al": "https://pictures.cdn.sports.ru/vUhTn6123ILIk4lb4-QTuTRWLNH95bIivVu0WkkZT-4/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdGFkZV9icmVzdF8xNzgxMTc5MjYwLnBuZw.png"
   },
   {
    "t": "2027-01-23T19:45:00Z",
    "h": "ПСЖ",
    "a": "Осер",
    "hl": "https://pictures.cdn.sports.ru/ug4ZZ3lXt2BeRZotIxGF0o2iZDvjJLVtM4GQecl7HIQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wYXJpc19zYWludF9nZXJtYWluXzE3NDgyNzI0MzIucG5n.png",
    "al": "https://pictures.cdn.sports.ru/Y5EBF6ihLA7Wuc5DsupBI0xkIXcCFou_CuiqkAGy658/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hal9hdXhlcnJlXzE3ODExNzkyMDQucG5n.png"
   },
   {
    "t": "2027-01-23T19:45:00Z",
    "h": "Тулуза",
    "a": "Ницца",
    "hl": "https://pictures.cdn.sports.ru/cZ7oPnTqEyeE93v72Bp78c41LLVdhIBSt91XOk3GVwo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi90b3Vsb3VzZV9mY18xNzgxMTc5MDYzLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/FyQHtSbnJPujsOEIculAL97MpsNHjbwfH5FeBwawTtA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vZ2NfbmljZV8xNzgxMTc5MTQzLnBuZw.png"
   },
   {
    "t": "2027-01-24T14:00:00Z",
    "h": "Гавр",
    "a": "Ренн",
    "hl": "https://pictures.cdn.sports.ru/L-IHVuKvxVBxejYnKbTHHg01dI8CIMXinsBOFu6A_OQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hY19oYXZyZV8xNzgxMTc5Mzc0LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/AhOqiSFjxDkWHhMLsISqZfQqGV9RvWW2Gs2pknsj8GI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdGFkZV9yZW5uZXNfMTc3NzgzMTU2My5wbmc.png"
   },
   {
    "t": "2027-01-24T16:15:00Z",
    "h": "Лорьян",
    "a": "Марсель",
    "hl": "https://pictures.cdn.sports.ru/rKncZ1YRmGprLla6mYemqRROI0Cj6k5r_y46c3-34IE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19sb3JpZW50XzE3ODExNzkwOTgucG5n.png",
    "al": "https://pictures.cdn.sports.ru/XVFIcV7KySaXcP4QiPgtWkxINB177S4i1RayUMBFjxI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbWFyc2VpbGxlXzE3NzU4MDQzNzEucG5n.png"
   },
   {
    "t": "2027-01-24T19:45:00Z",
    "h": "Страсбур",
    "a": "Лион",
    "hl": "https://pictures.cdn.sports.ru/i4br5RZppGKEND61KK2d7Eb8A3uNjXdhrvgR9KWoLr0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYWNpbmdfc3RyYXNib3VyZ18xNzgxMTc5MTg4LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/vKk34o_0eCIlJuBdBMjC6MmYZ6bNwQNwkzEgvZ4-Mrk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbHlvbl8xNzc3ODMxNDkwLnBuZw.png"
   },
   {
    "t": "2027-01-29T19:45:00Z",
    "h": "Брест",
    "a": "Страсбур",
    "hl": "https://pictures.cdn.sports.ru/vUhTn6123ILIk4lb4-QTuTRWLNH95bIivVu0WkkZT-4/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdGFkZV9icmVzdF8xNzgxMTc5MjYwLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/i4br5RZppGKEND61KK2d7Eb8A3uNjXdhrvgR9KWoLr0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYWNpbmdfc3RyYXNib3VyZ18xNzgxMTc5MTg4LnBuZw.png"
   },
   {
    "t": "2027-01-30T16:15:00Z",
    "h": "Монако",
    "a": "ПСЖ",
    "hl": "https://pictures.cdn.sports.ru/rh0nSxQWL3RVNJTMA8bzbOQ085zkNbX3uMwkoxR5YoQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc19tb25hY29fMTc4MTE3OTMxNi5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/ug4ZZ3lXt2BeRZotIxGF0o2iZDvjJLVtM4GQecl7HIQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wYXJpc19zYWludF9nZXJtYWluXzE3NDgyNzI0MzIucG5n.png"
   },
   {
    "t": "2027-01-30T19:45:00Z",
    "h": "Анже",
    "a": "Гавр",
    "hl": "https://pictures.cdn.sports.ru/rnuUMonRovHvUYAfPPhY3lfmFTVTD8Bu_dPEU7qmJSo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY29fYW5nZXJzXzE3ODExNzk0NDcucG5n.png",
    "al": "https://pictures.cdn.sports.ru/L-IHVuKvxVBxejYnKbTHHg01dI8CIMXinsBOFu6A_OQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hY19oYXZyZV8xNzgxMTc5Mzc0LnBuZw.png"
   }
  ],
  "url": "https://www.sports.ru/football/tournament/ligue-1/"
 },
 "Германия": {
  "name": "Бундеслига",
  "table": [
   {
    "n": 1,
    "team": "Боруссия Д",
    "logo": "https://pictures.cdn.sports.ru/b5HqXVk02UJvnfwnHZGdkjjFq12ANmRL_Hki8xLOeSY/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ib3J1c3NpYV9kb3J0bXVuZF8xNzgzMTgzNjU5LnBuZw.webp",
    "p": 13,
    "gd": "+12",
    "pts": 30
   },
   {
    "n": 2,
    "team": "Байер",
    "logo": "https://pictures.cdn.sports.ru/Hos329w7SELVgVyy57pp7og7jULWetF-jq7L0X300pw/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcl9sZXZlcmt1c2VuXzE3NTkzNDUwMTAucG5n.webp",
    "p": 13,
    "gd": "+13",
    "pts": 28
   },
   {
    "n": 3,
    "team": "Фрайбург",
    "logo": "https://pictures.cdn.sports.ru/BFC0HVzemV7oko9eVMChm7OLMsXBsu7st4PjppcdV-c/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY19mcmVpYnVyZy5wbmc.webp",
    "p": 13,
    "gd": "+14",
    "pts": 27
   },
   {
    "n": 4,
    "team": "Бавария",
    "logo": "https://pictures.cdn.sports.ru/r1hHuUU_ptbs_UpjvauLibmsTEWFNFkDf2ywrcuo8Ss/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcm5fbXVuaWNoXzE3NTkyNTgxODIucG5n.webp",
    "p": 13,
    "gd": "+19",
    "pts": 26
   },
   {
    "n": 5,
    "team": "РБ Лейпциг",
    "logo": "https://pictures.cdn.sports.ru/EHU2LHjzf_e-sm3vEvLR72O2aKQWaKoA115N4fbbSok/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYl9sZWlwemlnLnBuZw.webp",
    "p": 13,
    "gd": "+13",
    "pts": 22
   },
   {
    "n": 6,
    "team": "Айнтрахт Ф",
    "logo": "https://pictures.cdn.sports.ru/5ZF9DAXLZGgXT9Dtk5LFUvLV7MV89FGUc2FMCm3qwwk/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9laW50cmFjaHRfZnJhbmtmdXJ0XzE3NTkyNTgyNzAucG5n.webp",
    "p": 13,
    "gd": "-3",
    "pts": 20
   },
   {
    "n": 7,
    "team": "Вердер",
    "logo": "https://pictures.cdn.sports.ru/rt9HTqYgywlUB2yhqubdXE24dIfOb7zVQeyzKcdoARY/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi93ZXJkZXJfYnJlbWVuLnBuZw.webp",
    "p": 13,
    "gd": "+2",
    "pts": 19
   },
   {
    "n": 8,
    "team": "Эльферсберг",
    "logo": "https://pictures.cdn.sports.ru/JS25BSy5n56eNu1Zqe0316zKQNWknxCU8ViqyQFbD3c/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcHZnZ19lbHZlcnNiZXJnXzA3XzE3ODMxODM0MTAucG5n.webp",
    "p": 13,
    "gd": "-1",
    "pts": 19
   },
   {
    "n": 9,
    "team": "Аугсбург",
    "logo": "https://pictures.cdn.sports.ru/HiU4Fw8qP8YizDjo_yOmvRl8IoUcdvIf2WUMnoYpdS8/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19hdWdzYnVyZ18xNzgzMTgzNDk3LnBuZw.webp",
    "p": 13,
    "gd": "+6",
    "pts": 18
   },
   {
    "n": 10,
    "team": "Штутгарт",
    "logo": "https://pictures.cdn.sports.ru/HpQTYip1MK6ZEvqB0aZN-PBb50CO8nyeUP1TK2i0Np0/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92ZmJfc3R1dHRnYXJ0XzE3ODA5MjIxNjkucG5n.webp",
    "p": 13,
    "gd": "-2",
    "pts": 17
   },
   {
    "n": 11,
    "team": "Кельн",
    "logo": "https://pictures.cdn.sports.ru/uks2fcuJdXwrzCZ6WH0JfqmO0nHxE3mdwwuE5q1NYSg/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xX2ZjX2NvbG9nbmVfMTc4MDkyMjE0MC5wbmc.webp",
    "p": 13,
    "gd": "+2",
    "pts": 16
   },
   {
    "n": 12,
    "team": "Майнц",
    "logo": "https://pictures.cdn.sports.ru/KBwSopfpr6r8L9aKKxFEIPOLupeJiJyj36aRTstpVBE/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xX2Zzdl9tYWluel8wNS5wbmc.webp",
    "p": 13,
    "gd": "-3",
    "pts": 16
   },
   {
    "n": 13,
    "team": "Хоффенхайм",
    "logo": "https://pictures.cdn.sports.ru/PsxsPJ4h5SkgD_yUhIInHxPenkhBXyibqOZHSA5vUNg/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xODk5X2hvZmZlbmhlaW1fMTc4MzE4MzQyNi5wbmc.webp",
    "p": 13,
    "gd": "-4",
    "pts": 16
   },
   {
    "n": 14,
    "team": "Гамбург",
    "logo": "https://pictures.cdn.sports.ru/Za5ArXlXRNVikK9rrns0HKoBtymmVwILMsFOKAo89YY/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9oYW1idXJnZXJfc3ZfMTc4MzE4MzU4NC5wbmc.webp",
    "p": 13,
    "gd": "-15",
    "pts": 16
   },
   {
    "n": 15,
    "team": "Падерборн",
    "logo": "https://pictures.cdn.sports.ru/4h6Jji2zfl0IT_KuBbdBck8rlNErQp1eCo0lek-y9yA/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY19wYWRlcmJvcm5fMDdfMTc4MzE4MzQ3OS5wbmc.webp",
    "p": 13,
    "gd": "-4",
    "pts": 13
   },
   {
    "n": 16,
    "team": "Шальке",
    "logo": "https://pictures.cdn.sports.ru/YHCy2jn72KJBt4A3FFefnpf92oohRTIgeG2SfFP4ox8/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19zY2hhbGtlXzA0LnBuZw.webp",
    "p": 13,
    "gd": "-12",
    "pts": 10
   },
   {
    "n": 17,
    "team": "Унион Берлин",
    "logo": "https://pictures.cdn.sports.ru/_SbuIlWwsYCR5tyUb9UNBujGWNT6mBc8sGR5U7Fj3qw/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY191bmlvbl9iZXJsaW5fMTc4MzE4MzQ1MS5wbmc.webp",
    "p": 13,
    "gd": "-21",
    "pts": 7
   },
   {
    "n": 18,
    "team": "Боруссия М",
    "logo": "https://pictures.cdn.sports.ru/AOTC6V8Qm1erD8kt0ahxjdsGXiov4WDSAUGCyPTimRc/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tb25jaGVuZ2xhZGJhY2gucG5n.webp",
    "p": 13,
    "gd": "-16",
    "pts": 6
   }
  ],
  "calendar": [
   {
    "t": "2026-12-18T19:30:00Z",
    "h": "Бавария",
    "a": "Вердер",
    "hl": "https://pictures.cdn.sports.ru/yYUskeMF9uEvTU4RXWI6nx4ETz9Bvs7t1tX9FMBIE0s/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcm5fbXVuaWNoXzE3NTkyNTgxODIucG5n.png",
    "al": "https://pictures.cdn.sports.ru/KiDFG4__Cbbjs7HEwok_c0NLdR9CvblfOadiFH2GzAk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi93ZXJkZXJfYnJlbWVuLnBuZw.png"
   },
   {
    "t": "2026-12-19T14:30:00Z",
    "h": "Байер",
    "a": "Айнтрахт Ф",
    "hl": "https://pictures.cdn.sports.ru/F5l-Jmr7-9MqezsGpMauGMcIHLSvody5LKSBJFqfTJk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcl9sZXZlcmt1c2VuXzE3NTkzNDUwMTAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/HlTC_Om5i1uzqztx6EhK04zYXXjJEh9n_wPPSroKR3A/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9laW50cmFjaHRfZnJhbmtmdXJ0XzE3NTkyNTgyNzAucG5n.png"
   },
   {
    "t": "2026-12-19T14:30:00Z",
    "h": "Аугсбург",
    "a": "Падерборн",
    "hl": "https://pictures.cdn.sports.ru/8guaK54K7DhgwEcUpn61YY0errPsasBeTwehuwQbAJQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19hdWdzYnVyZ18xNzgzMTgzNDk3LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/Ii1q5rk1FDTO72mIbpEGqgx8mb6GtbAz4lHFIPDptZo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY19wYWRlcmJvcm5fMDdfMTc4MzE4MzQ3OS5wbmc.png"
   },
   {
    "t": "2026-12-19T14:30:00Z",
    "h": "Майнц",
    "a": "Кельн",
    "hl": "https://pictures.cdn.sports.ru/0jzi3luMdjsQrW-NOh4JKifk1JtQ66LNKNjRauLyULc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xX2Zzdl9tYWluel8wNS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/hwb2x0zJzxLeLM5-usjsaphjRGUVsoiWBi0EDEdR48o/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xX2ZjX2NvbG9nbmVfMTc4MDkyMjE0MC5wbmc.png"
   },
   {
    "t": "2026-12-19T14:30:00Z",
    "h": "Эльферсберг",
    "a": "Гамбург",
    "hl": "https://pictures.cdn.sports.ru/9RfuXQ3SDxcmqDDibVfv2PyV-AXtG23eDwyDQavwDiI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcHZnZ19lbHZlcnNiZXJnXzA3XzE3ODMxODM0MTAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/0X_-hUTlwp5NgaAb_Qt3uIS-PRIWNxoPGbkuIjdw5hg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9oYW1idXJnZXJfc3ZfMTc4MzE4MzU4NC5wbmc.png"
   },
   {
    "t": "2026-12-19T17:30:00Z",
    "h": "РБ Лейпциг",
    "a": "Боруссия Д",
    "hl": "https://pictures.cdn.sports.ru/1A6I5_wOhl1DsMTKRvQAWPmTRjn6m02KK2M14Zyojw8/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYl9sZWlwemlnLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/7vJQ7-2eBbcbDzp6pWTwp-9aU8HSq7ljyBtDuMhXO34/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ib3J1c3NpYV9kb3J0bXVuZF8xNzgzMTgzNjU5LnBuZw.png"
   },
   {
    "t": "2026-12-20T14:30:00Z",
    "h": "Фрайбург",
    "a": "Штутгарт",
    "hl": "https://pictures.cdn.sports.ru/9COpDeukD_zeZNanCnnFffbI5uWnonNmR3V-JMeIXPE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY19mcmVpYnVyZy5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/4adLHdI8VJ8CXdI7zJlfHNjGJQyf2YS38nZj3_XVvzI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92ZmJfc3R1dHRnYXJ0XzE3ODA5MjIxNjkucG5n.png"
   },
   {
    "t": "2026-12-20T16:30:00Z",
    "h": "Унион Берлин",
    "a": "Хоффенхайм",
    "hl": "https://pictures.cdn.sports.ru/EuMrJ-TMtSMG35NTuwRyhpyGY4rJMdP17sBiO4omYqY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY191bmlvbl9iZXJsaW5fMTc4MzE4MzQ1MS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/GLoQoy7ZgCULLwZs3GQoiGHo3jxKdyRuo9mRc_9O1W0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xODk5X2hvZmZlbmhlaW1fMTc4MzE4MzQyNi5wbmc.png"
   },
   {
    "t": "2026-12-20T18:30:00Z",
    "h": "Шальке",
    "a": "Боруссия М",
    "hl": "https://pictures.cdn.sports.ru/MNJkwcAYlKNAsRb-DyMNOtw2RJjqG1_eZv_0MjjqowU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19zY2hhbGtlXzA0LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/KzCpD8vHEA05mPjIu_2XRC8rUAE8eAoL1Cj4thuyeaE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tb25jaGVuZ2xhZGJhY2gucG5n.png"
   },
   {
    "t": "2027-01-08T19:30:00Z",
    "h": "Боруссия Д",
    "a": "Майнц",
    "hl": "https://pictures.cdn.sports.ru/7vJQ7-2eBbcbDzp6pWTwp-9aU8HSq7ljyBtDuMhXO34/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ib3J1c3NpYV9kb3J0bXVuZF8xNzgzMTgzNjU5LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/0jzi3luMdjsQrW-NOh4JKifk1JtQ66LNKNjRauLyULc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xX2Zzdl9tYWluel8wNS5wbmc.png"
   },
   {
    "t": "2027-01-09T14:30:00Z",
    "h": "Штутгарт",
    "a": "Аугсбург",
    "hl": "https://pictures.cdn.sports.ru/4adLHdI8VJ8CXdI7zJlfHNjGJQyf2YS38nZj3_XVvzI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92ZmJfc3R1dHRnYXJ0XzE3ODA5MjIxNjkucG5n.png",
    "al": "https://pictures.cdn.sports.ru/8guaK54K7DhgwEcUpn61YY0errPsasBeTwehuwQbAJQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19hdWdzYnVyZ18xNzgzMTgzNDk3LnBuZw.png"
   },
   {
    "t": "2027-01-09T14:30:00Z",
    "h": "Хоффенхайм",
    "a": "Эльферсберг",
    "hl": "https://pictures.cdn.sports.ru/GLoQoy7ZgCULLwZs3GQoiGHo3jxKdyRuo9mRc_9O1W0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xODk5X2hvZmZlbmhlaW1fMTc4MzE4MzQyNi5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/9RfuXQ3SDxcmqDDibVfv2PyV-AXtG23eDwyDQavwDiI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcHZnZ19lbHZlcnNiZXJnXzA3XzE3ODMxODM0MTAucG5n.png"
   },
   {
    "t": "2027-01-09T14:30:00Z",
    "h": "Айнтрахт Ф",
    "a": "Шальке",
    "hl": "https://pictures.cdn.sports.ru/HlTC_Om5i1uzqztx6EhK04zYXXjJEh9n_wPPSroKR3A/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9laW50cmFjaHRfZnJhbmtmdXJ0XzE3NTkyNTgyNzAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/MNJkwcAYlKNAsRb-DyMNOtw2RJjqG1_eZv_0MjjqowU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19zY2hhbGtlXzA0LnBuZw.png"
   },
   {
    "t": "2027-01-09T14:30:00Z",
    "h": "Кельн",
    "a": "Фрайбург",
    "hl": "https://pictures.cdn.sports.ru/hwb2x0zJzxLeLM5-usjsaphjRGUVsoiWBi0EDEdR48o/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xX2ZjX2NvbG9nbmVfMTc4MDkyMjE0MC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/9COpDeukD_zeZNanCnnFffbI5uWnonNmR3V-JMeIXPE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY19mcmVpYnVyZy5wbmc.png"
   },
   {
    "t": "2027-01-09T14:30:00Z",
    "h": "Падерборн",
    "a": "РБ Лейпциг",
    "hl": "https://pictures.cdn.sports.ru/Ii1q5rk1FDTO72mIbpEGqgx8mb6GtbAz4lHFIPDptZo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY19wYWRlcmJvcm5fMDdfMTc4MzE4MzQ3OS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/1A6I5_wOhl1DsMTKRvQAWPmTRjn6m02KK2M14Zyojw8/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYl9sZWlwemlnLnBuZw.png"
   },
   {
    "t": "2027-01-09T17:30:00Z",
    "h": "Боруссия М",
    "a": "Бавария",
    "hl": "https://pictures.cdn.sports.ru/KzCpD8vHEA05mPjIu_2XRC8rUAE8eAoL1Cj4thuyeaE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tb25jaGVuZ2xhZGJhY2gucG5n.png",
    "al": "https://pictures.cdn.sports.ru/yYUskeMF9uEvTU4RXWI6nx4ETz9Bvs7t1tX9FMBIE0s/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcm5fbXVuaWNoXzE3NTkyNTgxODIucG5n.png"
   },
   {
    "t": "2027-01-10T14:30:00Z",
    "h": "Вердер",
    "a": "Унион Берлин",
    "hl": "https://pictures.cdn.sports.ru/KiDFG4__Cbbjs7HEwok_c0NLdR9CvblfOadiFH2GzAk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi93ZXJkZXJfYnJlbWVuLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/EuMrJ-TMtSMG35NTuwRyhpyGY4rJMdP17sBiO4omYqY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY191bmlvbl9iZXJsaW5fMTc4MzE4MzQ1MS5wbmc.png"
   },
   {
    "t": "2027-01-10T16:30:00Z",
    "h": "Гамбург",
    "a": "Байер",
    "hl": "https://pictures.cdn.sports.ru/0X_-hUTlwp5NgaAb_Qt3uIS-PRIWNxoPGbkuIjdw5hg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9oYW1idXJnZXJfc3ZfMTc4MzE4MzU4NC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/F5l-Jmr7-9MqezsGpMauGMcIHLSvody5LKSBJFqfTJk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcl9sZXZlcmt1c2VuXzE3NTkzNDUwMTAucG5n.png"
   },
   {
    "t": "2027-01-12T17:30:00Z",
    "h": "РБ Лейпциг",
    "a": "Штутгарт",
    "hl": "https://pictures.cdn.sports.ru/1A6I5_wOhl1DsMTKRvQAWPmTRjn6m02KK2M14Zyojw8/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYl9sZWlwemlnLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/4adLHdI8VJ8CXdI7zJlfHNjGJQyf2YS38nZj3_XVvzI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92ZmJfc3R1dHRnYXJ0XzE3ODA5MjIxNjkucG5n.png"
   },
   {
    "t": "2027-01-12T19:30:00Z",
    "h": "Аугсбург",
    "a": "Боруссия М",
    "hl": "https://pictures.cdn.sports.ru/8guaK54K7DhgwEcUpn61YY0errPsasBeTwehuwQbAJQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19hdWdzYnVyZ18xNzgzMTgzNDk3LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/KzCpD8vHEA05mPjIu_2XRC8rUAE8eAoL1Cj4thuyeaE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tb25jaGVuZ2xhZGJhY2gucG5n.png"
   },
   {
    "t": "2027-01-12T19:30:00Z",
    "h": "Майнц",
    "a": "Хоффенхайм",
    "hl": "https://pictures.cdn.sports.ru/0jzi3luMdjsQrW-NOh4JKifk1JtQ66LNKNjRauLyULc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xX2Zzdl9tYWluel8wNS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/GLoQoy7ZgCULLwZs3GQoiGHo3jxKdyRuo9mRc_9O1W0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xODk5X2hvZmZlbmhlaW1fMTc4MzE4MzQyNi5wbmc.png"
   },
   {
    "t": "2027-01-12T19:30:00Z",
    "h": "Кельн",
    "a": "Боруссия Д",
    "hl": "https://pictures.cdn.sports.ru/hwb2x0zJzxLeLM5-usjsaphjRGUVsoiWBi0EDEdR48o/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xX2ZjX2NvbG9nbmVfMTc4MDkyMjE0MC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/7vJQ7-2eBbcbDzp6pWTwp-9aU8HSq7ljyBtDuMhXO34/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ib3J1c3NpYV9kb3J0bXVuZF8xNzgzMTgzNjU5LnBuZw.png"
   },
   {
    "t": "2027-01-13T17:30:00Z",
    "h": "Эльферсберг",
    "a": "Айнтрахт Ф",
    "hl": "https://pictures.cdn.sports.ru/9RfuXQ3SDxcmqDDibVfv2PyV-AXtG23eDwyDQavwDiI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcHZnZ19lbHZlcnNiZXJnXzA3XzE3ODMxODM0MTAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/HlTC_Om5i1uzqztx6EhK04zYXXjJEh9n_wPPSroKR3A/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9laW50cmFjaHRfZnJhbmtmdXJ0XzE3NTkyNTgyNzAucG5n.png"
   },
   {
    "t": "2027-01-13T19:30:00Z",
    "h": "Бавария",
    "a": "Байер",
    "hl": "https://pictures.cdn.sports.ru/yYUskeMF9uEvTU4RXWI6nx4ETz9Bvs7t1tX9FMBIE0s/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcm5fbXVuaWNoXzE3NTkyNTgxODIucG5n.png",
    "al": "https://pictures.cdn.sports.ru/F5l-Jmr7-9MqezsGpMauGMcIHLSvody5LKSBJFqfTJk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcl9sZXZlcmt1c2VuXzE3NTkzNDUwMTAucG5n.png"
   },
   {
    "t": "2027-01-13T19:30:00Z",
    "h": "Фрайбург",
    "a": "Гамбург",
    "hl": "https://pictures.cdn.sports.ru/9COpDeukD_zeZNanCnnFffbI5uWnonNmR3V-JMeIXPE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY19mcmVpYnVyZy5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/0X_-hUTlwp5NgaAb_Qt3uIS-PRIWNxoPGbkuIjdw5hg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9oYW1idXJnZXJfc3ZfMTc4MzE4MzU4NC5wbmc.png"
   },
   {
    "t": "2027-01-13T19:30:00Z",
    "h": "Унион Берлин",
    "a": "Падерборн",
    "hl": "https://pictures.cdn.sports.ru/EuMrJ-TMtSMG35NTuwRyhpyGY4rJMdP17sBiO4omYqY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY191bmlvbl9iZXJsaW5fMTc4MzE4MzQ1MS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/Ii1q5rk1FDTO72mIbpEGqgx8mb6GtbAz4lHFIPDptZo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY19wYWRlcmJvcm5fMDdfMTc4MzE4MzQ3OS5wbmc.png"
   },
   {
    "t": "2027-01-14T19:30:00Z",
    "h": "Шальке",
    "a": "Вердер",
    "hl": "https://pictures.cdn.sports.ru/MNJkwcAYlKNAsRb-DyMNOtw2RJjqG1_eZv_0MjjqowU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19zY2hhbGtlXzA0LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/KiDFG4__Cbbjs7HEwok_c0NLdR9CvblfOadiFH2GzAk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi93ZXJkZXJfYnJlbWVuLnBuZw.png"
   },
   {
    "t": "2027-01-15T19:30:00Z",
    "h": "Штутгарт",
    "a": "Майнц",
    "hl": "https://pictures.cdn.sports.ru/4adLHdI8VJ8CXdI7zJlfHNjGJQyf2YS38nZj3_XVvzI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92ZmJfc3R1dHRnYXJ0XzE3ODA5MjIxNjkucG5n.png",
    "al": "https://pictures.cdn.sports.ru/0jzi3luMdjsQrW-NOh4JKifk1JtQ66LNKNjRauLyULc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xX2Zzdl9tYWluel8wNS5wbmc.png"
   },
   {
    "t": "2027-01-16T14:30:00Z",
    "h": "Боруссия Д",
    "a": "Фрайбург",
    "hl": "https://pictures.cdn.sports.ru/7vJQ7-2eBbcbDzp6pWTwp-9aU8HSq7ljyBtDuMhXO34/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ib3J1c3NpYV9kb3J0bXVuZF8xNzgzMTgzNjU5LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/9COpDeukD_zeZNanCnnFffbI5uWnonNmR3V-JMeIXPE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY19mcmVpYnVyZy5wbmc.png"
   },
   {
    "t": "2027-01-16T14:30:00Z",
    "h": "Хоффенхайм",
    "a": "РБ Лейпциг",
    "hl": "https://pictures.cdn.sports.ru/GLoQoy7ZgCULLwZs3GQoiGHo3jxKdyRuo9mRc_9O1W0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xODk5X2hvZmZlbmhlaW1fMTc4MzE4MzQyNi5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/1A6I5_wOhl1DsMTKRvQAWPmTRjn6m02KK2M14Zyojw8/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYl9sZWlwemlnLnBuZw.png"
   }
  ],
  "url": "https://www.sports.ru/football/tournament/bundesliga/"
 },
 "Лига чемпионов": {
  "name": "Лига чемпионов",
  "table": [
   {
    "n": 1,
    "team": "Реал Мадрид",
    "logo": "https://pictures.cdn.sports.ru/QXwTeWrd5e-QVt3j-YXzWrYNf2HPcHla-BeCG1pEKkI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX21hZHJpZF8xNzUxOTI5MDc0LnBuZw.webp",
    "p": 6,
    "gd": "+12",
    "pts": 18
   },
   {
    "n": 2,
    "team": "Барселона",
    "logo": "https://pictures.cdn.sports.ru/uNUuSS-k0cK4o-8ooqqdcyAerLDjHroQTCUOVa3znwY/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXJjZWxvbmFfMTc1MTkyODMyNS5wbmc.webp",
    "p": 6,
    "gd": "+12",
    "pts": 15
   },
   {
    "n": 3,
    "team": "ПСЖ",
    "logo": "https://pictures.cdn.sports.ru/3Bbt09KKCk0mHlEIufCqFyGSwoCw0f_E1lrv8a3V0YI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wYXJpc19zYWludF9nZXJtYWluXzE3NDgyNzI0MzIucG5n.webp",
    "p": 6,
    "gd": "+15",
    "pts": 14
   },
   {
    "n": 4,
    "team": "Комо",
    "logo": "https://pictures.cdn.sports.ru/jWMSMrPiZt7unrGVc1ozNtveQu27QLIQNAIec_XH6vI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jb21vX2NhbGNpb18xNzUxODE0NDMzLnBuZw.webp",
    "p": 6,
    "gd": "+14",
    "pts": 13
   },
   {
    "n": 5,
    "team": "Бетис",
    "logo": "https://pictures.cdn.sports.ru/Q7c6xDRbKINDhLW_yO2sNbDm4IDqMXr7j0Ut8x0lZ-g/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX2JldGlzX2JhbG9tcGllXzE3NTE5Mjg5OTgucG5n.webp",
    "p": 6,
    "gd": "+4",
    "pts": 13
   },
   {
    "n": 6,
    "team": "Боруссия Д",
    "logo": "https://pictures.cdn.sports.ru/b5HqXVk02UJvnfwnHZGdkjjFq12ANmRL_Hki8xLOeSY/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ib3J1c3NpYV9kb3J0bXVuZF8xNzgzMTgzNjU5LnBuZw.webp",
    "p": 6,
    "gd": "+3",
    "pts": 13
   },
   {
    "n": 7,
    "team": "Ливерпуль",
    "logo": "https://pictures.cdn.sports.ru/kPWS5G5KbiRgOV6dV1FojzcikKQC0dKsM91E-7KTIbA/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saXZlcnBvb2xfMTc3OTYxMjEzNy5wbmc.webp",
    "p": 6,
    "gd": "+6",
    "pts": 12
   },
   {
    "n": 8,
    "team": "Спортинг",
    "logo": "https://pictures.cdn.sports.ru/1FLzzcy3c9D-DssHB7LuFUx6cajSstobOv7TdpdB68Q/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcG9ydGluZ19jcF8xNzgzMzMyNTU3LnBuZw.webp",
    "p": 6,
    "gd": "+4",
    "pts": 11
   },
   {
    "n": 9,
    "team": "Арсенал",
    "logo": "https://pictures.cdn.sports.ru/tobxl6HPHbkXueUQ9Ftyvd5PLg7hVwo_kpwCtRrwK6A/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hcnNlbmFsXzE3NTkzNDQ3NzkucG5n.webp",
    "p": 6,
    "gd": "+3",
    "pts": 11
   },
   {
    "n": 10,
    "team": "Астон Вилла",
    "logo": "https://pictures.cdn.sports.ru/ItkJvTtS5S8dXzIrreKK0AAlS9Rk7HoZefYaXTAvG3Y/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc3Rvbl92aWxsYV8xNzU4ODI5NTE2LnBuZw.webp",
    "p": 6,
    "gd": "+5",
    "pts": 10
   },
   {
    "n": 11,
    "team": "Манчестер Сити",
    "logo": "https://pictures.cdn.sports.ru/wheRTralsiv3kTFBncSlUxqn44SXPNiRJFurMKguIGI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX2NpdHlfMTc1OTM0NDk0MC5wbmc.webp",
    "p": 6,
    "gd": "+4",
    "pts": 10
   },
   {
    "n": 12,
    "team": "Галатасарай",
    "logo": "https://pictures.cdn.sports.ru/HfwTGK9JxySL_tFopx8lUVFf6tb8_QetoTJDCp16noA/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9nYWxhdGFzYXJheV9pc3RhbmJ1bF8xNzUxODQ0MTg2LnBuZw.webp",
    "p": 6,
    "gd": "0",
    "pts": 10
   },
   {
    "n": 13,
    "team": "Интер",
    "logo": "https://pictures.cdn.sports.ru/EW0QNDKSFlhnQdJiUKnd2kawlUbWsUowt_0E2njDqHQ/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9pbnRlcl9taWxhbl8xNzQ4MjcyNDUxLnBuZw.webp",
    "p": 6,
    "gd": "+3",
    "pts": 9
   },
   {
    "n": 14,
    "team": "Порту",
    "logo": "https://pictures.cdn.sports.ru/R-DpXNHvjbs7oW75gFWhZA2rmJhWJ6I6kjvyz19pCbs/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19wb3J0b18xNzU4ODMwNjI3LnBuZw.webp",
    "p": 6,
    "gd": "+1",
    "pts": 9
   },
   {
    "n": 15,
    "team": "Брюгге",
    "logo": "https://pictures.cdn.sports.ru/8n34KxHTSIJ6EdmIfjjmlUasoRmDtRyfgkdtIawyS-s/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jbHViX2JydWdnZS5wbmc.webp",
    "p": 6,
    "gd": "0",
    "pts": 9
   },
   {
    "n": 16,
    "team": "Вильярреал",
    "logo": "https://pictures.cdn.sports.ru/Z7rj8E2o_sEymGHbPSiygBjqSrGGBNlXe6ZW1cDEIWc/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92aWxsYXJyZWFsX2NmXzE3NTkzNDQ3MDEucG5n.webp",
    "p": 6,
    "gd": "-3",
    "pts": 9
   },
   {
    "n": 17,
    "team": "Фенербахче",
    "logo": "https://pictures.cdn.sports.ru/b06qiE1nU6el6_zzigLUjMsk5Uf5-0xH7AjFNnGU8zI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mZW5lcmJhaGNlXzE3NTE4NDQyNzYucG5n.webp",
    "p": 6,
    "gd": "-4",
    "pts": 9
   },
   {
    "n": 18,
    "team": "Бавария",
    "logo": "https://pictures.cdn.sports.ru/r1hHuUU_ptbs_UpjvauLibmsTEWFNFkDf2ywrcuo8Ss/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcm5fbXVuaWNoXzE3NTkyNTgxODIucG5n.webp",
    "p": 6,
    "gd": "+4",
    "pts": 8
   },
   {
    "n": 19,
    "team": "Атлетико",
    "logo": "https://pictures.cdn.sports.ru/6Wip2WRDDPl5MpQ-4TJz7urNN_ImkopNzg6lTf4lJVk/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hdGxldGljb19tYWRyaWRfMTc1MTkyODkxNi5wbmc.webp",
    "p": 6,
    "gd": "+1",
    "pts": 8
   },
   {
    "n": 20,
    "team": "Манчестер Юнайтед",
    "logo": "https://pictures.cdn.sports.ru/wL91wFQLCZhWp6wbzKDL-M-bULJEYXvykWt9IG_7wlQ/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX3VuaXRlZF8xNzY0NzU0OTAzLnBuZw.webp",
    "p": 6,
    "gd": "0",
    "pts": 8
   },
   {
    "n": 21,
    "team": "Шахтер",
    "logo": "https://pictures.cdn.sports.ru/t5u5fmYH-vpHNeh0HChrBRRYU2N8B9NS9pqOcGenUxo/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19zaGFraHRhcl9kb25ldHNrXzE3ODgxNzM2NTEucG5n.webp",
    "p": 6,
    "gd": "+2",
    "pts": 7
   },
   {
    "n": 22,
    "team": "ЛАСК",
    "logo": "https://pictures.cdn.sports.ru/jLSjJDYIsTCpjrTJ40pkaDbolQwBQNQTB8-89CNj9I4/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sYXNrX2xpbnpfMTc4MjU2ODA0Mi5wbmc.webp",
    "p": 6,
    "gd": "0",
    "pts": 7
   },
   {
    "n": 23,
    "team": "Штутгарт",
    "logo": "https://pictures.cdn.sports.ru/HpQTYip1MK6ZEvqB0aZN-PBb50CO8nyeUP1TK2i0Np0/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92ZmJfc3R1dHRnYXJ0XzE3ODA5MjIxNjkucG5n.webp",
    "p": 6,
    "gd": "0",
    "pts": 7
   },
   {
    "n": 24,
    "team": "Викинг",
    "logo": "https://pictures.cdn.sports.ru/n6ibQd_O4ZTp3YQhjrbTB4AiSYtKJt561cnZsnCl7rA/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92aWtpbmdfZmtfMTc0MTE5NTA3NC5wbmc.webp",
    "p": 6,
    "gd": "-2",
    "pts": 7
   },
   {
    "n": 25,
    "team": "Наполи",
    "logo": "https://pictures.cdn.sports.ru/7vRvd3-a36wX-9Ul50Seu2AF215qyWhRwOWC6gzIi04/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zc2NfbmFwb2xpXzE3ODQ3NDg1NDMucG5n.webp",
    "p": 6,
    "gd": "-4",
    "pts": 7
   },
   {
    "n": 26,
    "team": "РБ Лейпциг",
    "logo": "https://pictures.cdn.sports.ru/EHU2LHjzf_e-sm3vEvLR72O2aKQWaKoA115N4fbbSok/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYl9sZWlwemlnLnBuZw.webp",
    "p": 6,
    "gd": "-4",
    "pts": 7
   },
   {
    "n": 27,
    "team": "Лилль",
    "logo": "https://pictures.cdn.sports.ru/ZbvAjUPNo2KvdCmlvqKKwp01B0xK5kav6ad09CjjkEg/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saWxsZV9vc2NfMTc4MTE3OTQwNy5wbmc.webp",
    "p": 6,
    "gd": "-4",
    "pts": 7
   },
   {
    "n": 28,
    "team": "Буде-Глимт",
    "logo": "https://pictures.cdn.sports.ru/gyfS5Xdb1VWSXnBr2YinkJMFmP3uwUK9ynW2a-5LyuQ/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ib2RvX2dsaW10XzE3OTMwNTM0MjkucG5n.webp",
    "p": 6,
    "gd": "-8",
    "pts": 7
   },
   {
    "n": 29,
    "team": "Рома",
    "logo": "https://pictures.cdn.sports.ru/gDYLW2Ih_dDcNVRH9oIYPpiEwSjIba5GuPM4p8rTFWI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc19yb21hXzE3NTE4MTcxMTUucG5n.webp",
    "p": 6,
    "gd": "+2",
    "pts": 6
   },
   {
    "n": 30,
    "team": "Ланс",
    "logo": "https://pictures.cdn.sports.ru/jZRk4nl7SOmxqKNwvLqmBI0W1j5XyzA4oSnSYT4rHFk/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yY19sZW5zXzE3ODExNzkyMTgucG5n.webp",
    "p": 6,
    "gd": "-10",
    "pts": 6
   },
   {
    "n": 31,
    "team": "ПСВ",
    "logo": "https://pictures.cdn.sports.ru/EGBkuiwunLuRy5607IrU2znIcAfHh-kmsuh-gyHJvYI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wc3ZfZWluZGhvdmVuXzE3ODExNzcyOTAucG5n.webp",
    "p": 6,
    "gd": "-5",
    "pts": 5
   },
   {
    "n": 32,
    "team": "Славия",
    "logo": "https://pictures.cdn.sports.ru/9O0PWMvsZ0oyFmy9ng8NSuWNoDG4zxCLcbdkjeSDnfg/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9za19zbGF2aWFfcHJhZ3VlXzE3ODIyMDkyNzEucG5n.webp",
    "p": 6,
    "gd": "-3",
    "pts": 4
   },
   {
    "n": 33,
    "team": "АЕК",
    "logo": "https://pictures.cdn.sports.ru/w-xZJoCkDMjYpse073A-ceuiio__Lp1f7RfnuXd8Ha8/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hZWtfYXRoZW5zX2ZjXzE3ODQzODc4NTAucG5n.webp",
    "p": 6,
    "gd": "-7",
    "pts": 4
   },
   {
    "n": 34,
    "team": "Фейеноорд",
    "logo": "https://pictures.cdn.sports.ru/SqRIjEApZ5yO1Qj6hKEZUc7xWQKY9WgnPTDpD7SCgkQ/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mZXllbm9vcmRfcm90dGVyZGFtXzE3ODExNzc2MTEucG5n.webp",
    "p": 6,
    "gd": "-9",
    "pts": 3
   },
   {
    "n": 35,
    "team": "Сабах",
    "logo": "https://pictures.cdn.sports.ru/xVIVxkM7i0_QSeBSW2UwX7KK2-K1fPZhiQmCBnh7nFI/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zYWJhaC0zODI1NjhfMTc1MTY1MjEwMi5wbmc.webp",
    "p": 6,
    "gd": "-11",
    "pts": 3
   },
   {
    "n": 36,
    "team": "Слован Б",
    "logo": "https://pictures.cdn.sports.ru/1ZHHl43UunK1wVek1UVZtpr0XnQA0YUI-szEfkOdzuw/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zbG92YW5fYnJhdGlzbGF2YV8xNzgxMzU0NjMxLnBuZw.webp",
    "p": 6,
    "gd": "-21",
    "pts": 0
   }
  ],
  "calendar": [
   {
    "t": "2027-01-19T17:45:00Z",
    "h": "Буде-Глимт",
    "a": "Атлетико",
    "hl": "https://pictures.cdn.sports.ru/WYRc70B0BrFRD0CU2pGwKCcF6RYgSHigfva443BGVco/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ib2RvX2dsaW10XzE3OTMwNTM0MjkucG5n.png",
    "al": "https://pictures.cdn.sports.ru/-MXZFh6Xj3bCT0JBfRkROSfbMweJXYLkdnN68tsYARM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hdGxldGljb19tYWRyaWRfMTc1MTkyODkxNi5wbmc.png"
   },
   {
    "t": "2027-01-19T17:45:00Z",
    "h": "Галатасарай",
    "a": "Фейеноорд",
    "hl": "https://pictures.cdn.sports.ru/Pes68qFq21I4-I_rFM2Mos8T1rQwWVJTNFYKUFJjq0M/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9nYWxhdGFzYXJheV9pc3RhbmJ1bF8xNzUxODQ0MTg2LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/J32-f808WgfycZtq-GFCPS4Rpb2f15poWFICgmrJmNs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mZXllbm9vcmRfcm90dGVyZGFtXzE3ODExNzc2MTEucG5n.png"
   },
   {
    "t": "2027-01-19T20:00:00Z",
    "h": "АЕК",
    "a": "Рома",
    "hl": "https://pictures.cdn.sports.ru/fqo3tijYpGq0v26osTDnyeRZUahts9BoyAsz46GOwGM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hZWtfYXRoZW5zX2ZjXzE3ODQzODc4NTAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/E1fQ9IR1wNdm4Hc5sCJh6GCXeDXg_7KwEY_K5a506Zo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc19yb21hXzE3NTE4MTcxMTUucG5n.png"
   },
   {
    "t": "2027-01-19T20:00:00Z",
    "h": "Реал Мадрид",
    "a": "ЛАСК",
    "hl": "https://pictures.cdn.sports.ru/lzMdcwrbY7Qjk86DIu6DsE8aa8bsraSAW8bf9TWfkEA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX21hZHJpZF8xNzUxOTI5MDc0LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/NdyPiVyHv8LGllvVl0pIWuIGSQI1lIrtAWZHMTBfVF0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sYXNrX2xpbnpfMTc4MjU2ODA0Mi5wbmc.png"
   },
   {
    "t": "2027-01-19T20:00:00Z",
    "h": "Лилль",
    "a": "Слован Б",
    "hl": "https://pictures.cdn.sports.ru/mHAYbVDZPVqV29-7rdoBEPSHu04XI0UU6ok9XVl-pas/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saWxsZV9vc2NfMTc4MTE3OTQwNy5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/AJyaGtkhe21StVYmWoVonMtQj03jLihbH7VOC7oufGA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zbG92YW5fYnJhdGlzbGF2YV8xNzgxMzU0NjMxLnBuZw.png"
   },
   {
    "t": "2027-01-19T20:00:00Z",
    "h": "Астон Вилла",
    "a": "Боруссия Д",
    "hl": "https://pictures.cdn.sports.ru/BKnS6kmMMZNvhSplg-eLMI_4AK_wKPj5zqogUz9RNok/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc3Rvbl92aWxsYV8xNzU4ODI5NTE2LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/7vJQ7-2eBbcbDzp6pWTwp-9aU8HSq7ljyBtDuMhXO34/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ib3J1c3NpYV9kb3J0bXVuZF8xNzgzMTgzNjU5LnBuZw.png"
   },
   {
    "t": "2027-01-19T20:00:00Z",
    "h": "Интер",
    "a": "Ливерпуль",
    "hl": "https://pictures.cdn.sports.ru/8OcBqwPrVOnlwO6433cvG_3A5S6O7AJy1b274Oo5yuI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9pbnRlcl9taWxhbl8xNzQ4MjcyNDUxLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/zBTj-FnAf3JY7ySQZ_V5dR6Rknrsu-DrsM1Od9gJVTg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saXZlcnBvb2xfMTc3OTYxMjEzNy5wbmc.png"
   },
   {
    "t": "2027-01-19T20:00:00Z",
    "h": "Порту",
    "a": "Славия",
    "hl": "https://pictures.cdn.sports.ru/ASq2B4vDa10jboOAN0jJnC-yz0kft20rLNlG_JGbbhM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19wb3J0b18xNzU4ODMwNjI3LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/9_guOwpwflcfmqzLeZmJ4ulysWHgNhenHJwTsMNPJTw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9za19zbGF2aWFfcHJhZ3VlXzE3ODIyMDkyNzEucG5n.png"
   },
   {
    "t": "2027-01-19T20:00:00Z",
    "h": "Штутгарт",
    "a": "Брюгге",
    "hl": "https://pictures.cdn.sports.ru/4adLHdI8VJ8CXdI7zJlfHNjGJQyf2YS38nZj3_XVvzI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92ZmJfc3R1dHRnYXJ0XzE3ODA5MjIxNjkucG5n.png",
    "al": "https://pictures.cdn.sports.ru/PpaD1B1wHE6NGUdytPNHePZn5YYlBQYPXo4pO2FYbZs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jbHViX2JydWdnZS5wbmc.png"
   },
   {
    "t": "2027-01-20T17:45:00Z",
    "h": "Сабах",
    "a": "Наполи",
    "hl": "https://pictures.cdn.sports.ru/7JGRf-I5AEnPgIDp-0s0COHdwlBvTMzxx4mYxIv7_EU/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zYWJhaC0zODI1NjhfMTc1MTY1MjEwMi5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/ISPo8cF6cQWprVwiBMPQDTbK97wP-VQpofsP2L1auLw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zc2NfbmFwb2xpXzE3ODQ3NDg1NDMucG5n.png"
   },
   {
    "t": "2027-01-20T17:45:00Z",
    "h": "Фенербахче",
    "a": "Вильярреал",
    "hl": "https://pictures.cdn.sports.ru/pxg4z4yP0PHzq2FXT5xLsLC1cDTaboh0IPM_uVr7Va8/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mZW5lcmJhaGNlXzE3NTE4NDQyNzYucG5n.png",
    "al": "https://pictures.cdn.sports.ru/pGVIVVLBu0TseCmV1ZF0rsfbptLoYLCJh9JY4QVpHlg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92aWxsYXJyZWFsX2NmXzE3NTkzNDQ3MDEucG5n.png"
   },
   {
    "t": "2027-01-20T20:00:00Z",
    "h": "РБ Лейпциг",
    "a": "Шахтер",
    "hl": "https://pictures.cdn.sports.ru/1A6I5_wOhl1DsMTKRvQAWPmTRjn6m02KK2M14Zyojw8/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYl9sZWlwemlnLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/yeTCa1mNXncxW7lKaU-uMU1MPBTqqO6YrdtUUAPfN-c/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19zaGFraHRhcl9kb25ldHNrXzE3ODgxNzM2NTEucG5n.png"
   },
   {
    "t": "2027-01-20T20:00:00Z",
    "h": "Бетис",
    "a": "Арсенал",
    "hl": "https://pictures.cdn.sports.ru/VRUWF26-Wl7wz6AliksKx98DQV1kzDg2JGAD0XoX2-k/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX2JldGlzX2JhbG9tcGllXzE3NTE5Mjg5OTgucG5n.png",
    "al": "https://pictures.cdn.sports.ru/Ee7dAj2jR4csc31Wi2x3nUrVwzbTHLgeprZCkDUYGAA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hcnNlbmFsXzE3NTkzNDQ3NzkucG5n.png"
   },
   {
    "t": "2027-01-20T20:00:00Z",
    "h": "Ланс",
    "a": "Манчестер Сити",
    "hl": "https://pictures.cdn.sports.ru/rJKQDSvo_tpHKG7n8om3EK_5l1A1devbJOlpWhHAGxc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yY19sZW5zXzE3ODExNzkyMTgucG5n.png",
    "al": "https://pictures.cdn.sports.ru/4g-cUfJdl79gp34HJ7dLZuMqwzek9s9wQAYNqRy36VE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX2NpdHlfMTc1OTM0NDk0MC5wbmc.png"
   },
   {
    "t": "2027-01-20T20:00:00Z",
    "h": "Манчестер Юнайтед",
    "a": "Бавария",
    "hl": "https://pictures.cdn.sports.ru/SoaDWhGNvmQrxkB41h0gpfUfbXAPLh4wddNRUmBfAYI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX3VuaXRlZF8xNzY0NzU0OTAzLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/yYUskeMF9uEvTU4RXWI6nx4ETz9Bvs7t1tX9FMBIE0s/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcm5fbXVuaWNoXzE3NTkyNTgxODIucG5n.png"
   },
   {
    "t": "2027-01-20T20:00:00Z",
    "h": "Комо",
    "a": "ПСЖ",
    "hl": "https://pictures.cdn.sports.ru/iQgw3ZnQGkdMMHsMzLpwS-HnUrFm_4ih1qZDNTkBJLs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jb21vX2NhbGNpb18xNzUxODE0NDMzLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/ug4ZZ3lXt2BeRZotIxGF0o2iZDvjJLVtM4GQecl7HIQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wYXJpc19zYWludF9nZXJtYWluXzE3NDgyNzI0MzIucG5n.png"
   },
   {
    "t": "2027-01-20T20:00:00Z",
    "h": "Спортинг",
    "a": "Барселона",
    "hl": "https://pictures.cdn.sports.ru/8ofzt3NFVLsm4KwqAJmdeLbd1cyxnyWpkUw9eONxkck/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcG9ydGluZ19jcF8xNzgzMzMyNTU3LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/wItkjhwvP9lSj2Th7ZVlnVKam-Uj00C5Zs0Mgqi4s9Q/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXJjZWxvbmFfMTc1MTkyODMyNS5wbmc.png"
   },
   {
    "t": "2027-01-20T20:00:00Z",
    "h": "Викинг",
    "a": "ПСВ",
    "hl": "https://pictures.cdn.sports.ru/m0ZWqIvdwkac9ubaIller3IGgUSt7LvE1fetd-3Rfuw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92aWtpbmdfZmtfMTc0MTE5NTA3NC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/1F167dT4XBouvgH5nmgrvQ-0EyMJjYowA6JZ-ows4DY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wc3ZfZWluZGhvdmVuXzE3ODExNzcyOTAucG5n.png"
   },
   {
    "t": "2027-01-27T20:00:00Z",
    "h": "Фейеноорд",
    "a": "РБ Лейпциг",
    "hl": "https://pictures.cdn.sports.ru/J32-f808WgfycZtq-GFCPS4Rpb2f15poWFICgmrJmNs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mZXllbm9vcmRfcm90dGVyZGFtXzE3ODExNzc2MTEucG5n.png",
    "al": "https://pictures.cdn.sports.ru/1A6I5_wOhl1DsMTKRvQAWPmTRjn6m02KK2M14Zyojw8/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYl9sZWlwemlnLnBuZw.png"
   },
   {
    "t": "2027-01-27T20:00:00Z",
    "h": "ЛАСК",
    "a": "Порту",
    "hl": "https://pictures.cdn.sports.ru/NdyPiVyHv8LGllvVl0pIWuIGSQI1lIrtAWZHMTBfVF0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sYXNrX2xpbnpfMTc4MjU2ODA0Mi5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/ASq2B4vDa10jboOAN0jJnC-yz0kft20rLNlG_JGbbhM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19wb3J0b18xNzU4ODMwNjI3LnBuZw.png"
   },
   {
    "t": "2027-01-27T20:00:00Z",
    "h": "Рома",
    "a": "Лилль",
    "hl": "https://pictures.cdn.sports.ru/E1fQ9IR1wNdm4Hc5sCJh6GCXeDXg_7KwEY_K5a506Zo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc19yb21hXzE3NTE4MTcxMTUucG5n.png",
    "al": "https://pictures.cdn.sports.ru/mHAYbVDZPVqV29-7rdoBEPSHu04XI0UU6ok9XVl-pas/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saWxsZV9vc2NfMTc4MTE3OTQwNy5wbmc.png"
   },
   {
    "t": "2027-01-27T20:00:00Z",
    "h": "Ливерпуль",
    "a": "Ланс",
    "hl": "https://pictures.cdn.sports.ru/zBTj-FnAf3JY7ySQZ_V5dR6Rknrsu-DrsM1Od9gJVTg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saXZlcnBvb2xfMTc3OTYxMjEzNy5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/rJKQDSvo_tpHKG7n8om3EK_5l1A1devbJOlpWhHAGxc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yY19sZW5zXzE3ODExNzkyMTgucG5n.png"
   },
   {
    "t": "2027-01-27T20:00:00Z",
    "h": "Шахтер",
    "a": "Реал Мадрид",
    "hl": "https://pictures.cdn.sports.ru/yeTCa1mNXncxW7lKaU-uMU1MPBTqqO6YrdtUUAPfN-c/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19zaGFraHRhcl9kb25ldHNrXzE3ODgxNzM2NTEucG5n.png",
    "al": "https://pictures.cdn.sports.ru/lzMdcwrbY7Qjk86DIu6DsE8aa8bsraSAW8bf9TWfkEA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX21hZHJpZF8xNzUxOTI5MDc0LnBuZw.png"
   },
   {
    "t": "2027-01-27T20:00:00Z",
    "h": "Манчестер Сити",
    "a": "Спортинг",
    "hl": "https://pictures.cdn.sports.ru/4g-cUfJdl79gp34HJ7dLZuMqwzek9s9wQAYNqRy36VE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX2NpdHlfMTc1OTM0NDk0MC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/8ofzt3NFVLsm4KwqAJmdeLbd1cyxnyWpkUw9eONxkck/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcG9ydGluZ19jcF8xNzgzMzMyNTU3LnBuZw.png"
   },
   {
    "t": "2027-01-27T20:00:00Z",
    "h": "Слован Б",
    "a": "Интер",
    "hl": "https://pictures.cdn.sports.ru/AJyaGtkhe21StVYmWoVonMtQj03jLihbH7VOC7oufGA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zbG92YW5fYnJhdGlzbGF2YV8xNzgxMzU0NjMxLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/8OcBqwPrVOnlwO6433cvG_3A5S6O7AJy1b274Oo5yuI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9pbnRlcl9taWxhbl8xNzQ4MjcyNDUxLnBuZw.png"
   },
   {
    "t": "2027-01-27T20:00:00Z",
    "h": "Наполи",
    "a": "Викинг",
    "hl": "https://pictures.cdn.sports.ru/ISPo8cF6cQWprVwiBMPQDTbK97wP-VQpofsP2L1auLw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zc2NfbmFwb2xpXzE3ODQ3NDg1NDMucG5n.png",
    "al": "https://pictures.cdn.sports.ru/m0ZWqIvdwkac9ubaIller3IGgUSt7LvE1fetd-3Rfuw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92aWtpbmdfZmtfMTc0MTE5NTA3NC5wbmc.png"
   },
   {
    "t": "2027-01-27T20:00:00Z",
    "h": "Славия",
    "a": "Астон Вилла",
    "hl": "https://pictures.cdn.sports.ru/9_guOwpwflcfmqzLeZmJ4ulysWHgNhenHJwTsMNPJTw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9za19zbGF2aWFfcHJhZ3VlXzE3ODIyMDkyNzEucG5n.png",
    "al": "https://pictures.cdn.sports.ru/BKnS6kmMMZNvhSplg-eLMI_4AK_wKPj5zqogUz9RNok/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hc3Rvbl92aWxsYV8xNzU4ODI5NTE2LnBuZw.png"
   },
   {
    "t": "2027-01-27T20:00:00Z",
    "h": "ПСЖ",
    "a": "Галатасарай",
    "hl": "https://pictures.cdn.sports.ru/ug4ZZ3lXt2BeRZotIxGF0o2iZDvjJLVtM4GQecl7HIQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wYXJpc19zYWludF9nZXJtYWluXzE3NDgyNzI0MzIucG5n.png",
    "al": "https://pictures.cdn.sports.ru/Pes68qFq21I4-I_rFM2Mos8T1rQwWVJTNFYKUFJjq0M/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9nYWxhdGFzYXJheV9pc3RhbmJ1bF8xNzUxODQ0MTg2LnBuZw.png"
   },
   {
    "t": "2027-01-27T20:00:00Z",
    "h": "ПСВ",
    "a": "Штутгарт",
    "hl": "https://pictures.cdn.sports.ru/1F167dT4XBouvgH5nmgrvQ-0EyMJjYowA6JZ-ows4DY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9wc3ZfZWluZGhvdmVuXzE3ODExNzcyOTAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/4adLHdI8VJ8CXdI7zJlfHNjGJQyf2YS38nZj3_XVvzI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92ZmJfc3R1dHRnYXJ0XzE3ODA5MjIxNjkucG5n.png"
   },
   {
    "t": "2027-01-27T20:00:00Z",
    "h": "Вильярреал",
    "a": "Манчестер Юнайтед",
    "hl": "https://pictures.cdn.sports.ru/pGVIVVLBu0TseCmV1ZF0rsfbptLoYLCJh9JY4QVpHlg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi92aWxsYXJyZWFsX2NmXzE3NTkzNDQ3MDEucG5n.png",
    "al": "https://pictures.cdn.sports.ru/SoaDWhGNvmQrxkB41h0gpfUfbXAPLh4wddNRUmBfAYI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9tYW5jaGVzdGVyX3VuaXRlZF8xNzY0NzU0OTAzLnBuZw.png"
   }
  ],
  "url": "https://www.sports.ru/football/tournament/ucl/"
 },
 "Лига Европы": {
  "name": "Лига Европы",
  "table": [
   {
    "n": 1,
    "team": "Ювентус",
    "logo": "https://pictures.cdn.sports.ru/XmIhM3rqPThKqTFGejQGIff_NB8biXOoGMKfg4QzNeg/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9qdXZlbnR1c190dXJpbl8xNzUxODE2ODk4LnBuZw.webp",
    "p": 6,
    "gd": "+14",
    "pts": 16
   },
   {
    "n": 2,
    "team": "Байер",
    "logo": "https://pictures.cdn.sports.ru/Hos329w7SELVgVyy57pp7og7jULWetF-jq7L0X300pw/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcl9sZXZlcmt1c2VuXzE3NTkzNDUwMTAucG5n.webp",
    "p": 6,
    "gd": "+13",
    "pts": 15
   },
   {
    "n": 3,
    "team": "Бенфика",
    "logo": "https://pictures.cdn.sports.ru/B0zAAIIIA6zlAaSLWNahpGjrn1X0MXGBMKRlXN4da9k/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iZW5maWNhX2xpc2Jvbl8xNzU5MjU4NTAzLnBuZw.webp",
    "p": 6,
    "gd": "+11",
    "pts": 15
   },
   {
    "n": 4,
    "team": "Борнмут",
    "logo": "https://pictures.cdn.sports.ru/5Ej8OsRoNR7uoTmOicFqO4VlO6p-j52Gvk5_d_rbVSk/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hZmNfYm91cm5lbW91dGhfMTc2NDc1MDU5OS5wbmc.webp",
    "p": 6,
    "gd": "+9",
    "pts": 15
   },
   {
    "n": 5,
    "team": "Ференцварош",
    "logo": "https://pictures.cdn.sports.ru/m1o2SUVArvurkyMN8BXyZDNi-ZSbEqOTna3m05H00Fo/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mZXJlbmN2YXJvc2lfdGNfMTc4MjI5NDkwOS5wbmc.webp",
    "p": 6,
    "gd": "+7",
    "pts": 13
   },
   {
    "n": 6,
    "team": "НЕК",
    "logo": "https://pictures.cdn.sports.ru/0DpFd6PC1gjI1NFGX43zJVisdcoc5sY-j3KKUugcHfM/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9uZWNfbmlqbWVnZW5fMTc4MTE3NzQzNS5wbmc.webp",
    "p": 6,
    "gd": "+2",
    "pts": 13
   },
   {
    "n": 7,
    "team": "Юнион",
    "logo": "https://pictures.cdn.sports.ru/Oe2Mja6WzZwysluwqhCBDABrAGkk3Q4t9E9m1FJ5qoU/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi91bmlvbl9zYWludF9naWxsb2lzZV8xNzgxODY5ODM4LnBuZw.webp",
    "p": 6,
    "gd": "+8",
    "pts": 12
   },
   {
    "n": 8,
    "team": "АЗ Алкмар",
    "logo": "https://pictures.cdn.sports.ru/X4FICvqUnj8rfeBw4qoCSs4cZlNgm7P-KjPYwIjeSQg/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hel9hbGttYWFyXzE3OTMwNTM2NTIucG5n.webp",
    "p": 6,
    "gd": "+6",
    "pts": 12
   },
   {
    "n": 9,
    "team": "Олимпиакос",
    "logo": "https://pictures.cdn.sports.ru/k_c3__4wLM7J9XaLG6IikmP76gNNMY3AlsIqDfm89Ks/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlhY29zX2ZjXzE3NTkzNDQ4NDMucG5n.webp",
    "p": 6,
    "gd": "+1",
    "pts": 11
   },
   {
    "n": 10,
    "team": "Хоффенхайм",
    "logo": "https://pictures.cdn.sports.ru/PsxsPJ4h5SkgD_yUhIInHxPenkhBXyibqOZHSA5vUNg/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xODk5X2hvZmZlbmhlaW1fMTc4MzE4MzQyNi5wbmc.webp",
    "p": 6,
    "gd": "+5",
    "pts": 10
   },
   {
    "n": 11,
    "team": "Бешикташ",
    "logo": "https://pictures.cdn.sports.ru/NORtqFMaFFBlEli6s_r_JwM-WQAG1pSVzMK_2chsfCM/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iZXNpa3Rhc19qa18xNzgzNjczNjUzLnBuZw.webp",
    "p": 6,
    "gd": "0",
    "pts": 10
   },
   {
    "n": 12,
    "team": "Ред Булл",
    "logo": "https://pictures.cdn.sports.ru/_pME3yhol2_FqoQw-rEbiY1EQoABdOqz364QW2yfLfs/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYl9zYWx6YnVyZ18xNzgyNTY3OTM1LnBuZw.webp",
    "p": 6,
    "gd": "-2",
    "pts": 10
   },
   {
    "n": 13,
    "team": "Кристал Пэлас",
    "logo": "https://pictures.cdn.sports.ru/livlci5FRO6NT5RZv3UxXaFwHf6jia-S1Dlqs8uTtEU/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jcnlzdGFsX3BhbGFjZV8xNzY0NzU0ODkwLnBuZw.webp",
    "p": 6,
    "gd": "+4",
    "pts": 9
   },
   {
    "n": 14,
    "team": "Милан",
    "logo": "https://pictures.cdn.sports.ru/_orQgJaQqJvPaMaDYp4gJhlVj-hTBjI3GE5hOhcjAig/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hY19taWxhbl8xNzUxODE1NTA5LnBuZw.webp",
    "p": 6,
    "gd": "+2",
    "pts": 9
   },
   {
    "n": 15,
    "team": "Андерлехт",
    "logo": "https://pictures.cdn.sports.ru/645fq8d7c_D7D_eo_QDyYrdeQp-7fB9ObA5l91Zopt8/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yc2NfYW5kZXJsZWNodF8xNzUxNjUyNzE1LnBuZw.webp",
    "p": 6,
    "gd": "+2",
    "pts": 9
   },
   {
    "n": 16,
    "team": "Виктория Пльзень",
    "logo": "https://pictures.cdn.sports.ru/lu8RiHRBD2BuccJgQL7UuR-B2caiA-8AEdrB0dqWRDM/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY192aWt0b3JpYV9wbHplbl8xNzU4ODE4NDc1LnBuZw.webp",
    "p": 6,
    "gd": "+1",
    "pts": 9
   },
   {
    "n": 17,
    "team": "Ренн",
    "logo": "https://pictures.cdn.sports.ru/ep4UTKxfOYaWi6_T8-2HNhNOy7zb81rquOIIOk2wOZs/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdGFkZV9yZW5uZXNfMTc3NzgzMTU2My5wbmc.webp",
    "p": 6,
    "gd": "0",
    "pts": 9
   },
   {
    "n": 18,
    "team": "Лион",
    "logo": "https://pictures.cdn.sports.ru/7S-yi5RrzEofvC5J_hHOHqhR65yKaIH1CsHNFeqIw1M/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbHlvbl8xNzc3ODMxNDkwLnBuZw.webp",
    "p": 6,
    "gd": "-1",
    "pts": 9
   },
   {
    "n": 19,
    "team": "Селтик",
    "logo": "https://pictures.cdn.sports.ru/o4bf2WF0Q3IDxPsHygtB5dyO12q7EzRYPupTrKO6-BA/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZWx0aWNfZmNfMTc1ODczOTA5OC5wbmc.webp",
    "p": 6,
    "gd": "-3",
    "pts": 9
   },
   {
    "n": 20,
    "team": "Реал Сосьедад",
    "logo": "https://pictures.cdn.sports.ru/Fkg3GjLdTp6e6meWPMnhOgC1SiVvnxJryR1UnQ_XSQc/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX3NvY2llZGFkXzE3ODI4OTQzODIucG5n.webp",
    "p": 6,
    "gd": "+5",
    "pts": 8
   },
   {
    "n": 21,
    "team": "Левски",
    "logo": "https://pictures.cdn.sports.ru/AwVj4H4L8XHXZeTQG1ywLwpVKnJSdE_0Grk0Als1vkk/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sZXZza2lfc29maWFfMTc4MTE2OTA5My5wbmc.webp",
    "p": 6,
    "gd": "0",
    "pts": 8
   },
   {
    "n": 22,
    "team": "Сандерленд",
    "logo": "https://pictures.cdn.sports.ru/zpHWXJ5517ur0N8v7uRXwV_Ev0JEuetks3uLFPtsB_8/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdW5kZXJsYW5kX2FmY18xNzc5NjEyMTA4LnBuZw.webp",
    "p": 6,
    "gd": "-3",
    "pts": 8
   },
   {
    "n": 23,
    "team": "Динамо Загреб",
    "logo": "https://pictures.cdn.sports.ru/fbteMCBOp2oEWETdrFvF3S8XA8dPS3SMaX-jknwl44c/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9nbmtfZGluYW1vX3phZ3JlYl8xNzgxMDMyNDMyLnBuZw.webp",
    "p": 6,
    "gd": "-2",
    "pts": 7
   },
   {
    "n": 24,
    "team": "Марсель",
    "logo": "https://pictures.cdn.sports.ru/u_fwotMv9-u_7DL_fv8IkuNZcQl33mepHtXwPAFPIfw/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbWFyc2VpbGxlXzE3NzU4MDQzNzEucG5n.webp",
    "p": 6,
    "gd": "-3",
    "pts": 7
   },
   {
    "n": 25,
    "team": "Торреенсе",
    "logo": "https://pictures.cdn.sports.ru/1R0ZGr6Ch6Y6GOK-2SA7ZFYFGLiflmm8hUlxM2sHx_k/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY3VfdG9ycmVlbnNlXzE3ODMzNDE2OTEucG5n.webp",
    "p": 6,
    "gd": "-4",
    "pts": 6
   },
   {
    "n": 26,
    "team": "Целе",
    "logo": "https://pictures.cdn.sports.ru/B2VV0tGNa_hHANyGuVO6tTa56KoOXaPggTZLQLjUcA0/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ua19jZWxqZV8xNzgyMTU2MDkwLnBuZw.webp",
    "p": 6,
    "gd": "-4",
    "pts": 6
   },
   {
    "n": 27,
    "team": "Омония",
    "logo": "https://pictures.cdn.sports.ru/a-amov2GNrv2Of79Wrqup0Sld-Tvjbt0k3DG2V-3CjE/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hY19vbW9uaWFfbmljb3NpYV8xNzg1MTQ0NzI3LnBuZw.webp",
    "p": 6,
    "gd": "-5",
    "pts": 6
   },
   {
    "n": 28,
    "team": "ОФИ",
    "logo": "https://pictures.cdn.sports.ru/K4BQceijjCwYgRhvEtTQcqJd7tt4-9cjk8h3s89_7qA/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vZmlfY3JldGVfZmNfMTc4ODUzMTc5MS5wbmc.webp",
    "p": 6,
    "gd": "-6",
    "pts": 6
   },
   {
    "n": 29,
    "team": "Ягеллония",
    "logo": "https://pictures.cdn.sports.ru/-O5zN7BV6EmEMwkzvRTuyTGwJtLNjFIGX8X9zNt-1iw/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9qYWdpZWxsb25pYV9iaWFseXN0b2tfMTc4MTI5Nzc2OC5wbmc.webp",
    "p": 6,
    "gd": "-3",
    "pts": 5
   },
   {
    "n": 30,
    "team": "Лех",
    "logo": "https://pictures.cdn.sports.ru/b6Q7g0r9PLU8q1qXjokaKw0UmDqqJj0CT-e-GT9GYK4/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ra3NfbGVjaF9wb3puYW5fMTc4ODUzMTI4NS5wbmc.webp",
    "p": 6,
    "gd": "-9",
    "pts": 5
   },
   {
    "n": 31,
    "team": "Спарта Прага",
    "logo": "https://pictures.cdn.sports.ru/sGiJwGo4VHn0z_W10IHpRjE0d0-jCLzl_Ne7FtY9D64/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcGFydGFfcHJhZ3VlXzE3ODIyMDkwNzUucG5n.webp",
    "p": 6,
    "gd": "-3",
    "pts": 4
   },
   {
    "n": 32,
    "team": "Сельта",
    "logo": "https://pictures.cdn.sports.ru/DRowYy9A9421Zrb0MQHdQapEK0PalRj6uiEJVBqZGBM/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZWx0YV9kZV92aWdvXzE3NTE5Mjg1ODUucG5n.webp",
    "p": 6,
    "gd": "-3",
    "pts": 4
   },
   {
    "n": 33,
    "team": "Штурм",
    "logo": "https://pictures.cdn.sports.ru/Sf_DFgnwYAYprgSXqTvx9pXFBDgXDkypwimHx4bhyD8/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9za19zdHVybV9ncmF6XzE3ODI1Njc5ODcucG5n.webp",
    "p": 6,
    "gd": "-6",
    "pts": 4
   },
   {
    "n": 34,
    "team": "Лиллестрем",
    "logo": "https://pictures.cdn.sports.ru/WAskNYVV5N9sKUnhE5Ucd9A9WJ1vmcNcN6AQDoemiTs/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saWxsZXN0cm9tX3NrLmpwZWc.webp",
    "p": 6,
    "gd": "-8",
    "pts": 3
   },
   {
    "n": 35,
    "team": "Хапоэль Беер-Шева",
    "logo": "https://pictures.cdn.sports.ru/e-N133s6hqUTX8DTWoRIr4RYoIts84k1e2Vo4s4UAzY/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9oYXBvZWxfYmVlcl9zaGV2YV8xNzUxNjUyMzEyLnBuZw.webp",
    "p": 6,
    "gd": "-12",
    "pts": 1
   },
   {
    "n": 36,
    "team": "Арарат-Армения",
    "logo": "https://pictures.cdn.sports.ru/pKHI_ylspSbRBG3mAd4-d-we1ARIFJGORK1ZP13jmHM/fill/32/32/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19hcmFyYXRfYXJtZW5pYV8xNzgzMjY0NzkwLnBuZw.webp",
    "p": 6,
    "gd": "-13",
    "pts": 0
   }
  ],
  "calendar": [
   {
    "t": "2027-01-21T17:45:00Z",
    "h": "Ференцварош",
    "a": "Ювентус",
    "hl": "https://pictures.cdn.sports.ru/iMmbfMDQOUAvdgg1fbJRyuTcWRwvuMdoSud-DBaq5ts/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mZXJlbmN2YXJvc2lfdGNfMTc4MjI5NDkwOS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/HkAdbeLAaoouK6IWKikJIIOJ0li3y6KnMD-PMZES90w/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9qdXZlbnR1c190dXJpbl8xNzUxODE2ODk4LnBuZw.png"
   },
   {
    "t": "2027-01-21T17:45:00Z",
    "h": "Арарат-Армения",
    "a": "Целе",
    "hl": "https://pictures.cdn.sports.ru/GxXzAeHaiUWdsZECjv27KfelV6Lp2hdsotTPSD-mQX0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY19hcmFyYXRfYXJtZW5pYV8xNzgzMjY0NzkwLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/nAbkIT22aTP8Cc_NZPKbzRHw1tC1qLjJw-XMQ1QJa6Q/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ua19jZWxqZV8xNzgyMTU2MDkwLnBuZw.png"
   },
   {
    "t": "2027-01-21T17:45:00Z",
    "h": "Олимпиакос",
    "a": "Хоффенхайм",
    "hl": "https://pictures.cdn.sports.ru/e6h5Dcpuo7fn6BVcXEVRTrhnxBSx4F2j7d26YIq2m_I/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlhY29zX2ZjXzE3NTkzNDQ4NDMucG5n.png",
    "al": "https://pictures.cdn.sports.ru/GLoQoy7ZgCULLwZs3GQoiGHo3jxKdyRuo9mRc_9O1W0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xODk5X2hvZmZlbmhlaW1fMTc4MzE4MzQyNi5wbmc.png"
   },
   {
    "t": "2027-01-21T17:45:00Z",
    "h": "Реал Сосьедад",
    "a": "Виктория Пльзень",
    "hl": "https://pictures.cdn.sports.ru/egxyd7cUGQiez62Y9mecj2GuoYLWmV5xK_aC3bGYDvY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX3NvY2llZGFkXzE3ODI4OTQzODIucG5n.png",
    "al": "https://pictures.cdn.sports.ru/P48cbO0MfaAX5CEA8R_F9P1foQpy4iNPELQEE7Q_X6s/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mY192aWt0b3JpYV9wbHplbl8xNzU4ODE4NDc1LnBuZw.png"
   },
   {
    "t": "2027-01-21T17:45:00Z",
    "h": "Бешикташ",
    "a": "Юнион",
    "hl": "https://pictures.cdn.sports.ru/AW6OrO_oiI9-Iu75NGkkAFzwhb-v6o5UFXEfPjehYAQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iZXNpa3Rhc19qa18xNzgzNjczNjUzLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/5tIEIflvoZtefI1MoXP_jHoyyZh5x0ni08kmDrNSk-c/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi91bmlvbl9zYWludF9naWxsb2lzZV8xNzgxODY5ODM4LnBuZw.png"
   },
   {
    "t": "2027-01-21T17:45:00Z",
    "h": "Ягеллония",
    "a": "Лион",
    "hl": "https://pictures.cdn.sports.ru/Vks4PtYGRtZtOqH6yZ3cajW1oo7_zKFhrzCFO-0UrhM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9qYWdpZWxsb25pYV9iaWFseXN0b2tfMTc4MTI5Nzc2OC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/vKk34o_0eCIlJuBdBMjC6MmYZ6bNwQNwkzEgvZ4-Mrk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbHlvbl8xNzc3ODMxNDkwLnBuZw.png"
   },
   {
    "t": "2027-01-21T17:45:00Z",
    "h": "Штурм",
    "a": "ОФИ",
    "hl": "https://pictures.cdn.sports.ru/rBLLqL64Ivnaag7XF7SCyXh42RhtfHbNp8REVAzVsTk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9za19zdHVybV9ncmF6XzE3ODI1Njc5ODcucG5n.png",
    "al": "https://pictures.cdn.sports.ru/IJVHrm5uMAuSHQnuTQW6wcgrFweyUORcjuABuQMNcRc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vZmlfY3JldGVfZmNfMTc4ODUzMTc5MS5wbmc.png"
   },
   {
    "t": "2027-01-21T17:45:00Z",
    "h": "Лиллестрем",
    "a": "Борнмут",
    "hl": "https://pictures.cdn.sports.ru/WI0j87APPwAFhtYoUvWHyVwG811V_fg9VyVq-d-KwUg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saWxsZXN0cm9tX3NrLmpwZWc.png",
    "al": "https://pictures.cdn.sports.ru/Vv7t40V27gu0lbdfhu1Qj_47vpIahskczMjMi-LjPfE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hZmNfYm91cm5lbW91dGhfMTc2NDc1MDU5OS5wbmc.png"
   },
   {
    "t": "2027-01-21T17:45:00Z",
    "h": "НЕК",
    "a": "Бенфика",
    "hl": "https://pictures.cdn.sports.ru/srR81gLETVvbjwG0MVaIkiOJ3CZsqy9jqEKgF2nrZXQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9uZWNfbmlqbWVnZW5fMTc4MTE3NzQzNS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/B__T4RPTjMlodKntC9cpnWab35Oc9DYLvH6D1bDUhpA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iZW5maWNhX2xpc2Jvbl8xNzU5MjU4NTAzLnBuZw.png"
   },
   {
    "t": "2027-01-21T20:00:00Z",
    "h": "Андерлехт",
    "a": "Сандерленд",
    "hl": "https://pictures.cdn.sports.ru/mgGbp2d8tTxhQ6r3ySbd76H3GJQA1_tKw-s_tW54EOs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yc2NfYW5kZXJsZWNodF8xNzUxNjUyNzE1LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/aMC0TiPMIkAs9V2P_s4lit9tTpQATVz68pEtBynl7yo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdW5kZXJsYW5kX2FmY18xNzc5NjEyMTA4LnBuZw.png"
   },
   {
    "t": "2027-01-21T20:00:00Z",
    "h": "Хапоэль Беер-Шева",
    "a": "Сельта",
    "hl": "https://pictures.cdn.sports.ru/SG_ZEqfhennSpELtBsz5ZHdUbKg69kxzlX_713bTULs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9oYXBvZWxfYmVlcl9zaGV2YV8xNzUxNjUyMzEyLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/L_vA7S5aArnN9pPBySh_NKVZp0X5ua6KKkdjCLiJ-zY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZWx0YV9kZV92aWdvXzE3NTE5Mjg1ODUucG5n.png"
   },
   {
    "t": "2027-01-21T20:00:00Z",
    "h": "Байер",
    "a": "Ред Булл",
    "hl": "https://pictures.cdn.sports.ru/F5l-Jmr7-9MqezsGpMauGMcIHLSvody5LKSBJFqfTJk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcl9sZXZlcmt1c2VuXzE3NTkzNDUwMTAucG5n.png",
    "al": "https://pictures.cdn.sports.ru/p5u2bZ4WEI1p2QCVdXlyrWHHsQc0nOjtNWOouxnbpp8/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYl9zYWx6YnVyZ18xNzgyNTY3OTM1LnBuZw.png"
   },
   {
    "t": "2027-01-21T20:00:00Z",
    "h": "Ренн",
    "a": "Омония",
    "hl": "https://pictures.cdn.sports.ru/AhOqiSFjxDkWHhMLsISqZfQqGV9RvWW2Gs2pknsj8GI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdGFkZV9yZW5uZXNfMTc3NzgzMTU2My5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/03JrcFyrUM3-QoCqx98laqfSFTIVuS9J7bPvhnkCceM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hY19vbW9uaWFfbmljb3NpYV8xNzg1MTQ0NzI3LnBuZw.png"
   },
   {
    "t": "2027-01-21T20:00:00Z",
    "h": "Селтик",
    "a": "Марсель",
    "hl": "https://pictures.cdn.sports.ru/vc82wHRK_WyzQG2FCk7WqppdXgHrhwEeRk8tqbEqFXc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZWx0aWNfZmNfMTc1ODczOTA5OC5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/XVFIcV7KySaXcP4QiPgtWkxINB177S4i1RayUMBFjxI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbWFyc2VpbGxlXzE3NzU4MDQzNzEucG5n.png"
   },
   {
    "t": "2027-01-21T20:00:00Z",
    "h": "Лех",
    "a": "Торреенсе",
    "hl": "https://pictures.cdn.sports.ru/u_-7sX4DNYsLrP08Bg0rvBg_Ia9NuavWIq3cgMn7c-U/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ra3NfbGVjaF9wb3puYW5fMTc4ODUzMTI4NS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/35gTKfDMY399ejzTxEhdqFy-RjbM5DNzsgbUnk2NGeY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY3VfdG9ycmVlbnNlXzE3ODMzNDE2OTEucG5n.png"
   },
   {
    "t": "2027-01-21T20:00:00Z",
    "h": "Левски",
    "a": "Милан",
    "hl": "https://pictures.cdn.sports.ru/vHG2H5KU30LG-UIBW0hsc_IjZNfPFVOg5b63gAYzXnw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sZXZza2lfc29maWFfMTc4MTE2OTA5My5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/40JjiaVgZ6LjSe8C87S9JJr0oemW7qhExo4gyNCWt4M/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hY19taWxhbl8xNzUxODE1NTA5LnBuZw.png"
   },
   {
    "t": "2027-01-21T20:00:00Z",
    "h": "Кристал Пэлас",
    "a": "Спарта Прага",
    "hl": "https://pictures.cdn.sports.ru/zSljImLenJezfXXBjG8tNwf5qJwvVO7kWkqOeybCcms/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jcnlzdGFsX3BhbGFjZV8xNzY0NzU0ODkwLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/Y_LdUp08bzWNPUnnYrGMGqPMv0bljitSuAmW2nyVDII/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcGFydGFfcHJhZ3VlXzE3ODIyMDkwNzUucG5n.png"
   },
   {
    "t": "2027-01-21T20:00:00Z",
    "h": "АЗ Алкмар",
    "a": "Динамо Загреб",
    "hl": "https://pictures.cdn.sports.ru/hSAv3Jzy8AcpQHDV0b7clAVOS9O2M3HRpARViYoOhSs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hel9hbGttYWFyXzE3OTMwNTM2NTIucG5n.png",
    "al": "https://pictures.cdn.sports.ru/z2IeerJqjYrD70dvEuL7VpSmdksqGTl_WRylkAM-Qhs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9nbmtfZGluYW1vX3phZ3JlYl8xNzgxMDMyNDMyLnBuZw.png"
   },
   {
    "t": "2027-01-28T20:00:00Z",
    "h": "ОФИ",
    "a": "Лех",
    "hl": "https://pictures.cdn.sports.ru/IJVHrm5uMAuSHQnuTQW6wcgrFweyUORcjuABuQMNcRc/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vZmlfY3JldGVfZmNfMTc4ODUzMTc5MS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/u_-7sX4DNYsLrP08Bg0rvBg_Ia9NuavWIq3cgMn7c-U/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9ra3NfbGVjaF9wb3puYW5fMTc4ODUzMTI4NS5wbmc.png"
   },
   {
    "t": "2027-01-28T20:00:00Z",
    "h": "Омония",
    "a": "Бешикташ",
    "hl": "https://pictures.cdn.sports.ru/03JrcFyrUM3-QoCqx98laqfSFTIVuS9J7bPvhnkCceM/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hY19vbW9uaWFfbmljb3NpYV8xNzg1MTQ0NzI3LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/AW6OrO_oiI9-Iu75NGkkAFzwhb-v6o5UFXEfPjehYAQ/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iZXNpa3Rhc19qa18xNzgzNjczNjUzLnBuZw.png"
   },
   {
    "t": "2027-01-28T20:00:00Z",
    "h": "Бенфика",
    "a": "АЗ Алкмар",
    "hl": "https://pictures.cdn.sports.ru/B__T4RPTjMlodKntC9cpnWab35Oc9DYLvH6D1bDUhpA/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iZW5maWNhX2xpc2Jvbl8xNzU5MjU4NTAzLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/hSAv3Jzy8AcpQHDV0b7clAVOS9O2M3HRpARViYoOhSs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hel9hbGttYWFyXzE3OTMwNTM2NTIucG5n.png"
   },
   {
    "t": "2027-01-28T20:00:00Z",
    "h": "Хоффенхайм",
    "a": "Ференцварош",
    "hl": "https://pictures.cdn.sports.ru/GLoQoy7ZgCULLwZs3GQoiGHo3jxKdyRuo9mRc_9O1W0/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi8xODk5X2hvZmZlbmhlaW1fMTc4MzE4MzQyNi5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/iMmbfMDQOUAvdgg1fbJRyuTcWRwvuMdoSud-DBaq5ts/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9mZXJlbmN2YXJvc2lfdGNfMTc4MjI5NDkwOS5wbmc.png"
   },
   {
    "t": "2027-01-28T20:00:00Z",
    "h": "Ред Булл",
    "a": "Кристал Пэлас",
    "hl": "https://pictures.cdn.sports.ru/p5u2bZ4WEI1p2QCVdXlyrWHHsQc0nOjtNWOouxnbpp8/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yYl9zYWx6YnVyZ18xNzgyNTY3OTM1LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/zSljImLenJezfXXBjG8tNwf5qJwvVO7kWkqOeybCcms/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jcnlzdGFsX3BhbGFjZV8xNzY0NzU0ODkwLnBuZw.png"
   },
   {
    "t": "2027-01-28T20:00:00Z",
    "h": "Борнмут",
    "a": "Хапоэль Беер-Шева",
    "hl": "https://pictures.cdn.sports.ru/Vv7t40V27gu0lbdfhu1Qj_47vpIahskczMjMi-LjPfE/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9hZmNfYm91cm5lbW91dGhfMTc2NDc1MDU5OS5wbmc.png",
    "al": "https://pictures.cdn.sports.ru/SG_ZEqfhennSpELtBsz5ZHdUbKg69kxzlX_713bTULs/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9oYXBvZWxfYmVlcl9zaGV2YV8xNzUxNjUyMzEyLnBuZw.png"
   },
   {
    "t": "2027-01-28T20:00:00Z",
    "h": "Спарта Прага",
    "a": "Ренн",
    "hl": "https://pictures.cdn.sports.ru/Y_LdUp08bzWNPUnnYrGMGqPMv0bljitSuAmW2nyVDII/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zcGFydGFfcHJhZ3VlXzE3ODIyMDkwNzUucG5n.png",
    "al": "https://pictures.cdn.sports.ru/AhOqiSFjxDkWHhMLsISqZfQqGV9RvWW2Gs2pknsj8GI/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdGFkZV9yZW5uZXNfMTc3NzgzMTU2My5wbmc.png"
   },
   {
    "t": "2027-01-28T20:00:00Z",
    "h": "Сельта",
    "a": "Лиллестрем",
    "hl": "https://pictures.cdn.sports.ru/L_vA7S5aArnN9pPBySh_NKVZp0X5ua6KKkdjCLiJ-zY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9jZWx0YV9kZV92aWdvXzE3NTE5Mjg1ODUucG5n.png",
    "al": "https://pictures.cdn.sports.ru/WI0j87APPwAFhtYoUvWHyVwG811V_fg9VyVq-d-KwUg/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9saWxsZXN0cm9tX3NrLmpwZWc.png"
   },
   {
    "t": "2027-01-28T20:00:00Z",
    "h": "Ювентус",
    "a": "Реал Сосьедад",
    "hl": "https://pictures.cdn.sports.ru/HkAdbeLAaoouK6IWKikJIIOJ0li3y6KnMD-PMZES90w/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9qdXZlbnR1c190dXJpbl8xNzUxODE2ODk4LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/egxyd7cUGQiez62Y9mecj2GuoYLWmV5xK_aC3bGYDvY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9yZWFsX3NvY2llZGFkXzE3ODI4OTQzODIucG5n.png"
   },
   {
    "t": "2027-01-28T20:00:00Z",
    "h": "Сандерленд",
    "a": "Левски",
    "hl": "https://pictures.cdn.sports.ru/aMC0TiPMIkAs9V2P_s4lit9tTpQATVz68pEtBynl7yo/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zdW5kZXJsYW5kX2FmY18xNzc5NjEyMTA4LnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/vHG2H5KU30LG-UIBW0hsc_IjZNfPFVOg5b63gAYzXnw/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9sZXZza2lfc29maWFfMTc4MTE2OTA5My5wbmc.png"
   },
   {
    "t": "2027-01-28T20:00:00Z",
    "h": "Торреенсе",
    "a": "Олимпиакос",
    "hl": "https://pictures.cdn.sports.ru/35gTKfDMY399ejzTxEhdqFy-RjbM5DNzsgbUnk2NGeY/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9zY3VfdG9ycmVlbnNlXzE3ODMzNDE2OTEucG5n.png",
    "al": "https://pictures.cdn.sports.ru/e6h5Dcpuo7fn6BVcXEVRTrhnxBSx4F2j7d26YIq2m_I/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlhY29zX2ZjXzE3NTkzNDQ4NDMucG5n.png"
   },
   {
    "t": "2027-01-28T20:00:00Z",
    "h": "Лион",
    "a": "Байер",
    "hl": "https://pictures.cdn.sports.ru/vKk34o_0eCIlJuBdBMjC6MmYZ6bNwQNwkzEgvZ4-Mrk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9vbHltcGlxdWVfbHlvbl8xNzc3ODMxNDkwLnBuZw.png",
    "al": "https://pictures.cdn.sports.ru/F5l-Jmr7-9MqezsGpMauGMcIHLSvody5LKSBJFqfTJk/fill/64/64/no/1/czM6Ly9zcG9ydHMtYmFja2VuZC1zdGF0LXBpY3R1cmVzLXh3enltd3NyL1RFQU0vbWFpbi9iYXllcl9sZXZlcmt1c2VuXzE3NTkzNDUwMTAucG5n.png"
   }
  ],
  "url": "https://www.sports.ru/football/tournament/uel/"
 }
};
