# 单位速度参考

[单位默认表](../src/data/default-pieces.json)的「移动速度」和[导弹支援卡](../src/data/EffectCards.ts)的飞行速度均按 `∛参考时速（km/h） ÷ 2` 计算，再四舍五入保留一位小数，单位为世界单位/秒。100 km/h 对应游戏移速 2.3。卡牌上的速度只显示数值。

车辆优先采用公路最高速度，牵引装备采用载车或牵引速度。飞机采用公开的平飞或巡航速度，表中注明口径。采用高空马赫数时，以 Mach 1 ≈ 1,062 km/h 换算。英里/小时乘以 1.609344，节乘以 1.852。参考时速先取整，再计算游戏移速。同型号的对地卡和对空卡共用参考值。

指定型号缺少可核实的公开速度时，表中注明采用的估算值。

## 步兵和地面装备

| 单位 | 参考时速（km/h） | 游戏移速 | 取值依据 |
| --- | ---: | ---: | --- |
| 95式步枪兵 | 10 | 1.1 | 游戏平衡取值，使其比 191 式移动稍快 |
| 普通步兵（191式、M4A1） | 8 | 1.0 | 按轻装步兵的行军速度取值 |
| 狙击手（QBU-203、MK22） | 6 | 0.9 | 按携行狙击枪和配套装备的行军速度取值 |
| 反坦克步兵及便携防空步兵（红箭-12、标枪、前卫-12、毒刺） | 5 | 0.9 | 按携行发射器和弹药的行军速度取值 |
| 猛士三代 | 115 | 2.4 | 估算，参照猛士系列公开公路速度。[东风集团](https://www.dfmc.com.cn/news/company/news_20221012_1727.html) · [公开车速资料](https://hb.cri.cn/2018-11-09/1c5238f7-63a7-6ecf-3020-47c5405420d4.html) |
| 悍马 | 113 | 2.4 | 取 HMMWV M1097A2R 公路最高速度。[AM General 规格表](https://www.amgeneral.com/wp-content/uploads/2019/12/M1097A2R.pdf#page=2) |
| M-ATV | 105 | 2.4 | 换算厂商公布的 65 mph 最高速度。[奥什科什防务资料](https://oshkoshdefense.com/oshkosh-defense-to-introduce-m-atv-to-european-market-at-international-armoured-vehicles-exhibition/) |
| 59式中型坦克 | 50 | 1.8 | 估算，采用原型 T-54 系列公路速度。[美国陆军 59 式档案](https://odin.t2com.army.mil/WEG/Asset/b361384b4259815533a9c215f58c80d8) · [美国国防部年度报告](https://history.defense.gov/Portals/70/Documents/annual_reports/1983_DoD_AR.pdf#page=358) |
| 63A 式水陆两用坦克 | 64 | 2.0 | 采用公开陆上参考速度。[装备参考资料](https://www.mnd.gov.tw/File/7578#page=15) |
| 15式轻型坦克 | 70 | 2.1 | 公路速度估算。[美国陆军 15 式档案](https://odin.t2com.army.mil/WEG/Asset/fe2c3f83f29f6b6b5b783d842a777d27) |
| 96式主战坦克 | 70 | 2.1 | 取 96A 公路速度。[美国陆军 ZTZ-96A 档案](https://odin.t2com.army.mil/WEG/Asset/a294bc93731957f4fbdc3453631fe072) |
| 99式主战坦克 | 70 | 2.1 | 取 99A 公路参考速度。[美国陆军中国陆军装备参考图表](https://www.scribd.com/document/619718227/gta20-10-002rry) |
| 100式主战坦克、100式支援战车 | 70 | 2.1 | 估算，两车采用同系列底盘的统一参考值，参照 96A 同级履带车辆。[中国国防部装备公开介绍](https://www.mod.gov.cn/gfbw/wzll/yw_214068/16407637.html) · [美国陆军 ZTZ-96A 档案](https://odin.t2com.army.mil/WEG/Asset/a294bc93731957f4fbdc3453631fe072) |
| M10 布克战车 | 64 | 2.0 | 美军公布 40 mph。[美国陆军](https://www.army.mil/article/275419) |
| M1 主战坦克 | 68 | 2.0 | 取 M1A1 / M1A2 系列公路速度 42 mph。[美国陆军装备手册](https://asc.army.mil/docs/wsh2/2020-2021-wsh.pdf#page=61) |
| 04A 式履带步战车 | 65 | 2.0 | 公路参考值。[美国陆军中国陆军装备参考图表](https://www.scribd.com/document/619718227/gta20-10-002rry) |
| 红箭-10 履带式发射车 | 65 | 2.0 | 估算，采用 04A 履带底盘的公路参考值。[美国陆军底盘资料](https://odin.t2com.army.mil/WEG/Asset/1f041f16eb681274d158e2ae1395216b) |
| M2 步兵战车 | 61 | 2.0 | 取 M2 系列公路速度 38 mph。[美国陆军装备手册](https://asc.army.mil/docs/wsh2/2007-wsh.pdf#page=73) |
| PCL-171 | 120 | 2.5 | 采用公开的六轮底盘陆上参考速度。[装备资料](https://www.mnd.gov.tw/File/39868#page=2) |
| PCL-181 | 90 | 2.2 | 公路参考值。[美国陆军外军研究办公室](https://g2webcontent.z2.web.core.usgovcloudapi.net/OEE/OE%20Watch/2020/OE%20Watch%2C%20Vol%2010%2C%20Issue%2008%20August%202020.pdf#page=38) |
| PLZ-05 | 55 | 1.9 | 估算，按重型履带自行火炮取值。[公开装备资料](https://www.mnd.gov.tw/en/File/48913#page=161) |
| M777 | 80 | 2.2 | 估算，取牵引行驶速度。[美国陆军 M777 资料](https://www.army.mil/article/22037/milestone_reached_as_troops_receive_500th_m777a2_howitzer) |
| M109 | 61 | 2.0 | 取 M109A7 平坦路面速度。[美国陆军](https://www.army.mil/article/273189/position_areas_for_artillery_paa_analysis_in_severely_restricted_terrain) |
| ZBL-08 | 100 | 2.3 | 公路参考值。[台湾地区防务部门公开刊物](https://www.mnd.gov.tw/NewUpload/202308/P24-46%E5%85%B1%E8%BB%8D%E4%B8%AD%E5%9E%8B_041338.pdf#page=6) |
| 斯特赖克 | 97 | 2.3 | 公路速度 60 mph。[美国陆军装备手册](https://asc.army.mil/docs/wsh2/2018-wsh.pdf#page=116) |
| ACV-30 | 105 | 2.4 | 换算厂商公布的陆上最高速度 65 mph 参考下限。[BAE Systems 规格表](https://www.baesystems.com/dam/jcr%3A50ef73e5-7d8b-4d25-8148-b3d584bab3b6#page=1) |
| PGZ-09 | 65 | 2.0 | 估算，取 04A 级履带底盘公路速度。[美国陆军装备资料](https://odin.t2com.army.mil/DATE/5b0c52ae77b5b8b0e1750dc286a4be93) |
| M163 火神 | 56 | 1.9 | 公路参考速度 35 mph。[美国陆军装备资料存档](https://man.fas.org/dod-101/sys/land/docs/m163.htm) |
| 红旗-17 | 65 | 2.0 | 估算，采用履带型底盘同类公路速度。[美国陆军装备资料](https://odin.t2com.army.mil/DATE/5b0c52ae77b5b8b0e1750dc286a4be93) |
| AN/TWQ-1 复仇者 | 105 | 2.4 | 估算，采用较重的悍马载车公路参考值。[AM General 规格表](https://www.amgeneral.com/wp-content/uploads/2019/12/M1097A2R.pdf#page=2) · [美国陆军](https://www.amcom.army.mil/News/Articles/Article/1785400/letterkenny-army-depot-completes-72nd-avenger-in-support-of-deterrence-mission-i/) |
| 625 型弹炮结合近程防空系统 | 100 | 2.3 | 估算，参照 ZBL-08 同级轮式底盘。[台湾地区防务部门公开刊物](https://www.mnd.gov.tw/NewUpload/202308/P24-46%E5%85%B1%E8%BB%8D%E4%B8%AD%E5%9E%8B_041338.pdf#page=6) |
| M-SHORAD | 97 | 2.3 | 估算，采用斯特赖克底盘公路速度。[美国陆军防空装备手册](https://rdl.train.army.mil/catalog-ws/view/100.ATSC/FB12BA8E-A70A-4C54-88F5-88AC7277BBB1-1659012885821/fm3_01x44.pdf#page=61) · [美国陆军装备手册](https://asc.army.mil/docs/wsh2/2018-wsh.pdf#page=116) |
| 红旗-16F | 80 | 2.2 | 估算，参照同类重型轮式发射车的公路速度。[美国陆军装备资料](https://odin.t2com.army.mil/DATE/5b0c52ae77b5b8b0e1750dc286a4be93) · [阿塞拜疆国际防务展 HQ-9BE 介绍](https://adex.az/en/news/azerbaijan-deploys-new-chinese-hq-9be-air-defense-systems-to-extend-range-beyond-russian-s-300-limits-20740) |
| 爱国者 | 100 | 2.3 | 取 M983A4 发射装置牵引车的公路最高速度。[Oshkosh M983A4 规格](https://oshkoshdefense.com/wp-content/uploads/2018/12/17316_HEMTT-A4-PatriotTractor_LowRes_4.29.2015.pdf#page=2) |
| 红旗-9 | 80 | 2.2 | 估算，采用出口型 HQ-9BE 发射车的公开参考速度。[阿塞拜疆国际防务展 HQ-9BE 介绍](https://adex.az/en/news/azerbaijan-deploys-new-chinese-hq-9be-air-defense-systems-to-extend-range-beyond-russian-s-300-limits-20740) |
| 台风中程打击系统 | 80 | 2.2 | 估算，参考同类重型牵引车规格后采用牵引状态的速度。[Oshkosh M983A4 规格](https://oshkoshdefense.com/wp-content/uploads/2018/12/17316_HEMTT-A4-PatriotTractor_LowRes_4.29.2015.pdf#page=2) |
| 89式 122 毫米自行火箭炮 | 50 | 1.8 | 取公开资料中的 PHZ-89 公路参考值。[澳大利亚陆军公开训练资料](https://date.army.gov.au/sites/default/files/2024-02/DATE%20Battlebook%20-Part%202%20ORBATS%20and%20Equip.pdf#page=63) |
| PTZ-89 | 55 | 1.9 | 公路速度估算。[美国陆军 PTZ-89 档案](https://odin.t2com.army.mil/WEG/Asset/9fa9d22444ba435cae5507d93b8aec33) |
| M142 | 94 | 2.3 | 装备手册公路最高速度。[美国陆军装备手册](https://asc.army.mil/docs/wsh2/2020-2021-wsh.pdf#page=206) |

## 飞机

| 单位 | 参考时速（km/h） | 游戏移速 | 取值依据 |
| --- | ---: | ---: | --- |
| 直-9W | 280 | 3.3 | 估算，参照 AS365 / 直-9 原型的最大巡航速度。[美国海军陆战队装备手册存档](https://www.area31.net.br/downloads/MCIA-BrazilHandbook.pdf#page=169) |
| AH-6 小鸟 | 233 | 3.1 | 最大巡航速度 126 节。[波音](https://www.boeing.com/defense/military-rotorcraft/ah-6-little-bird) |
| 直-19 | 280 | 3.3 | 估算，采用公开训练资料的最高速度参考值。[澳大利亚陆军公开训练资料](https://date.army.gov.au/sites/default/files/2025-01/Olvanan%20Southern%20Fleet%20Marine%20Expeditionary%20Force%20Red%20Book.pdf#page=35) |
| AH-1Z 蝰蛇 | 370 | 3.6 | 厂商最高指示空速 200 节，折为参考值。[贝尔规格表](https://de.bellflight.com/-/media/site-specific/bell-flight/documents/products/ah-1z/bell-ah-1z-fact-sheet.pdf?hash=A4711430012748B08C4EBC60E2D3ACB1&la=en#page=2) |
| 直-10 | 290 | 3.3 | 估算，参照 AH-64 等同级攻击直升机的最大平飞速度。[波音 AH-64E 规格](https://www.boeing.com/defense/military-rotorcraft/ah-64-apache) |
| AH-64 阿帕奇 | 279 | 3.3 | 取厂商公布的 AH-64E 最大平飞速度下限 150 节。[波音 AH-64E 规格](https://www.boeing.com/defense/military-rotorcraft/ah-64-apache) |
| 歼-10(空)、歼-10(地) | 1912 | 6.2 | 估算，采用 Mach 1.8 级参考速度。[美国国防情报局《中国军力》](https://www.dia.mil/Portals/110/Images/News/Military_Powers_Publications/China_Military_Power.pdf#page=98) |
| F-16(空)、F-16(地) | 2124 | 6.4 | 取高空 Mach 2 换算。[美国空军 F-16 规格](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104505/f-16-fighting-falcon/) |
| A-10 | 676 | 4.4 | 采用 A-10C 公布的 420 mph。[美国空军](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104490/a-10c-thunderbolt-ii/) |
| AV-8B「鹞 II」 | 1041 | 5.1 | 取厂商公布的 647 mph。[波音机型史](https://www.boeing.com/content/dam/boeing/v2/company/history/pdf/Boeing_Products.pdf#page=70) |
| 强-5 | 1210 | 5.3 | 取公开的最大平飞速度。[Nanchang Q-5 - Wikipedia](https://en.wikipedia.org/wiki/Nanchang_Q-5) |
| 歼-20 | 2124 | 6.4 | 估算，采用 Mach 2 级参考速度。[美国国防情报局《中国军力》](https://www.dia.mil/Portals/110/Images/News/Military_Powers_Publications/China_Military_Power.pdf#page=98) |
| F-22 | 2124 | 6.4 | 采用官方公布的 Mach 2 级参考速度。[美国空军](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104506/f-22-raptor/) |
| 歼-35A | 1912 | 6.2 | 估算，按同类中型战斗机的 Mach 1.6–1.8 取上限作为游戏参考。[美国空军 F-35A 规格](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/478441/f-35a-lightning-ii/) · [美国国防情报局《中国军力》](https://www.dia.mil/Portals/110/Images/News/Military_Powers_Publications/China_Military_Power.pdf#page=98) |
| F-35A | 1699 | 6.0 | 取 Mach 1.6 换算。[美国空军 F-35A 规格](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/478441/f-35a-lightning-ii/) |
| F-15 | 2575 | 6.9 | 取波音公布的 2,575 km/h 参考下限。[波音机型史](https://www.boeing.com/content/dam/boeing/v2/company/history/pdf/Boeing_Products.pdf#page=101) |
| 歼-11 | 2124 | 6.4 | 估算，采用 Mach 2 级参考速度。[美国国防情报局《中国军力》](https://www.dia.mil/Portals/110/Images/News/Military_Powers_Publications/China_Military_Power.pdf#page=98) |
| F-14 | 2485 | 6.8 | 取 F-14A 公布的 1,544 mph。[美国海军航空博物馆](https://www.history.navy.mil/content/history/museums/nnam/explore/collections/aircraft/f/f-14a-tomcat.html) |
| 歼-8 | 2339 | 6.6 | 采用公开的基本型最大飞行速度。[辽宁省国防动员办公室歼-8 资料](https://rfb.ln.gov.cn/rfb/rfzs/A11060D9304544EE9A881BA71145F0D5/index.shtml) |
| 歼-7 | 2124 | 6.4 | 估算，采用 Mach 2 级参考速度。[美国国防情报局《中国军力》](https://www.dia.mil/Portals/110/Images/News/Military_Powers_Publications/China_Military_Power.pdf#page=98) |
| 歼侦-8F | 2339 | 6.6 | 估算，采用歼-8 系列的参考速度。[辽宁省国防动员办公室歼-8 资料](https://rfb.ln.gov.cn/rfb/rfzs/A11060D9304544EE9A881BA71145F0D5/index.shtml) |
| U-2 | 660 | 4.4 | 取 U-2S 公布的 410 mph。[美国空军](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104560/u-2stu-2s/) |
| RQ-4 | 574 | 4.2 | 取官方公布的 310 节。[美国空军](https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104516/rq-4-global-hawk/mod/rq-4-global-hawk/) |
| 歼轰-7A 飞豹 | 1805 | 6.1 | 估算，沿用歼轰-7 系列 Mach 1.7 级参考速度。[美国国防情报局《中国军力》](https://www.dia.mil/Portals/110/Images/News/Military_Powers_Publications/China_Military_Power.pdf#page=98) |
| F-117A 夜鹰 | 1101 | 5.2 | 取最高巡航速度 684 mph。[美国空军国家博物馆](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/198056/lockheed-f-117a-nighthawk/) |
| F/A-18(地) | 1805 | 6.1 | 取 F/A-18A–D 的 Mach 1.7+ 参考下限。[美国海军](https://www.navy.mil/Resources/Fact-Files/Display-FactFiles/Article/2383479/fa-18a-d-hornet-and-fa-18ef-super-hornet-strike-fighter/) |

## 导弹支援卡

| 单位 | 参考时速（km/h） | 游戏飞行速度 | 取值依据 |
| --- | ---: | ---: | --- |
| 东风-11 | 5310 | 8.7 | 估算，参照同类短程弹道导弹的 Mach 5 量级。[美国国防部 DF-11 分类](https://media.defense.gov/2024/Dec/18/2003615520/-1/-1/0/MILITARY-AND-SECURITY-DEVELOPMENTS-INVOLVING-THE-PEOPLES-REPUBLIC-OF-CHINA-2024%20.PDF#page=78) · [美国空军大学参考资料](https://www.govinfo.gov/content/pkg/GOVPUB-D301-PURL-LPS20367/pdf/GOVPUB-D301-PURL-LPS20367.pdf#page=215) |
| 战斧 | 885 | 4.8 | 将公开的最高飞行速度 550 mph 换算为 km/h。[美国空军测试资料](https://media.defense.gov/2017/Apr/07/2001728332/-1/-1/1/AFD-170407-554-018.pdf#page=1) |
