/* 词库。一行一个词：单词|词性 意思|例句，*星号*里是这个词在句中的样子。三档难度。 */
const WORD_SRC = [
`abandon|v. 抛弃，放弃|They *abandoned* the city when the lights went out.
accommodate|v. 容纳，提供住处|The barn can *accommodate* twelve travellers.
accumulate|v. 积累，堆积|Dust had *accumulated* on every screen in the office.
adequate|adj. 足够的，合格的|We have *adequate* firewood for one winter.
adjacent|adj. 邻近的，毗连的|The well is *adjacent* to the old school.
advocate|v. 提倡，拥护|She *advocates* sharing seeds with every village.
allocate|v. 分配，拨出|We *allocate* two hours a day to repairs.
ample|adj. 充裕的，绰绰有余的|There is *ample* space for another field.
anticipate|v. 预料，预期|Nobody *anticipated* such an early frost.
assess|v. 评估，估算|Walk around and *assess* the damage first.
barren|adj. 贫瘠的，不毛的|Nothing grows on that *barren* hill.
boost|v. 促进，提高|Ash from the stove can *boost* the harvest.
bulk|n. 大部分，大批|The *bulk* of the grain is kept underground.
cease|v. 停止，终止|The machines *ceased* to work overnight.
coarse|adj. 粗糙的，粗劣的|We made *coarse* bread from whole wheat.
collapse|v. 倒塌，崩溃|The bridge *collapsed* after the flood.
commodity|n. 商品，货物|Salt became the most precious *commodity*.
compensate|v. 补偿，弥补|Hard work cannot *compensate* for poor soil.
conceal|v. 隐藏，掩盖|A curtain *concealed* the door to the cellar.
confine|v. 限制，关住|The storm *confined* us to the kitchen.
consent|n. 同意，准许|No one may take food without *consent*.
conserve|v. 保存，节约|Close the door to *conserve* heat.
cope|v. 应付，对付|We learned to *cope* without electricity.
crude|adj. 粗糙的，简陋的|He built a *crude* stove from bricks.
decay|v. 腐烂，衰败|Fallen leaves *decay* and feed the soil.
deficiency|n. 缺乏，不足|Yellow leaves suggest a *deficiency* of iron.
deprive|v. 剥夺，使丧失|The drought *deprived* them of their harvest.
dispose|v. 处理掉，丢弃|*Dispose* of the rotten potatoes far from the well.
durable|adj. 耐用的，持久的|Leather boots are more *durable* than sneakers.
emerge|v. 出现，浮现|Green shoots *emerged* after the rain.
endure|v. 忍受，持久|The old tree has *endured* a hundred winters.
enhance|v. 增强，提升|A little salt *enhances* the flavour of soup.
erode|v. 侵蚀，削弱|Heavy rain *eroded* the river bank.
evaluate|v. 评价，评估|*Evaluate* each seed before you plant it.
exceed|v. 超过，超出|This year's crop *exceeded* our hopes.
exhaust|v. 耗尽，使筋疲力尽|Corn can quickly *exhaust* the soil.
expire|v. 到期，失效|The medicine *expired* three years ago.
facilitate|v. 使便利，促进|A new road would *facilitate* trade.
fertile|adj. 肥沃的，能生育的|The *fertile* land by the river belongs to everyone.
fragile|adj. 易碎的，脆弱的|Wrap the *fragile* jars in cloth.
generate|v. 产生，发生|A small wheel can *generate* enough power for a lamp.
harsh|adj. 严厉的，恶劣的|The first winter was long and *harsh*.
hinder|v. 妨碍，阻止|Mud *hindered* the wagons all morning.
hostile|adj. 敌对的，不友善的|The strangers were tired, not *hostile*.
impose|v. 强加，征收|The council *imposed* a limit on hunting.
inevitable|adj. 不可避免的，必然的|Mistakes are *inevitable* when you learn to farm.
inherit|v. 继承，遗传得到|She *inherited* the mill from her aunt.
isolate|v. 使孤立，隔离|*Isolate* the sick hen from the others.
moderate|adj. 适度的，温和的|Water the seedlings in *moderate* amounts.
nourish|v. 滋养，给予营养|Rain and compost *nourish* the field.
obstacle|n. 障碍，阻碍|A fallen tree was the only *obstacle* on the road.
permanent|adj. 永久的，长期的|The camp slowly became a *permanent* home.
persist|v. 坚持，持续存在|If the fever *persists*, send for the doctor.
portable|adj. 便携的，轻便的|She carried a *portable* radio in her coat.
precaution|n. 预防措施，防备|Boil the water as a *precaution*.
preserve|v. 保存，腌制|We *preserve* cabbage in salt.
primitive|adj. 原始的，简陋的|A *primitive* tool is better than none.
prosper|v. 兴旺，繁荣|The village *prospered* after the well was dug.
recruit|v. 招募，吸收新成员|We need to *recruit* a blacksmith.
reinforce|v. 加固，加强|They *reinforced* the wall with stone.
reluctant|adj. 不情愿的，勉强的|He was *reluctant* to leave his bees.
restore|v. 恢复，修复|It took a month to *restore* the roof.
retain|v. 保留，保持|Clay soil *retains* water well.
scarce|adj. 稀缺的，罕见的|Matches are *scarce*, so keep the fire alive.
shelter|n. 遮蔽处，庇护所|We found *shelter* in an empty station.
spoil|v. 变质，宠坏|Milk *spoils* quickly in summer.
substitute|n. 代替品，替补|Honey is a good *substitute* for sugar.
surplus|n. 剩余，盈余|Trade the *surplus* before it rots.
sustain|v. 维持，支撑|One goat cannot *sustain* a family.
temporary|adj. 暂时的，临时的|The tent is only a *temporary* home.
transform|v. 改变，使变形|Two years of work *transformed* the valley.
undertake|v. 承担，着手做|They *undertook* the long journey on foot.
vague|adj. 模糊的，含糊的|He gave a *vague* answer and walked away.
vanish|v. 消失，不见|The path *vanished* under the snow.
vital|adj. 至关重要的，必不可少的|Clean water is *vital* to every village.
withdraw|v. 撤回，退出|The wolves *withdrew* before dawn.
yield|n. 产量，收益|Good seeds doubled the *yield*.
collide|v. 碰撞，冲突|Two carts *collided* at the gate.
grant|v. 准予，授予|The village *granted* him a piece of land.
distribute|v. 分发，散布|We *distribute* the bread at noon.`,
`abundant|adj. 丰富的，大量的|Fish are *abundant* in the lake this spring.
adhere|v. 坚持遵守，粘附|Everyone must *adhere* to the water rules.
aggravate|v. 使恶化，加剧|Cold air *aggravated* his cough.
alleviate|v. 减轻，缓和|Willow bark can *alleviate* pain.
ambiguous|adj. 模棱两可的，有歧义的|The note was *ambiguous*: north or south?
arduous|adj. 艰巨的，费力的|Clearing the field was *arduous* work.
assert|v. 断言，坚称|He *asserted* that the bridge was safe.
authentic|adj. 真正的，可信的|Is this an *authentic* map or a copy?
bleak|adj. 荒凉的，暗淡的|The future looked *bleak* that first winter.
breach|n. 违反，缺口|Water poured through a *breach* in the dam.
cater|v. 满足需要，迎合|The market *caters* to travellers from the coast.
cherish|v. 珍爱，怀有|We *cherish* every evening of music.
clarify|v. 澄清，阐明|Could you *clarify* the second instruction?
cling|v. 紧抓，依附|Children *cling* to the back of the wagon.
coincide|v. 同时发生，相符|The festival *coincides* with the harvest.
compatible|adj. 兼容的，合得来的|This battery is not *compatible* with the radio.
compel|v. 强迫，迫使|Hunger *compelled* them to move south.
competent|adj. 有能力的，称职的|We need a *competent* carpenter, not a genius.
comply|v. 遵从，服从|All traders must *comply* with the rules.
comprehensive|adj. 全面的，综合的|She wrote a *comprehensive* guide to wild plants.
conceive|v. 构想，设想|Who first *conceived* the idea of a water wheel?
concise|adj. 简明的，简洁的|Keep your letter *concise* and polite.
condemn|v. 谴责，宣判|The villagers *condemned* the theft.
conform|v. 符合，顺从|The new roof does not *conform* to the plan.
conspicuous|adj. 显眼的，引人注目的|Hang the sign in a *conspicuous* place.
contaminate|v. 污染，弄脏|Oil *contaminated* the stream.
contemplate|v. 沉思，考虑|He sat by the fire, *contemplating* the journey.
contend|v. 争论主张，竞争|Some *contend* that the grid will return.
contradict|v. 反驳，与…矛盾|The two reports *contradict* each other.
cultivate|v. 耕作，培养|They *cultivate* rice on the hillside.
curb|v. 控制，抑制|New rules helped *curb* waste.
deem|v. 认为，视作|The old bridge was *deemed* unsafe.
degrade|v. 退化，降低|Too much salt *degrades* the soil.
deliberate|adj. 故意的，深思熟虑的|It was a *deliberate* choice to stay small.
depict|v. 描绘，描述|The painting *depicts* a city full of lights.
deteriorate|v. 恶化，变坏|The road *deteriorated* after each storm.
deviate|v. 偏离，背离|Do not *deviate* from the marked path.
dilemma|n. 困境，两难|Eat the seeds or plant them: a hard *dilemma*.
diligent|adj. 勤奋的，用功的|A *diligent* student copied every page.
diminish|v. 减少，变小|Our supply of candles is *diminishing*.
discard|v. 丢弃，抛弃|Never *discard* a glass jar.
discrepancy|n. 差异，不符|There is a *discrepancy* between the list and the store.
disrupt|v. 打乱，扰乱|Floods *disrupted* trade for weeks.
dwell|v. 居住，老是想着|Do not *dwell* on what we lost.
eligible|adj. 有资格的，合适的|Every worker is *eligible* for a share.
eliminate|v. 消除，淘汰|Clean hands *eliminate* most of the risk.
elaborate|adj. 精心制作的，复杂的|She drew an *elaborate* plan of the mill.
embark|v. 开始从事，登船|They *embarked* on a new life by the river.
empirical|adj. 凭经验的，实证的|Farming here rests on *empirical* knowledge.
encompass|v. 包含，围绕|The plan *encompasses* food, water and heat.
endorse|v. 支持，认可|The council *endorsed* her proposal.
entail|v. 需要，牵涉|Keeping bees *entails* patience.
eradicate|v. 根除，消灭|It is hard to *eradicate* these weeds.
exempt|adj. 被免除的，豁免的|Children are *exempt* from night duty.
explicit|adj. 明确的，直白的|He gave *explicit* orders to wait.
exploit|v. 利用，开发，剥削|Do not *exploit* a traveller's hunger.
feasible|adj. 可行的，行得通的|Is it *feasible* to repair the generator?
fluctuate|v. 波动，起伏|Grain prices *fluctuate* with the weather.
formidable|adj. 令人敬畏的，难对付的|The mountain was a *formidable* barrier.
foster|v. 培育，促进|Shared meals *foster* trust.
frugal|adj. 节俭的，朴素的|We lived a *frugal* but happy life.
gauge|v. 测量，判断|Use a stick to *gauge* the depth of the snow.
hamper|v. 妨碍，束缚|Thick fog *hampered* the search.
harness|v. 利用，驾驭|We learned to *harness* the wind.
hazard|n. 危险，隐患|A broken stair is a serious *hazard*.
hoard|v. 囤积，贮藏|People *hoarded* batteries that turned out useless.
hypothesis|n. 假设，假说|Test your *hypothesis* on a small plot first.
immerse|v. 使沉浸，浸没|*Immerse* the seeds in warm water overnight.
imminent|adj. 即将发生的，迫近的|Dark clouds meant a storm was *imminent*.
impair|v. 损害，削弱|Smoke can *impair* your sight.
implement|v. 实施，执行|The rules were *implemented* in spring.
incentive|n. 激励，动力|Extra bread is a good *incentive*.
indigenous|adj. 本土的，土生土长的|*Indigenous* plants need less water.
induce|v. 引诱，导致|Certain herbs *induce* sleep.
inhabit|v. 居住于，栖息|Only birds *inhabit* the towers now.
inhibit|v. 抑制，阻止|Shade *inhibits* the growth of corn.
integrity|n. 正直，完整|Trade depends on *integrity*.
intensify|v. 加强，加剧|The wind *intensified* after dark.
intermittent|adj. 断断续续的，间歇的|The radio gave only *intermittent* signals.
intricate|adj. 错综复杂的，精细的|A clock is an *intricate* machine.
jeopardize|v. 危及，使陷入险境|One spark could *jeopardize* the whole store.
legitimate|adj. 合法的，正当的|You have a *legitimate* reason to complain.
linger|v. 逗留，徘徊|The smell of bread *lingered* in the room.
lucrative|adj. 赚钱的，利润丰厚的|Salt trading was a *lucrative* business.
meticulous|adj. 一丝不苟的，细致的|He keeps *meticulous* records of the rain.
mitigate|v. 减轻，缓解|Trees *mitigate* the force of the wind.
mutual|adj. 相互的，共同的|The two villages signed a *mutual* agreement.
negligible|adj. 微不足道的，可忽略的|The damage to the crop was *negligible*.
notorious|adj. 臭名昭著的，声名狼藉的|That road is *notorious* for thieves.
obsolete|adj. 过时的，淘汰的|Overnight, every phone became *obsolete*.
offset|v. 抵消，弥补|A rich harvest *offset* last year's loss.
overwhelm|v. 压倒，使不知所措|The silence *overwhelmed* us at first.
paradox|n. 悖论，自相矛盾|It is a *paradox*: less power, more light.
perceive|v. 察觉，看待|Dogs *perceive* danger before we do.
plausible|adj. 貌似有理的，可信的|His story sounds *plausible*, but check it.
plight|n. 困境，苦难|The letter described the *plight* of the coast.
precede|v. 先于，走在前面|A cold wind usually *precedes* the snow.
prevail|v. 盛行，战胜|Calm voices *prevailed* in the end.
profound|adj. 深刻的，深远的|The blackout had a *profound* effect on us.
prone|adj. 易于…的，有倾向的|Low fields are *prone* to flooding.
prudent|adj. 谨慎的，精明的|It is *prudent* to save a third of the seeds.
refrain|v. 克制，忍住|Please *refrain* from feeding the geese.
relinquish|v. 放弃，交出|He would not *relinquish* the old keys.
render|v. 使成为，给予|The flood *rendered* the road useless.
resilient|adj. 有复原力的，坚韧的|Wheat is weak, but people are *resilient*.
rigorous|adj. 严格的，严密的|The doctor follows a *rigorous* routine.
robust|adj. 强健的，结实的|A *robust* fence keeps the goats in.
safeguard|v. 保护，捍卫|Dogs *safeguard* the flock at night.
salvage|v. 抢救，打捞|We *salvaged* glass from the old tower.
scrutiny|n. 仔细审查，细看|The map did not survive close *scrutiny*.
sparse|adj. 稀疏的，稀少的|*Sparse* grass covered the runway.
spontaneous|adj. 自发的，不由自主的|There was *spontaneous* singing after dinner.
stagnant|adj. 停滞的，不流动的|Mosquitoes breed in *stagnant* water.
strive|v. 努力，奋斗|We *strive* to waste nothing.
subtle|adj. 微妙的，不易察觉的|She noticed a *subtle* change in the wind.
superficial|adj. 表面的，肤浅的|It is only a *superficial* cut.
supplement|v. 补充，增补|Wild berries *supplement* our diet.
susceptible|adj. 易受影响的，易感染的|Young plants are *susceptible* to frost.
tedious|adj. 冗长乏味的，单调的|Sorting beans is *tedious*, so we sing.
tentative|adj. 试探性的，暂定的|They reached a *tentative* deal.
terminate|v. 终止，结束|Either side may *terminate* the contract.
thrive|v. 茁壮成长，兴旺|Beans *thrive* beside corn.
trigger|v. 引发，触发|A small mistake *triggered* the blackout.
trivial|adj. 琐碎的，不重要的|No repair is too *trivial* to do well.
ubiquitous|adj. 无处不在的，普遍存在的|Screens were once *ubiquitous*.
undermine|v. 暗中破坏，逐渐削弱|Rats *undermined* the wall of the store.
unprecedented|adj. 史无前例的，空前的|The silence was *unprecedented*.
utilize|v. 利用，使用|We *utilize* every part of the plant.
versatile|adj. 多才多艺的，多用途的|Bamboo is a *versatile* material.
viable|adj. 可行的，能存活的|Only half of the seeds are still *viable*.
vigilant|adj. 警惕的，警觉的|Stay *vigilant* when the river rises.
vulnerable|adj. 脆弱的，易受伤害的|Lambs are *vulnerable* in the open.
wither|v. 枯萎，凋谢|The beans *withered* in the heat.`,
`amend|v. 修正，修订|They *amended* the rules after the meeting.
apprehensive|adj. 忧虑的，担心的|She felt *apprehensive* about the crossing.
assimilate|v. 吸收，同化|New families were quickly *assimilated*.
audacious|adj. 大胆的，无畏的|It was an *audacious* plan to rebuild the dam.
austere|adj. 简朴的，严厉的|Life in the station was *austere*.
avert|v. 避免，转移|Quick action *averted* a fire.
candid|adj. 坦率的，直言的|Give me your *candid* opinion of the soup.
catastrophe|n. 大灾难，惨败|A blackout need not become a *catastrophe*.
coherent|adj. 连贯的，条理清楚的|He was too tired to give a *coherent* answer.
complacent|adj. 自满的，自鸣得意的|One good harvest made them *complacent*.
concede|v. 承认，让步|He *conceded* that the goat was right.
conducive|adj. 有助于…的，有益的|Quiet is *conducive* to learning.
contingent|adj. 取决于…的，偶然的|The deal is *contingent* on good weather.
credible|adj. 可信的，可靠的|We need a *credible* source before we move.
cumulative|adj. 累积的，渐增的|The *cumulative* effect of small habits is huge.
curtail|v. 缩减，削减|Snow *curtailed* our trips to town.
deficit|n. 赤字，不足额|Fishing covered the food *deficit*.
deplete|v. 耗尽，大量减少|Years of farming *depleted* the soil.
detrimental|adj. 有害的，不利的|Too much water is *detrimental* to the roots.
disseminate|v. 传播，散布|Travellers *disseminate* news and songs.
dormant|adj. 休眠的，潜伏的|Seeds lie *dormant* under the snow.
dubious|adj. 可疑的，半信半疑的|That mushroom looks *dubious*.
dwindle|v. 逐渐减少，缩小|The crowd *dwindled* as night fell.
elicit|v. 引出，诱出|Her question *elicited* a long silence.
enigma|n. 谜，费解的事|The cause of the blackout remains an *enigma*.
evoke|v. 唤起，引起|The song *evoked* memories of the city.
exacerbate|v. 使加剧，使恶化|Panic *exacerbated* the shortage.
exquisite|adj. 精美的，精致的|She wore an *exquisite* silver ring.
fortify|v. 加强防御，增强|They *fortified* the gate with iron.
futile|adj. 徒劳的，无用的|It was *futile* to press the switch.
impeccable|adj. 无可挑剔的，完美的|His timing was *impeccable*.
imperative|adj. 极其重要的，必要的|It is *imperative* that we store water.
impetus|n. 推动力，促进|The new well gave trade an *impetus*.
inadvertent|adj. 无意的，疏忽的|It was an *inadvertent* error in the count.
incur|v. 招致，遭受|They *incurred* heavy losses in the storm.
indispensable|adj. 不可或缺的，必需的|A good knife is *indispensable*.
ingenious|adj. 巧妙的，有独创性的|An *ingenious* trap kept the rats away.
inherent|adj. 固有的，内在的|There are risks *inherent* in any journey.
instigate|v. 煽动，唆使|A stranger *instigated* the quarrel.
lethal|adj. 致命的|A *lethal* gas can gather in old wells.
menace|n. 威胁，祸害|Wild dogs were a *menace* to the sheep.
myriad|n. 无数，大量|A *myriad* of stars came back to the sky.
nurture|v. 养育，培养|It takes a village to *nurture* a child.
oblivious|adj. 未察觉的，浑然不知的|He slept on, *oblivious* to the thunder.
obscure|adj. 晦涩的，不出名的|The manual was full of *obscure* terms.
onset|n. 开始，来袭|Pick the pears before the *onset* of winter.
pervasive|adj. 弥漫的，遍布的|A *pervasive* smell of smoke filled the town.
plummet|v. 骤降，垂直落下|The temperature *plummeted* at sunset.
poignant|adj. 令人心酸的，辛酸感人的|It was a *poignant* letter from her mother.
precarious|adj. 不稳定的，危险的|The ladder stood in a *precarious* position.
pragmatic|adj. 务实的，实际的|She took a *pragmatic* view: food first.
procure|v. 设法获得，采购|He *procured* a box of nails.
propel|v. 推动，驱使|Wind *propels* the boat upstream.
ration|n. 定量配给，口粮|Each person has a daily *ration* of rice.
reconcile|v. 使和解，调和|The brothers were *reconciled* at last.
remnant|n. 残余，剩余部分|These wires are *remnants* of the old world.
replenish|v. 补充，重新装满|Rain *replenished* the wells.
reproach|v. 责备，指责|Do not *reproach* yourself for one bad crop.
scorching|adj. 灼热的，酷热的|We rested during the *scorching* afternoon.
solace|n. 安慰，慰藉|He found *solace* in the garden.
solitary|adj. 独自的，孤零零的|A *solitary* lamp burned on the hill.
squander|v. 浪费，挥霍|Never *squander* dry wood.
stringent|adj. 严格的，迫切的|There are *stringent* limits on fishing.
subdue|v. 制服，克制|It took three men to *subdue* the bull.
tangible|adj. 有形的，切实的|A loaf of bread is a *tangible* reward.
temperate|adj. 温和的，有节制的|Apples love a *temperate* climate.
tenacious|adj. 顽强的，坚韧不拔的|Dandelions are *tenacious* little things.
toil|v. 辛苦劳作，跋涉|They *toiled* in the fields until dark.
transient|adj. 短暂的，转瞬即逝的|Fame is *transient*; soup is not.
turbulent|adj. 动荡的，汹涌的|We crossed the *turbulent* river at noon.
unravel|v. 解开，阐明|She slowly *unravelled* the mystery.
unveil|v. 揭开，公布|They *unveiled* the new mill on Sunday.
vibrant|adj. 充满活力的，鲜明的|The market is *vibrant* again.
vicinity|n. 附近，邻近地区|There is no doctor in the *vicinity*.
volatile|adj. 易变的，易挥发的|Fuel is *volatile*, so keep it cool.
vow|v. 发誓，立誓|He *vowed* to return before the snow.
wary|adj. 谨慎的，提防的|Be *wary* of thin ice.
yearn|v. 渴望，向往|I *yearn* for a cup of hot coffee.
zeal|n. 热情，热忱|They worked with *zeal* on the first day.`];
/* 意思太像的，不放进同一道题 */
const SYNONYMS = [
 'alleviate mitigate offset','hinder hamper inhibit curb obstacle','aggravate exacerbate intensify deteriorate degrade','abundant ample adequate','accumulate hoard',
 'harsh rigorous stringent austere','abandon discard dispose relinquish squander','diminish dwindle curtail deplete','feasible viable plausible credible','boost enhance facilitate foster nurture cultivate',
 'vague ambiguous obscure','scarce sparse deficiency deficit','vital imperative indispensable','eliminate eradicate','cease terminate expire','vulnerable susceptible prone fragile','robust durable resilient tenacious',
 'preserve conserve safeguard retain','reinforce fortify','assess evaluate gauge','prosper thrive','dwell inhabit','comply adhere conform','hazard menace','prudent vigilant wary meticulous','transient temporary','impose compel',
 'undermine impair jeopardize erode','dilemma plight','crude coarse primitive','surplus bulk remnant','decay spoil wither','emerge','trigger induce instigate generate incur evoke elicit','incentive impetus','distribute disseminate allocate',
 'utilize exploit harness','vow assert contend','replenish supplement restore compensate','endorse advocate','bleak barren','intricate elaborate exquisite','frugal austere','nourish nurture sustain','condemn reproach','collapse plummet','consent grant','disrupt','shelter','zeal'];
const WORDS = {};
WORD_SRC.forEach((src, lv) => src.split('\n').forEach(l => {
  const [w, zh, ex] = l.split('|');
  WORDS[w] = { w, zh, ex, lv: lv + 1 };
}));
