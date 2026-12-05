import { isEffectCard } from '../data/EffectCards';
import type { CardDef, MissileVariant } from '../data/EffectCards';
import { pieceFamily } from '../models/PieceDesign';
import { getLanguage, type Language, type Translation } from './Language';

const descriptions = new Map<string, Translation>([
  ['M1129斯崔克自行迫击炮车', ['M1129 是斯崔克八轮装甲车的迫击炮型，炮位位于车体后部的敞口炮舱。', 'The M1129 is the mortar carrier in the eight-wheeled Stryker family. Its mortar sits in an open rear compartment.']],
  ['M1128斯崔克机动火炮', ['M1128 是斯崔克机动火炮系统，八轮车体上装有低矮炮塔和长身管主炮。', 'The M1128 Stryker Mobile Gun System carries a low-profile turret and a long-barreled gun on an eight-wheeled hull.']],
  ['红旗-22防空导弹', ['红旗-22 是车载地空导弹系统。', 'The HQ-22 is a vehicle-mounted surface-to-air missile system.']],
  ['THAAD萨德反导系统', ['萨德是美国的末段高空区域防御系统。', 'THAAD stands for Terminal High Altitude Area Defense.']],
  ['M249班用机枪手', ['M249 是美军步兵班使用的班用自动武器。', 'The M249 is a squad automatic weapon carried by US infantry.']],
  ['M252迫击炮组', ['M252 是由步兵炮组携行的中型迫击炮。', 'The M252 is a medium mortar crewed by infantry.']],
  ['F-15E-对地', ['F-15E「攻击鹰」是 F-15 系列的双座战斗攻击机。', 'The F-15E Strike Eagle is a two-seat strike variant of the F-15.']],
  ['MQ-9A察打一体无人机', ['MQ-9A「死神」是用于侦察与对地攻击的长航时无人机。', 'The MQ-9A Reaper is a long-endurance remotely piloted aircraft used for reconnaissance and strike missions.']],
  ['FGM-148空降标枪步兵', ['携带 FGM-148「标枪」的空降步兵。C-17A「环球霸王 III」可运送伞兵及其装备。', 'Airborne infantry carrying the FGM-148 Javelin. The C-17A Globemaster III can deliver paratroopers and their equipment.']],
  ['PCL-191远程火箭炮', ['轮式底盘搭载成组的箱式发射器。', 'A wheeled rocket artillery vehicle with boxed launcher pods.']],
  ['歼-16-对地', ['歼-16 是双发、双垂尾的多用途战机。', 'The J-16 is a twin-engine, twin-tail multirole aircraft.']],
  ['攻击-11隐身无人机', ['攻击-11 是采用无尾飞翼布局的无人攻击机。', 'The GJ-11 is an uncrewed strike aircraft with a tailless flying-wing design.']],
  ['ZBD-03空降战车', ['ZBD-03 是供空降部队使用的轻型履带式战车。', 'The ZBD-03 is a light tracked fighting vehicle for airborne troops.']],
  ['191式步枪兵', ['191式自动步枪（QBZ-191）是中国研制的步兵制式步枪，采用弹匣位于握把前方的常规布局。', 'The QBZ-191 is a Chinese service rifle. Its magazine sits ahead of the grip in a conventional layout.']],
  // 装备资料见 https://odin.t2com.army.mil/WEG/Asset/7e6a65b6792ebaa849f8b0f737365fa9
  ['63A式水陆两用坦克', ['63A 式是中国在 63 式基础上改进的水陆两用轻型坦克，采用舟形车体和喷水推进装置，配备 105 毫米线膛炮。', 'The Type 63A is a Chinese amphibious light tank developed from the Type 63. It has a boat-shaped hull, waterjets, and a 105 mm rifled gun.']],
  // 装备资料见 https://www.pae.marines.mil/Media/Article/Article/4592814/usmc-takes-receipt-of-first-production-acv-30/
  ['ACV-30火力支援型', ['ACV-30 是美国海军陆战队 ACV 八轮两栖战车的火力支援型，配备 30 毫米机炮炮塔，用于为登陆步兵提供火力支援。', 'The ACV-30 is the fire-support variant of the U.S. Marine Corps’ eight-wheeled Amphibious Combat Vehicle. Its turret mounts a 30 mm cannon to support infantry ashore.']],
  // 装备资料见 https://odin.t2com.army.mil/WEG/Asset/1f041f16eb681274d158e2ae1395216b
  ['红箭-10履带式反坦克导弹车', ['红箭-10 履带式发射车采用 04A 式步战车底盘，车顶装有两组箱式发射器。红箭-10 用于对付装甲车辆和低空低速目标。', 'The tracked HJ-10 carrier uses a ZBD-04A chassis and two box launcher banks. The HJ-10 was developed to engage armored vehicles and low, slow aircraft.']],
  // 装备资料见 https://oshkoshdefense.com/vehicles/mine-resistant-ambush-protected-mrap/
  ['M-1117安全装甲车', ['M-1117 是美国的四轮安全装甲车，采用倾斜装甲车体和封闭式小炮塔。', 'The American M1117 Armored Security Vehicle has four wheels, a sloped hull and a compact enclosed turret.']],
  ['M-ATV防地雷反伏击车', ['M-ATV 是奥什科什研制的防地雷反伏击全地形车，用于防护巡逻和人员运输。部分车型配备带防护盾的车顶枪位。', 'The Oshkosh M-ATV is a mine-resistant, ambush-protected all-terrain vehicle for protected patrols and transport. Some variants carry a shielded roof gun station.']],
  // 装备资料见 https://eng.mod.gov.cn/xb/Home/Focus/4828656.html
  ['89式122毫米自行火箭炮', ['PHZ-89 是中国研制的履带式自行火箭炮，配备 122 毫米多管火箭发射装置，用于炮兵火力支援。', 'The PHZ-89 is a Chinese tracked rocket artillery vehicle equipped with a 122 mm multiple rocket launcher for artillery support.']],
  // 装备资料见 https://odin.t2com.army.mil/WEG/Asset/9fa9d22444ba435cae5507d93b8aec33
  ['PTZ-89自行反坦克炮', ['PTZ-89 是中国研制的履带式自行反坦克炮，主武器为一门 120 毫米滑膛炮，用于对付坦克等装甲车辆。', 'The PTZ-89 is a Chinese tracked tank destroyer armed with a 120 mm smoothbore gun. It was developed to engage tanks and other armored vehicles.']],
  // 装备资料见 https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/195855/fairchild-republic-a-10a-thunderbolt-ii/
  ['A-10 对地攻击机', ['A-10「雷电 II」是美国研制的对地攻击机，配备 GAU-8/A 型 30 毫米机炮，主要为地面部队提供近距空中支援。', 'The A-10 Thunderbolt II is a U.S. ground-attack aircraft designed for close air support. It is armed with a 30 mm GAU-8/A cannon.']],
  ['强-5 攻击机', ['强-5 是中国在歼-6 基础上研制的单座双发超音速强击机，采用两侧进气和尖锐机头，主要用于对地近距空中支援。', 'The Nanchang Q-5 (NATO reporting name Fantan) is a Chinese single-seat, twin-engine supersonic attack aircraft developed from the J-6. With side intakes and a pointed nose, it was built for close air support.']],
  // 装备资料见 https://www.army.mil/article/262457
  ['M142自行火箭炮', ['M142「海马斯」是美国研制的轮式高机动火箭炮系统，可发射多管火箭炮系列的火箭弹和导弹。', 'The M142 HIMARS is a U.S. wheeled artillery launcher that fires rockets and missiles from the Multiple Launch Rocket System family.']],
  ['95式步枪列兵', ['95式自动步枪是中国研制的制式步枪。1997 年，驻港部队进驻香港时公开携行该枪。它主要供步兵单兵使用。', "The Type 95 is a Chinese service rifle for infantry. It was publicly carried by the Hong Kong Garrison when it entered Hong Kong in 1997."]],
  ['M4A1卡宾枪步兵', ['M4A1 由美国 M4 卡宾枪改进而来，属于从 M16 发展出的枪族，主要作为美军的单兵武器使用。', "The M4A1 is a U.S. service carbine developed from the M4, part of the M16 family of rifles."]],
  ['红箭-12（HJ-12）', ['红箭-12 由中国北方工业研制，属于红箭反坦克导弹系列，供步兵对付坦克等装甲目标。', "Developed by China's Norinco, the HJ-12 is part of the Red Arrow anti-tank missile family. It gives infantry a weapon against tanks and other armored vehicles."]],
  ['FGM-148“标枪”', ['FGM-148「标枪」是美国研制的便携式反坦克导弹。美陆军首支部队于 1996 年列装，主要用于步兵反装甲作战。', "The FGM-148 Javelin is a U.S. portable anti-tank missile for infantry. The first U.S. Army unit received it in 1996."]],
  ['QBU-203型7.62毫米高精度狙击步枪', ['QBU-203 是中国研制的高精度狙击步枪，用于单兵精确射击任务。', "The QBU-203 is a Chinese sniper rifle intended for precision shooting."]],
  ['MK22先进狙击步枪（ASR）', ['MK22 源于美国先进狙击步枪项目。美国海军陆战队将其用于狙击手的远距离精确射击任务。', "The MK22 grew out of the U.S. Advanced Sniper Rifle program. The U.S. Marine Corps uses it for long-range precision shooting."]],
  ['前卫-12（QW-12）便携式防空导弹', ['前卫-12 属于中国研制的前卫防空导弹系列，为步兵提供近程防空能力。', "The QW-12 belongs to China's Vanguard family of missiles. It provides infantry with short-range air defense."]],
  ['FIM-92“毒刺”（Stinger）便携式防空导弹', ['FIM-92「毒刺」是美国在冷战时期研制的便携式防空导弹，用于拦截低空目标。', "The FIM-92 Stinger is a U.S. portable air defense missile developed during the Cold War to intercept low-flying aircraft."]],
  // 装备资料见 https://www.dfmc.com.cn/news/company/news_20221012_1727.html
  ['猛士三代', ['猛士三代是东风研制的防护型高机动军车平台，包括六轮构型，可用于人员运输、巡逻和专用任务。', 'Dongfeng’s third-generation Mengshi is a protected tactical vehicle platform with six-wheeled variants for transport, patrol, and specialized roles.']],
  ['悍马', ['HMMWV「悍马」是美国研制的多用途军车，1980 年代进入美军服役，用于人员运输、勤务和巡逻等任务。', "The U.S. military introduced the multipurpose HMMWV in the 1980s for personnel transport, patrol and support duties."]],
  ['59式中型坦克', ['59 式是新中国早期批量生产的中型坦克，1959 年公开亮相，长期用于陆军装甲部队。', "The Type 59 was one of China's early mass-produced medium tanks. It appeared in public in 1959 and served with the army's armored units for many years."]],
  ['15式轻型坦克', ['15 式是中国研制的轻型坦克，2018 年由国防部确认已列装，面向山地、高原等环境的装甲作战任务。', "China confirmed the Type 15 was in service in 2018. It is a light tank intended for armored operations in mountainous and high-altitude terrain."]],
  ['96主战坦克', ['96 式是中国研制的主战坦克，1999 年曾参加国庆阅兵。该系列用于陆军装甲部队，后来发展出 96A 改型。', "The Chinese Type 96 main battle tank appeared in the 1999 National Day parade. The series serves in armored units and later produced the Type 96A."]],
  ['99式主战坦克', ['99 式源于中国第三代主战坦克研制项目，用于陆军装甲突击，后续发展出 99A 改型。', "The Type 99 came out of China's third-generation main battle tank program. It is intended for armored assaults and was later developed into the Type 99A."]],
  // 两型装备资料见 https://www.mod.gov.cn/gfbw/wzll/yw_214068/16407637.html
  ['100式主战坦克', ['100 式是中国研制的履带式主战坦克，于 2025 年九三阅兵公开亮相，是新一代装甲突击装备的主要平台。', 'The Type 100 is a Chinese tracked main battle tank that debuted at the September 2025 parade. It is the main vehicle in a new family of armored assault vehicles.']],
  ['100式支援战车', ['100 式支援战车是与 100 坦克配套的履带式伴随支援装备，于 2025 年九三阅兵一同亮相，用于为装甲部队提供伴随支援。', 'The Type 100 support fighting vehicle is a tracked companion vehicle for the Type 100 tank. The two appeared together at the September 2025 parade.']],
  ['M10“布克”战车', ['M10「布克」源于美国陆军的机动防护火力项目，原计划为步兵旅提供直接火力支援。名称纪念两位姓布克的美国军人。', "The M10 Booker came from the U.S. Army's Mobile Protected Firepower program, which sought direct fire support for infantry brigades. It honors two U.S. service members named Booker."]],
  ['M1主战坦克', ['M1「艾布拉姆斯」于 1980 年进入美国陆军，用于装甲部队的地面作战。该系列后来发展出 M1A1、M1A2 等改型。', "The M1 Abrams entered U.S. Army service in 1980 as a main battle tank for armored ground operations. Later variants include the M1A1 and M1A2."]],
  ['04A式履带步战车', ['04A 式是中国研制的步兵战车，曾在 2015 年胜利日阅兵中亮相，用于运送机械化步兵并提供伴随火力支援。', "The Chinese ZBD-04A infantry fighting vehicle appeared in the 2015 Victory Day parade. It carries mechanized infantry and provides fire support."]],
  ['M2步兵战车', ['M2「布雷德利」是美国研制的步兵战车，名称纪念陆军将领奥马尔·布雷德利。其任务包括运送机械化步兵和提供火力支援。', "The M2 Bradley is named after U.S. Army General Omar Bradley. Its roles include transporting mechanized infantry and providing fire support."]],
  // 装备资料见 https://www.mnd.gov.tw/File/39868#page=2
  ['PCL-171型车载榴弹炮', ['PCL-171 是中国研制的轻型车载榴弹炮，采用猛士三代六轮双排底盘，车尾装有 122 毫米榴弹炮，用于机动火力支援。', 'The PCL-171 is a Chinese lightweight truck-mounted howitzer. It uses a six-wheeled, double-cab Mengshi III chassis with a rear-mounted 122 mm gun for mobile fire support.']],
  // 装备资料见 https://odin.t2com.army.mil/WEG/Asset/PCL-181_
  ['PCL-181型车载加榴炮', ['PCL-181 是中国研制的车载加榴炮，采用六轮卡车底盘，车尾装有 155 毫米加榴炮，用于炮兵的间接火力支援。', 'The PCL-181 is a Chinese truck-mounted howitzer. Its six-wheeled truck chassis carries a rear-mounted 155 mm gun for indirect fire support.']],
  ['PLZ-05自行榴弹炮', ['PLZ-05 是中国研制的自行加榴炮，曾在 2015 年胜利日阅兵中亮相，用于机动炮兵的间接火力支援。', "The Chinese PLZ-05 self-propelled howitzer appeared in the 2015 Victory Day parade. It provides indirect fire support for mobile artillery units."]],
  ['M777榴弹炮', ['M777 是英国 BAE 系统公司为美国陆军和海军陆战队研制的轻型榴弹炮，用于为地面部队提供间接火力支援。', "BAE Systems developed the lightweight M777 howitzer for the U.S. Army and Marine Corps. It provides indirect fire support to ground forces."]],
  ['M109自行榴弹炮', ['M109 系列于 1960 年代开始交付美国陆军，用于随地面部队机动并提供炮兵支援。后续改型包括 M109A6「帕拉丁」。', "The U.S. Army began receiving the M109 in the 1960s. It provides artillery support for mobile ground forces. Later models include the M109A6 Paladin."]],
  ['ZBD-86步兵战车', ['ZBD-86 是履带式步兵战车，车体前部倾斜，低矮炮塔装有短身管主炮。', 'The ZBD-86 is a tracked infantry fighting vehicle with a sloping bow and a short-barreled gun in a low turret.']],
  ['ZSL-92式轮式步兵战车', ['ZSL-92 式轮式步兵战车采用六轮底盘，车顶装有小型机炮塔。', 'The ZSL-92 wheeled infantry fighting vehicle has a six-wheel chassis and a compact autocannon turret.']],
  ['ZBL-08式轮式步兵战车', ['ZBL-08 是中国 08 式装甲车族中的步兵战车型号。该型号曾参加 2017 年建军九十周年阅兵，用于运送步兵并提供伴随火力。', "The ZBL-08 is the infantry fighting vehicle of China's Type 08 family. It appeared in the army's 90th anniversary parade in 2017 and carries and supports infantry."]],
  ['“斯特赖克”装甲车', ['「斯特赖克」是美国陆军在 21 世纪初引入的装甲车辆系列，衍生型号涵盖步兵运输、侦察和指挥等任务。', "The U.S. Army introduced the Stryker family in the early 2000s. Variants serve in infantry transport, reconnaissance and command roles."]],
  ['直-9W', ['直-9W 由中国直-9 通用直升机发展而来，曾于 1999 年国庆阅兵亮相，用于对地火力支援。', "The Z-9W is an armed derivative of China's Z-9 utility helicopter. It appeared in the 1999 National Day parade and provides air-to-ground support."]],
  ['直-19', ['直-19 是中国研制的轻型武装侦察直升机，曾参加 2015 年胜利日阅兵，主要承担武装侦察任务。', "The Z-19 is a Chinese light armed reconnaissance helicopter. It appeared in the 2015 Victory Day parade and is primarily used for armed reconnaissance."]],
  ['直-10', ['直-10 是中国研制的专用武装直升机，曾参加 2015 年胜利日阅兵，主要用于反装甲和火力支援。', "The Z-10 is a Chinese attack helicopter that appeared in the 2015 Victory Day parade. Its primary roles are anti-armor operations and fire support."]],
  ['AH-6 小鸟', ['AH-6「小鸟」是美国「小鸟」系列的轻型武装直升机，用于为特种作战部队提供空中火力支援。', "The AH-6 is the armed member of the U.S. Little Bird helicopter family. It provides air support to special operations forces."]],
  ['AH-1Z 蝰蛇', ['AH-1Z「蝰蛇」由贝尔 AH-1 系列发展而来，供美国海军陆战队执行护航和对地火力支援任务。', "The AH-1Z Viper was developed from Bell's AH-1 family for U.S. Marine Corps escort and air-to-ground support missions."]],
  ['AH-64 阿帕奇', ['AH-64「阿帕奇」由美国研制，后续发展出 AH-64D 和 AH-64E 等型号，主要承担反装甲与近距离火力支援任务。', "The U.S. AH-64 Apache performs anti-armor and close support missions. Later variants include the AH-64D and AH-64E."]],
  ['625型弹炮结合近程防空系统', ['625 型由中国研制，同系列的 625E 曾公开亮相，主要用于为机动部队提供近程防空。', "The Chinese Type 625 family, which includes the publicly exhibited 625E, provides short-range air defense for maneuvering forces."]],
  ['红旗-17防空导弹', ['红旗-17 是中国陆军采用的机动防空导弹系统，主要承担近程防空。同系列还包括外贸型号 HQ-17AE。', "The Chinese army uses the mobile HQ-17 for short-range air defense. The family includes the HQ-17AE export variant."]],
  ['PGZ-09式双管35mm自行高炮', ['PGZ-09 是中国研制的自行高炮，用于为地面部队提供机动近程防空。', "The PGZ-09 is a Chinese self-propelled gun developed to provide short-range air defense for moving ground forces."]],
  ['M-SHORAD 近程防空系统', ['M-SHORAD 是美国陆军在斯特赖克系列基础上发展的机动防空系统，用于保护机动部队免受近距离空中威胁。', "The U.S. Army developed M-SHORAD from the Stryker family to protect maneuvering forces against nearby air threats."]],
  ['AN/TWQ-1 复仇者', ['AN/TWQ-1「复仇者」由美国在 20 世纪 80 年代发展，用于为地面部队提供机动近程防空。', "The United States developed the AN/TWQ-1 Avenger in the 1980s to give ground forces mobile short-range air defense."]],
  ['M163 火神防空车', ['M163「火神」是美国陆军在 20 世纪 60 年代引入的自行高炮，主要用于保护地面部队免受低空威胁。', "The U.S. Army introduced the M163 Vulcan in the 1960s to defend ground forces from low-altitude air threats."]],
  ['歼-10', ['歼-10 是中国自主研制的多用途战斗机，后续发展出多个改型，用于制空和对地作战。', "The J-10 is a Chinese multirole fighter. Variants evolved to carry out air superiority and strike missions."]],
  ['F-16', ['F-16「战隼」从美国的轻型战斗机项目发展而来，早期作战型于 1979 年交付美国空军。该系列用于空战和对地任务。', "The F-16 Fighting Falcon grew out of the U.S. lightweight fighter program. The first operational version was delivered to the U.S. Air Force in 1979. It serves in air combat and strike roles."]],
  // 机型资料见 https://www.navair.navy.mil/product/AV-8B-Harrier
  ['AV-8B“鹞II”攻击机', ['AV-8B「鹞 II」是麦克唐纳·道格拉斯研制的单座轻型攻击机，具备短距起飞和垂直降落能力，主要为美国海军陆战队提供近距空中支援。', 'McDonnell Douglas developed the AV-8B Harrier II as a single-seat light attack aircraft. It can take off from short runways and land vertically, and primarily provides close air support for the U.S. Marine Corps.']],
  // 机型资料见 https://www.navair.navy.mil/fa-18a-d
  ['F/A-18-对地', ['F/A-18「大黄蜂」是美国研制的双发舰载战斗攻击机，由麦克唐纳·道格拉斯和诺斯罗普发展，可承担舰队防空和对地打击任务。', 'The F/A-18 Hornet is a U.S. twin-engine carrier-capable strike fighter developed by McDonnell Douglas and Northrop. Its roles include fleet air defense and ground attack.']],
  ['歼轰-7A 飞豹', ['歼轰-7A 是中国「飞豹」歼轰-7 系列的改型，承担对地和对海打击任务，曾在中国航展公开展出。', 'The JH-7A is a variant of the Chinese JH-7 Flying Leopard. It serves in ground and maritime strike roles and has been displayed at Airshow China.']],
  ['F-117A 夜鹰', ['F-117A「夜鹰」由洛克希德研制，是首型投入使用的隐身飞机，主要执行对地打击任务。', 'Lockheed developed the F-117A Nighthawk as the first operational stealth aircraft. Its primary role was ground attack.']],
  ['歼-20', ['歼-20是中国自主研制的重型隐身战斗机，2016 年在中国航展首次公开飞行展示，主要担负制空任务。', "China developed the J-20 as a heavy stealth fighter focused on air superiority. It made its first public flying display at Airshow China in 2016."]],
  ['F-22', ['F-22「猛禽」源自美国先进战术战斗机项目，以制空为主要任务，也可承担对地作战。', "The F-22 Raptor grew out of the U.S. Advanced Tactical Fighter program. Air superiority is its primary role, with ground attack as a secondary role."]],
  ['歼-35A', ['歼-35A是中国自主研制的中型隐身多用途战斗机，2024 年首次亮相中国航展，可执行制空及对地、对海任务。', "The J-35A is a Chinese medium-weight multirole stealth fighter. It debuted at Airshow China in 2024 and is intended for air superiority and strike roles."]],
  ['F-35A', ['F-35A「闪电 II」源自联合攻击战斗机项目，是面向常规起降机场的隐身多用途战斗机。', "The F-35A Lightning II grew out of the Joint Strike Fighter program. It is the conventional takeoff and landing version of the multirole stealth aircraft."]],
  ['F-15', ['F-15「鹰」是美国为争夺和维持制空权研制的战斗机。家族后续还发展出承担对地作战的多用途版本。', "The F-15 Eagle was developed for U.S. air superiority. Later versions in the family added ground attack and other roles."]],
  ['歼-11', ['歼-11源于中国引进苏-27SK后建立的生产项目，主要承担制空任务，后续发展出歼-11B等改型。', "The J-11 grew out of China's licensed Su-27SK production program. It is an air superiority fighter, with later variants including the J-11B."]],
  ['F-14', ['F-14「雄猫」是格鲁曼为美国海军研制的舰载战斗机，最初承担舰队防空，2006 年退出美军服役。', "Grumman developed the F-14 Tomcat for U.S. Navy fleet defense. It retired from U.S. Navy service in 2006."]],
  ['歼-8', ['歼-8源自中国自主研制的高空高速截击机项目，1969 年首飞，早期主要承担要地防空。', "The J-8 first flew in 1969 as a Chinese high-altitude interceptor. Early models were intended to defend important sites against air threats."]],
  ['歼-7', ['歼-7是中国基于米格-21发展出的轻型战斗机，1966 年首飞，主要用于国土防空。', "China developed the light J-7 fighter from the MiG-21. It first flew in 1966 and primarily served in air defense."]],
  // 机型资料见 https://odin.t2com.army.mil/WEG/Asset/0d5368a7d3ed9c0d12a2f1a45eb4900c
  ['歼侦-8F 侦察机', ['歼侦-8F 是中国在歼-8F 基础上发展的侦察型号，用于航空影像侦察。', "China developed the JZ-8F from the J-8F as an aircraft for aerial imaging and reconnaissance."]],
  // 机型资料见 https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104560/u-2stu-2s/
  ['U-2 高空侦察机', ['U-2 由洛克希德在冷战时期研制，原型机于 1955 年首飞，主要用于高空影像与情报侦察。', "Lockheed developed the U-2 during the Cold War. The prototype first flew in 1955. Its primary role is high-altitude imagery and intelligence collection."]],
  // 机型资料见 https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104516/rq-4-global-hawk/
  ['RQ-4高空长航时无人侦察机', ['RQ-4「全球鹰」是诺斯罗普·格鲁曼研制的高空长航时无人侦察机，可搭载光电、红外和雷达传感器，长时间获取影像与情报。', 'The Northrop Grumman RQ-4 Global Hawk is a high-altitude, long-endurance uncrewed reconnaissance aircraft. It uses electro-optical, infrared, and radar sensors to collect imagery and intelligence over extended flights.']],
  ['红旗-16F（HQ-16F）中远程防空反导导弹', ['红旗-16F 是中国红旗-16 系列的发展型号，用于区域防空。同系列还包括外贸型号 HQ-16FE。', "The Chinese HQ-16F is a development of the HQ-16 family for area air defense. The family includes the HQ-16FE export variant."]],
  ['MIM-104“爱国者”（Patriot）防空导弹', ['MIM-104「爱国者」是美国研制的陆基地空导弹系统，早期用于防空，后续型号扩展了反导用途。', "The U.S. developed the MIM-104 Patriot for land-based air defense. Later versions added and expanded missile defense capabilities."]],
  ['红旗-9（HQ-9）', ['红旗-9 是中国研制的地空导弹系统，曾于 2009 年国庆阅兵亮相，主要用于远程区域防空。', "The Chinese HQ-9 appeared in the 2009 National Day parade. It is intended for long-range area air defense."]],
  ['“台风”中程打击系统-标准6', ['「台风」源于美国陆军的中程能力项目，用于扩展陆军的中程打击能力。标准-6 是该系统可用的导弹之一。', "Typhon grew out of the U.S. Army's Mid-Range Capability program. It gives the army a medium-range strike option and can use the SM-6 missile."]],
]);

const customDescriptions: Record<ReturnType<typeof pieceFamily>, Translation> = {
  fighter: ['战斗机主要用于夺取和维持制空权。多用途战斗机还承担对地作战任务。', "Fighters contest and maintain control of the air. Multirole aircraft can also carry out ground attack missions."],
  recon: ['侦察机主要承担航空侦察和情报获取任务，也可用于灾害调查等非军事任务。', "Reconnaissance aircraft gather imagery and intelligence. Some also support civilian missions such as disaster surveys."],
  infantry: ['步枪和卡宾枪主要是步兵的单兵武器，其中的精确射击型号用于狙击等任务。', "Rifles and carbines are individual infantry weapons. Precision models serve in sniping and similar roles."],
  lightVehicle: ['军用越野车主要用于人员运输、巡逻和联络，部分型号承担侦察或勤务任务。', "Military utility vehicles carry people and supplies and serve in patrol and liaison roles."],
  tank: ['坦克主要承担装甲突击和地面火力支援。主战坦克是在早期多种坦克分类的发展过程中形成的通用类别。', "Tanks support armored assaults and ground forces. Main battle tanks grew out of earlier classes of tanks."],
  ifv: ['步兵战车用于将步兵送至作战地域，并在步兵下车后提供火力支援。部分车族还发展出侦察或指挥车型。', "Infantry fighting vehicles transport infantry and support them after they dismount. Related variants may serve in reconnaissance or command roles."],
  artillery: ['榴弹炮主要为地面部队提供间接火力支援，长期用于野战炮兵。自行榴弹炮的发展满足了炮兵机动的需要。', "Howitzers have long provided indirect fire for ground forces. Self-propelled variants were developed to support mobile artillery units."],
  helicopter: ['武装直升机用于护航、对地火力支援和反装甲作战。专用侦察型号还承担战场侦察任务。', "Armed helicopters perform escort, ground support and anti-armor missions. Reconnaissance variants also scout the battlefield."],
  airDefense: ['机动防空装备用于保护地面部队和要地，按任务分为伴随防空、近程防护和区域防空等类别。', "Mobile air defense protects ground forces and key sites. Its roles include escorting moving units and defending a local area."],
};

const missileDescriptions: Record<MissileVariant, Translation> = {
  mgm140: ['MGM-140 属于陆军战术导弹系统（ATACMS）系列。', 'The MGM-140 belongs to the Army Tactical Missile System (ATACMS) family.'],
  cj1000: ['长剑-1000 是长剑系列巡航导弹。', 'The CJ-1000 belongs to the Chang Jian cruise missile family.'],
  df11: ['东风-11 是中国东风系列中的短程弹道导弹，用于对地打击。中国军网曾在火箭军装备图集中公开介绍这一型号。', "The Chinese DF-11 is a short-range ballistic missile in the Dongfeng series, intended for strikes against ground targets. It has appeared in China Military Online's Rocket Force equipment coverage."],
  tomahawk: ['「战斧」源于美国海军在冷战时期发展的巡航导弹项目。其对陆型号用于从水面舰艇和潜艇对地面目标实施远程打击。', "The Tomahawk grew out of a U.S. Navy cruise missile program during the Cold War. The land-attack version is used for long-range strikes from surface ships and submarines."],
};

export function getWeaponDescription(card: CardDef, language: Language = getLanguage()): string {
  let copy: Translation;
  if (isEffectCard(card)) copy = missileDescriptions[card.id];
  else {
    const name = card.model === 'j10Ground' ? '歼-10' : card.model === 'f16Ground' ? 'F-16' : card.name.trim();
    copy = descriptions.get(name) ?? customDescriptions[pieceFamily(card.model)];
  }
  return copy[language === 'zh' ? 0 : 1];
}
