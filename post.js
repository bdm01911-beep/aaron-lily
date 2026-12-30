/* 接续原信件。每个订单的第一句取自旧集市，其余四句是同一篇的续文。 */
const ORDERS = [
[10,'窗外的高铁','过去，从一些小城到省会往往要花上一整天。|It used to take a whole day to travel from some small towns to the provincial capital.|过去常常=used to','如今，旅客可以早晨出发，当天晚上返回。|Today passengers can leave in the morning and return the same evening.|当天晚上=the same evening','车站附近也出现了许多为游客服务的小店。|Many small shops catering to tourists have also opened near the stations.|为游客服务=cater to tourists','对当地人来说，这条铁路带来的远不止出行便利。|For local residents, the railway offers far more than convenient travel.|远不止=far more than'],
[2,'山里的茶席','客人到来时，主人通常先请他们坐下，随后端上一杯热茶。|When guests arrive, the host usually invites them to sit down before serving them hot tea.|端茶=serve tea','不同地区的茶叶和冲泡方式各有特色。|Tea varieties and brewing methods vary from region to region.|因地而异=vary from region to region','尽管如此，人们围坐在一起喝茶时总有说不完的话。|Even so, people always find plenty to talk about over tea.|喝茶时=over tea','正是这些日常的交谈使彼此更加亲近。|It is these everyday conversations that bring people closer together.|使人更亲近=bring people closer together'],
[20,'窗上的喜鹊','在北方的一些村庄，人们过年时仍会贴上红色窗花。|In some northern villages, people still put red paper cuttings on their windows at the Spring Festival.|贴上=put up','花鸟等常见图案往往寄托着人们对未来的美好愿望。|Common patterns such as flowers and birds often express hopes for the future.|寄托希望=express hopes','过去，孩子们常常坐在长辈身旁学习这门手艺。|In the past, children often learned this craft by sitting beside their elders.|学习手艺=learn a craft','如今，一些学校也开设了剪纸课。|Today some schools offer courses in paper cutting as well.|开设课程=offer courses'],
[25,'运河来信','过去，南方生产的粮食通过水路运往北方。|In the past, grain grown in the south was shipped north by water.|通过水路=by water','随着贸易的发展，沿岸逐渐形成了许多城镇。|As trade expanded, numerous towns grew up along the banks.|沿岸=along the banks','来自各地的商人还带来了不同的饮食习惯。|Merchants from different regions also brought their own eating habits.|饮食习惯=eating habits','今天，沿着古老的河道漫步，游客仍能感受到当年的繁华。|Today visitors walking along the old canal can still get a sense of its former prosperity.|感受到=get a sense of'],
[46,'流动书箱','然而，偏远地区的居民未必能方便地借到书。|However, residents in remote areas may not have easy access to books.|方便获得=have easy access to','为此，县图书馆把一辆旧客车改成了流动图书馆。|To address this problem, the county library converted an old bus into a mobile library.|把某物改成=convert into','这辆车每周到村里一次，风雨无阻。|The bus visits the village once a week, rain or shine.|风雨无阻=rain or shine','孩子们最期待的就是新书到来的那一天。|What children look forward to most is the day the new books arrive.|期待=look forward to'],
[1,'年夜的灯','打扫完毕后，一家人便开始准备年夜饭。|Once the cleaning is done, the family starts preparing the reunion dinner.|年夜饭=reunion dinner','无论离家多远，许多人都会尽力赶回家。|No matter how far away they live, many people make every effort to get home.|尽力=make every effort','餐桌上常有一道鱼，因为鱼与余谐音。|Fish is often served because the Chinese word for fish sounds like the word for surplus.|听起来像=sound like','对常年在外工作的人来说，团聚本身就是最好的礼物。|For those who work away from home all year, the reunion itself is the best gift.|常年=all year'],
[33,'一窗山水','园中的小径往往并不笔直，而是沿着池塘蜿蜒向前。|Paths in the gardens often wind along ponds instead of running straight.|蜿蜒向前=wind along','墙上形状各异的窗户仿佛一个个画框。|Windows of various shapes in the walls resemble picture frames.|形状各异=of various shapes','游人每走几步，就能欣赏到不同的景色。|Every few steps visitors are treated to a different view.|欣赏到=be treated to','这样一来，即使是很小的庭院也显得十分开阔。|As a result, even a tiny courtyard can appear remarkably spacious.|因此=as a result'],
[38,'旧物新生','这个社区以前只有一个收集废纸的站点。|This community used to have only one collection point for waste paper.|收集站=collection point','现在，居民可以将旧衣物和书籍送到附近的交换中心。|Residents can now take used clothes and books to a nearby exchange centre.|旧衣物=used clothes','志愿者将这些物品整理好，供有需要的人免费领取。|Volunteers sort these items so that people in need can collect them free of charge.|免费=free of charge','一些原本会被扔掉的东西因此有了新的用途。|Some things that would otherwise have been thrown away have thus found new uses.|被扔掉=be thrown away'],
[30,'日历上的雨','过去，人们通过观察天气和动植物的变化安排农活。|People used to plan farm work by observing changes in the weather, plants and animals.|通过观察=by observing','例如，春天的雨水对许多作物的生长至关重要。|For example, spring rain is essential to the growth of many crops.|至关重要=be essential to','各地还形成了与节气有关的独特习俗。|Different regions have also developed distinctive customs associated with the solar terms.|与之有关=associated with','即使在城市里，这些习俗依然提醒人们留意自然的节奏。|Even in cities, these customs still remind people to notice the rhythms of nature.|提醒人们=remind people to'],
[48,'石巷的清晨','当地居民曾经担心老房子会被拆除。|Local residents were once concerned that their old houses would be torn down.|拆除=tear down','在修复过程中，工匠尽量使用原有的木材和石料。|During restoration, craftsmen used as much of the original timber and stone as possible.|修复过程中=during restoration','部分老宅变成了民宿，另一些仍由村民居住。|Some old houses have become guesthouses, while others are still occupied by villagers.|由某人居住=be occupied by','如何在发展旅游业的同时保留日常生活，值得人们思考。|It is worth considering how to preserve everyday life while developing tourism.|值得思考=worth considering'],
[11,'一笔一画','初学者通常先练习最基本的笔画。|Beginners usually start by practising the most basic strokes.|从某事开始=start by','一张纸上，同一个汉字有时会出现几十次。|The same Chinese character may appear dozens of times on a single sheet of paper.|几十次=dozens of times','随着经验的积累，他们逐渐形成自己的风格。|As they gain experience, they gradually develop their own styles.|积累经验=gain experience','越来越多的人发现，练习书法还能使人平静下来。|More and more people find that practising calligraphy can also help them relax.|练习书法=practise calligraphy'],
[32,'河上的鼓声','比赛开始前，村民会一起修整龙舟。|Before the race begins, villagers work together to repair their dragon boats.|一起工作=work together','比赛时，队员们跟着鼓点整齐地划桨。|During the race, crew members paddle in time with the drumbeats.|跟着节拍=in time with','河岸上挤满了为他们加油的观众。|The riverbanks are crowded with spectators cheering them on.|挤满了=be crowded with','这项传统活动为外出工作的人提供了回乡团聚的机会。|This traditional event gives people working elsewhere a chance to return home for a reunion.|提供机会=give people a chance'],
[36,'山村快递站','以前，山里的居民需要走很远的路去镇上取包裹。|Mountain residents once had to travel a long way to collect parcels in town.|取包裹=collect parcels','村口的商店后来成了快递服务点。|The shop at the entrance to the village later became a parcel service point.|村口=entrance to the village','农民还可以通过这里把新鲜水果寄给城市里的顾客。|Farmers can also use it to send fresh fruit to customers in cities.|新鲜水果=fresh fruit','这家小店因此成了连接城乡的桥梁。|The little shop has thus become a bridge between urban and rural areas.|城乡=urban and rural areas'],
[26,'纸上的远方','在纸张普及以前，人们曾在竹简上写字。|Before paper came into widespread use, people wrote on bamboo slips.|普及=come into widespread use','竹简比较笨重，长途携带很不方便。|Bamboo slips were heavy and inconvenient to carry over long distances.|长途=over long distances','相比之下，纸张轻便，易于保存。|By contrast, paper was light and easy to store.|相比之下=by contrast','随着造纸技术传到其他地区，更多人有机会接触书籍。|As papermaking spread to other regions, more people gained access to books.|接触到=gain access to'],
[8,'竹林深处','保护大熊猫的关键之一是保护它们赖以生存的竹林。|One key to protecting giant pandas is preserving the bamboo forests they depend on.|依靠=depend on','有些竹林曾被公路和农田分隔开来。|Some forests were once separated by roads and farmland.|被分隔=be separated by','为了把它们重新连接起来，人们在其间种植了树木。|To reconnect them, people planted trees in between.|在其间=in between','这样，大熊猫就可以在不同区域之间自由活动了。|This allows giant pandas to move freely between different areas.|自由活动=move freely'],
[42,'周末的稻田','有些人住在农家，跟着主人到田里干活。|Some stay with farming families and join their hosts in the fields.|和某人住在一起=stay with','孩子们可以亲眼看到粮食是怎样种出来的。|Children can see for themselves how grain is grown.|亲眼看到=see for themselves','对当地农民而言，接待游客也增加了家庭收入。|For local farmers, hosting visitors also increases household income.|家庭收入=household income','不过，游客的数量不应超过村庄的接待能力。|However, the number of visitors should not exceed the capacity of the village.|超过容量=exceed the capacity'],
[23,'戏台背后','演员往往从很小的时候就开始接受严格的训练。|Performers often begin rigorous training at an early age.|从小=at an early age','台上一个看似简单的动作，可能需要练习数年。|A seemingly simple movement on stage may take years of practice.|看似简单=seemingly simple','即使没有真正的马，演员也能用一根马鞭表现骑马的场景。|Even without a real horse, an actor can suggest riding with a whip.|即使没有=even without','这种表演方式给观众留下了丰富的想象空间。|This style of performance leaves plenty of room for the imagination.|留下空间=leave room for'],
[43,'骑车去车站','但是，有些居民住得离车站很远。|However, some residents live far from the station.|离开很远=far from','为了解决这个问题，当地在车站附近增设了自行车停车区。|To address this issue, the town added bicycle parking areas near the station.|解决问题=address this issue','现在，人们可以先骑车，再换乘公交车。|People can now cycle to the station and then transfer to a bus.|换乘=transfer to','这使得没有汽车的家庭出行更加方便。|This makes travel easier for families without cars.|使出行更方便=make travel easier'],
[27,'窑火与海风','制作一件精美的瓷器需要经过许多道工序。|Making a fine piece of porcelain involves many steps.|一件瓷器=a piece of porcelain','即使温度只有细微变化，也可能影响瓷器的颜色。|Even a slight change in temperature may affect its colour.|细微变化=a slight change','过去，商人用船把这些易碎的商品运往海外。|Merchants used to ship these fragile goods overseas.|易碎的商品=fragile goods','今天，在一些港口城市的博物馆里仍可见到它们。|Today they can still be seen in museums in some port cities.|港口城市=port cities'],
[19,'山那边的课堂','这所乡村学校曾经缺少音乐老师。|This rural school once lacked a music teacher.|乡村学校=rural school','后来，城里的一位老师开始每周来这里上课。|Later, a teacher from the city began coming here to teach every week.|每周=every week','她鼓励学生把从祖父母那里学来的民歌唱给同学听。|She encouraged pupils to sing their classmates the folk songs they had learned from their grandparents.|民歌=folk songs','课堂因此成了不同代人交流的地方。|The classroom thus became a place where different generations could share their experiences.|不同代人=different generations']
].map(([i,title,...rest])=>({id:'port'+i,title,parts:[TRANS[i-1],...rest.map(row=>{
 const [zh,ref,key]=row.split('|');return {zh,ref,keys:[key.split('=')],tip:'留意前一句的主语和时间。提示只是一种说法。'};
})]}));
const EDITORIALS = `Should public libraries lend tools as well as books?
How can students judge whether a source is reliable?
Should communities limit visitors to fragile historic sites?
Can technology bring distant relatives closer together?
Do university students need a course in personal finance?
Should public transport be free for everyone?
How can a town reduce food waste without raising prices?
Should group projects receive individual grades?
Is it better to specialise early or explore different fields?
How can a school support students who fear speaking in class?
Should employers value experience more than qualifications?
Can a four-day working week improve productivity?
What responsibilities do tourists have towards local people?
Should students help design their own courses?
How can a community make public spaces safer at night?
Should online courses replace large lectures?
How can universities encourage independent thinking?
Should volunteering be a graduation requirement?
What can people learn from keeping a journal?
Is convenience worth the loss of privacy?
Should cities protect small shops from large chains?
How can museums attract more young visitors?
Can learning a second language change how we think?
Should children be encouraged to take more risks?
How can towns prepare for an ageing population?
What is the value of studying local history?
Should sports facilities be open to the wider community?
How can people disagree without damaging a friendship?
Does working from home benefit everyone equally?
Should a town invest in parks before building more roads?
How can artists contribute to rural development?
Is failure a reliable measure of effort?
Should people pay more for goods produced locally?
How can young people balance ambition and rest?
What makes a public apology convincing?
Should decisions about new technology be left to experts?`.split('\n').map((task,i)=>({id:'news'+i,ask:'山谷报社征稿。请结合身边的一件小事，回应读者的提问。',task}));
const MAIL = LETTERS.concat(EDITORIALS);
const STEPS = [
 ['起笔','35–40','直接回应问题，给出立场和一个理由。','I believe that ...|In my view, ...','I believe that village life deserves a second look. A small community offers something that is easy to overlook in a crowded city, namely the chance to see how much our work matters to others.'],
 ['举例','40–50','用一件具体的小事说明上段的理由。','For instance, ...|Consider ...','For instance, when the bridge washed away last spring, the baker took a longer route to deliver bread. He knew exactly which families depended on him. By evening several neighbours had offered their carts to help him make the journey.'],
 ['转折','40–50','承认一种不同的看法，解释它为什么没有改变你的结论。','Admittedly, ...|Even so, ...','Admittedly, a village cannot offer as many jobs as a city. Yet the variety of tasks involved in keeping a small community running can give people room to develop skills they would rarely use in a highly specialised urban job.'],
 ['收笔','35–40','回应开头，给收信人一个可以采取的具体行动。','That is why ...|On balance, ...','That is why I hope you will visit us before making your decision. Come and spend a week working in the fields with us, and see for yourself what a difference one person can make.']
];
