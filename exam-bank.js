/* 灯塔原创模拟卷 */
const LIGHTHOUSE=[
 {id:'lightA',title:'The Quiet Hour',text:`When a neighbourhood library announced that the first hour of each day would be reserved for quiet reading, the complaints came from an unexpected quarter. Several of the most regular readers, who had campaigned for silence for years, objected to the new rule. Their objection had little to do with noise itself. They wanted to know why a resource they regarded as essential should be available only to people who could afford to arrive early.

The director had reasons for choosing the morning. At that time, fewer children were present, delivery staff had yet to arrive and the local history club was unlikely to be meeting. The scheme required no new walls and no extra employees. After a month, the number of morning visitors had nearly doubled. A photograph of the crowded reading room appeared on the front page of the local paper.

What the photograph failed to capture was the empty room after lunch. Many morning visitors had simply changed their schedules. Others, unable to make that adjustment, had stopped coming altogether. In interviews, one group complained that afternoon conversations had become louder since the introduction of the rule. People seemed to assume that once the quiet hour was over, there was no longer any reason to lower their voices.

The director's second experiment was less easy to describe in a headline. A set of portable screens divided a corner of the building from the main hall. There were no fixed hours, and readers were invited to move the screens themselves. Initially, few did. Nobody wished to appear unfriendly by drawing a barrier around a chair. Only after librarians began setting the screens out each morning did readers start rearranging them throughout the day.

In the following months the library recorded no dramatic increase in total attendance. What changed was the range of people who stayed for more than an hour. Students working late shifts returned, as did parents who could visit only while their children were at school. The director now keeps two photographs above her desk. One shows the famous morning crowd. The other, taken at four on a wet Thursday, shows just three readers. She says it took considerably more work to get the second picture.`,q:[
 Q('Why did some regular readers object?','Access depended on having a flexible schedule.|They considered silence unnecessary in a public place.|They expected the restriction to be too expensive.|The library had failed to consult its employees.','第一段末的 arrive early 指向时间门槛。'),
 Q('What made the first experiment attractive to the director?','It could be implemented with existing resources.|It would attract the attention of the local paper.|It promised to reduce the workload of delivery staff.|It had already been tried by the history club.','第二段不必增建隔墙或增聘员工。'),
 Q('What can be inferred about some afternoon visitors?','They interpreted the rule as permission to talk louder.|They had been asked to avoid the morning session.|They no longer found any seats in the reading room.|They were unaware that a quiet hour had been introduced.','规则产生了非预期的暗示。'),
 Q('Why were the screens initially underused?','Readers worried about the social signal they would send.|Readers found the screens too heavy to adjust alone.|Staff had reserved the screens for their own use.|The screens were available only at particular times.','unfriendly 是社交顾虑。'),
 Q('What does the second photograph represent?','An improvement in who could use the library.|A decline that the director was unable to prevent.|Evidence that attendance had risen in every time slot.|A request for more funds to extend opening hours.','最后强调使用者的多样性，而非总人次。')]},
 {id:'lightB',title:'The Cost of a Spare Part',text:`For nearly a century a coastal town maintained a small workshop beside its fishing harbour. Its shelves were lined with parts for machines that had not been manufactured for decades. Each spring an accountant would inspect the stock, calculate how little of it had been used and recommend a sale. Each spring the harbour master would agree that the shelves were crowded and politely postpone a decision.

Eventually the workshop was replaced by a contract with a national supplier. A modern ordering system gave mechanics access to a catalogue larger than anything the old building could have held. Most orders arrived the following morning. During the first two years, expenditure on repairs fell, and the town was able to turn the empty workshop into a profitable café.

In the third winter, a storm damaged the railway serving the region. The fishing fleet itself escaped almost unharmed. A handful of inexpensive rubber rings, however, were needed to keep water out of several engines. The supplier had thousands in stock, all on the wrong side of the damaged line. By the time the rings arrived, the boats had missed a week of unusually favourable fishing conditions.

Critics immediately demanded that the café be closed and the old workshop restored. Yet an examination of the original stock list revealed that the workshop had never carried the particular rings in question. The people who remembered it most fondly had forgotten a small but important detail. In an emergency the former mechanic would often make a substitute on the spot, using a simple cutting tool and a sheet of rubber.

The town eventually reached an agreement with a nearby technical college. Students now spend one afternoon a week in the harbour learning how to make and test temporary replacements. The supplier still handles routine orders. As for the café, its owner has put a photograph of the old workshop on the wall.

The accountant has found a new difficulty. The college programme costs money every year, whereas the most convincing evidence of its value would be a breakdown that never becomes a crisis. The better the arrangement works, the harder it may be to persuade a future council to renew it.`,q:[
 Q('Why did the accountant favour a sale?','The stock appeared to be largely idle.|The building had already attracted a buyer.|Every part could be manufactured locally.|The fishing fleet was declining in size.','根据库存的低使用率做判断。'),
 Q('What was an early benefit of the contract?','Repairs cost less than before.|The railway offered cheaper delivery.|Boats could operate in rough weather.|Mechanics could work without a catalogue.','前两年 expenditure fell。'),
 Q('What caused the boats to miss a productive week?','A transport link became unavailable.|The storm had destroyed several engines.|The supplier ran out of replacement parts.|Local fishing conditions were unusually poor.','有货却运不过来。'),
 Q('What had the critics failed to appreciate?','The value of a skill rather than a stock of parts.|The large quantity of rubber rings kept in storage.|The expense of training a supplier’s employees.|The advantages of serving visitors at the harbour.','旧工匠能现场制作替代品。'),
 Q('What is the irony in the final paragraph?','Effective prevention can weaken the visible case for funding.|A cheaper programme may require a much larger annual budget.|The college benefits most when the harbour is forced to close.|Officials prefer to fund projects whose results can never be measured.','危机不发生，预防工作的成果反而难展示。')]}
];
const BLUEPRINTS=[
 {
  "title": "The Cistern",
  "text": "The old reservoir held enough water in April, when every barrel in the valley was full. Engineers nevertheless put off their final inspection until September. Their task, they said, was to design for the children of future residents. Some councillors objected that a delay would leave less time for repairs. The engineers replied that even a very accurate measurement could be misleading if it was made when water was plentiful.",
  "id": "plan-0",
  "src": "图纸副页 · 独立挑战",
  "q": [
   {
    "ask": "Why was the final inspection delayed?",
    "opts": [
     "A dry period would reveal the limits of the supply.",
     "Repairs could not begin until the barrels were full.",
     "The council wanted to reduce the cost of measuring.",
     "The original instruments were known to be inaccurate."
    ],
    "why": "材料说水多时会误导判断，干旱才考验储量。"
   },
   {
    "ask": "Whose interests did the engineers emphasise?",
    "opts": [
     "Those of later generations.",
     "Those paying for the repairs.",
     "Those who sold the barrels.",
     "Those working at the reservoir."
    ],
    "why": "children of future residents 指后代。"
   },
   {
    "ask": "What was the councillors’ concern?",
    "opts": [
     "There would be less time to fix faults.",
     "The reservoir might be measured twice.",
     "Future residents might oppose the design.",
     "Repairs could interfere with the inspection."
    ],
    "why": "注意主语是议员。"
   }
  ]
 },
 {
  "title": "The Restless Workshop",
  "text": "The factory gave workers longer breaks, yet complaints about boredom continued. A second experiment let teams choose how to organise their tasks without altering the length of the working day. Complaints fell. The manager wanted to abolish breaks, but the researcher objected. The trial suggested that having some control over the work mattered. It said nothing about the consequences of removing rest periods.",
  "id": "plan-1",
  "src": "图纸副页 · 独立挑战",
  "q": [
   {
    "ask": "What changed in the second trial?",
    "opts": [
     "Staff had more freedom to plan their work.",
     "Management reduced the length of each shift.",
     "Workers spent more time away from their tasks.",
     "Teams were formed by the researchers."
    ],
    "why": "choose how 指决定权。"
   },
   {
    "ask": "What did the researcher oppose?",
    "opts": [
     "Ending the breaks.",
     "Repeating the trial.",
     "Changing the teams.",
     "Shortening the shifts."
    ],
    "why": "abolish 是取消。"
   },
   {
    "ask": "What is supported by the findings?",
    "opts": [
     "Choice may affect job satisfaction.",
     "Long breaks inevitably cause boredom.",
     "Control matters more than wages.",
     "Rest is unnecessary for experienced workers."
    ],
    "why": "用 may 保留研究限度。"
   }
  ]
 },
 {
  "title": "At the Jetty",
  "text": "Islanders used to say that fishermen had trained the local birds to follow their boats. Yet there was no record of birds being fed deliberately. Birds that tolerated noise were more likely to approach a returning boat and find discarded fish. They could then afford to spend less time searching elsewhere. The boats may have selected their companions without a fisherman ever intending to do so.",
  "id": "plan-2",
  "src": "图纸副页 · 独立挑战",
  "q": [
   {
    "ask": "What weakens the traditional account?",
    "opts": [
     "There is no evidence of deliberate feeding.",
     "Most fishing boats returned after dark.",
     "The birds were trained away from the island.",
     "Fish were rarely thrown away at sea."
    ],
    "why": "deliberately 对应有意训练。"
   },
   {
    "ask": "Which birds benefited?",
    "opts": [
     "Those less disturbed by noise.",
     "Those that caught the largest fish.",
     "Those avoiding the crowded jetty.",
     "Those familiar with individual fishermen."
    ],
    "why": "tolerated 指能够忍受。"
   },
   {
    "ask": "What does the final sentence suggest?",
    "opts": [
     "The association arose unintentionally.",
     "Fishermen chose the strongest birds.",
     "Boats were designed to attract birds.",
     "The birds protected their food supply."
    ],
    "why": "没有人计划这种筛选。"
   }
  ]
 },
 {
  "title": "After the Harvest",
  "text": "The fruit reached the packing shed in excellent condition. Nevertheless, more than a third of it was lost before shipment. Boxes had been stacked tightly to save space. By the time the outer fruit looked bruised, the centre was already warm and damp. The second shipment travelled in loosely stacked crates. It occupied an extra cart but arrived in far better condition.",
  "id": "plan-3",
  "src": "图纸副页 · 独立挑战",
  "q": [
   {
    "ask": "Where did the damage begin?",
    "opts": [
     "In storage before the journey.",
     "On the road to the market.",
     "In the field before picking.",
     "At the final sales counter."
    ],
    "why": "before shipment 是关键。"
   },
   {
    "ask": "Why were the boxes packed closely?",
    "opts": [
     "To use less room.",
     "To retain moisture.",
     "To prevent bruising.",
     "To shorten the journey."
    ],
    "why": "save space 对应 use less room。"
   },
   {
    "ask": "What trade-off was accepted?",
    "opts": [
     "More transport space for less spoilage.",
     "Lower quality for a shorter journey.",
     "Fewer crates in exchange for more fruit.",
     "A higher temperature for faster packing."
    ],
    "why": "第二批多用一辆车却损失更少。"
   }
  ]
 },
 {
  "title": "The Dye House",
  "text": "A new dye reduced the time required to colour cloth from days to minutes. Customers initially welcomed cheaper fabric. After a few washes, however, the colours faded. The dyers returned to a traditional soaking method while keeping the new mechanical looms. The decision pleased neither those who wanted the old workshop back exactly as it was nor those who equated speed with improvement.",
  "id": "plan-4",
  "src": "图纸副页 · 独立挑战",
  "q": [
   {
    "ask": "What attracted customers at first?",
    "opts": [
     "Lower prices.",
     "Lasting colours.",
     "Traditional designs.",
     "Faster delivery by rail."
    ],
    "why": "cheaper fabric 是顾客最先看到的好处。"
   },
   {
    "ask": "What was retained?",
    "opts": [
     "Modern weaving equipment.",
     "The faster colouring process.",
     "The original workshop layout.",
     "An entirely traditional method."
    ],
    "why": "keeping 引出保留的部分。"
   },
   {
    "ask": "What principle guided the decision?",
    "opts": [
     "Judge each change on its merits.",
     "Adopt new methods in every department.",
     "Restore every traditional practice.",
     "Reduce costs regardless of quality."
    ],
    "why": "新旧方法各取所长。"
   }
  ]
 },
 {
  "title": "A Standard Measure",
  "text": "Two bags of seed of equal weight need not contain the same number of seeds. This simple observation explains why the cooperative stopped pricing seed by weight alone. The new label also states how many seeds germinated in a test sample under identical conditions. It cannot promise a harvest. It does, however, make comparisons between suppliers less dependent on guesswork.",
  "id": "plan-5",
  "src": "图纸副页 · 独立挑战",
  "q": [
   {
    "ask": "Why does the writer mention two bags?",
    "opts": [
     "To expose a weakness in using weight alone.",
     "To recommend a minimum weight for each bag.",
     "To show that larger seeds always grow faster.",
     "To explain the cost of transport."
    ],
    "why": "等重不等于同样数量。"
   },
   {
    "ask": "What is controlled in the test?",
    "opts": [
     "The conditions for germination.",
     "The size of the final crop.",
     "The prices set by suppliers.",
     "The weight of individual seeds."
    ],
    "why": "identical conditions 是相同条件。"
   },
   {
    "ask": "What does the new label offer?",
    "opts": [
     "A better basis for comparison.",
     "A guarantee of a successful crop.",
     "A precise forecast of farm income.",
     "A fixed price for every variety."
    ],
    "why": "不能保证收成。"
   }
  ]
 },
 {
  "title": "The Footpath",
  "text": "Every spring the two districts argued over who should maintain the path that divided them. The path was rarely used, and a new road made it even less necessary. Yet when the council proposed paving it permanently, residents objected. The annual repair was the only occasion on which people from both districts ate together. A permanent solution to one problem would have quietly created another.",
  "id": "plan-6",
  "src": "图纸副页 · 独立挑战",
  "q": [
   {
    "ask": "Why had the path lost importance?",
    "opts": [
     "A road provided another route.",
     "The districts had agreed to merge.",
     "Maintenance had become too costly.",
     "The council had closed the crossing."
    ],
    "why": "new road 提供了替代路线。"
   },
   {
    "ask": "What did residents value?",
    "opts": [
     "The gathering during repairs.",
     "The appearance of the old surface.",
     "The income from passing visitors.",
     "The shorter route between markets."
    ],
    "why": "共同吃饭是隐含价值。"
   },
   {
    "ask": "What new problem was feared?",
    "opts": [
     "Less contact between the districts.",
     "Disputes over who should pay for paving.",
     "Increased traffic along the old path.",
     "The loss of a second road."
    ],
    "why": "把维修机会永久取消，也就失去见面机会。"
   }
  ]
 },
 {
  "title": "The Watchtower",
  "text": "After several unfamiliar carts passed at night, the village ordered a watchtower. The builder proposed a weighbridge instead. A week later the drivers returned, carrying flour for a neighbouring village and looking for a place to trade. The weighbridge was built. It is tempting to say the builder predicted the visit. In fact she had simply asked what would be useful even if no threat materialised.",
  "id": "plan-7",
  "src": "图纸副页 · 独立挑战",
  "q": [
   {
    "ask": "Why was a tower proposed?",
    "opts": [
     "Unfamiliar traffic raised concern.",
     "Merchants had requested a landmark.",
     "A flour shipment had disappeared.",
     "The village needed a storage site."
    ],
    "why": "先有陌生车队，才有担心。"
   },
   {
    "ask": "What did the drivers want?",
    "opts": [
     "An opportunity to trade.",
     "Directions to a local tower.",
     "Permission to build a bridge.",
     "Payment for missing flour."
    ],
    "why": "looking for a place to trade。"
   },
   {
    "ask": "How does the author explain the builder’s choice?",
    "opts": [
     "She considered more than one outcome.",
     "She knew exactly when traders would return.",
     "She had been warned about the missing flour.",
     "She doubted the drivers could find the village."
    ],
    "why": "even if 表示为多种情况考虑。"
   }
  ]
 },
 {
  "title": "The Closed Notebook",
  "text": "One class copied the diagrams until everyone recognised them. Another class closed the notebook after each lesson and tried to draw the diagrams from memory the next morning. The first class made fewer mistakes during practice. A month later the other class did better on unfamiliar examples. The teacher concluded that the ease of a lesson was a poor guide to what would remain of it.",
  "id": "plan-8",
  "src": "图纸副页 · 独立挑战",
  "q": [
   {
    "ask": "What did the second class do?",
    "opts": [
     "Reconstructed diagrams after a delay.",
     "Studied a larger number of diagrams.",
     "Copied each diagram before breakfast.",
     "Corrected the first class’s errors."
    ],
    "why": "from memory 是主动回忆。"
   },
   {
    "ask": "When did the first group perform better?",
    "opts": [
     "During the training sessions.",
     "In the test one month later.",
     "When faced with new examples.",
     "On the delayed drawing exercise."
    ],
    "why": "注意 during practice。"
   },
   {
    "ask": "What does the final sentence imply?",
    "opts": [
     "Fluency in practice may be deceptive.",
     "Easy lessons produce stronger memories.",
     "All errors during practice are beneficial.",
     "New examples should be avoided initially."
    ],
    "why": "区分练习流畅和长期掌握。"
   }
  ]
 },
 {
  "title": "A Battery for the Square",
  "text": "There was enough stored power to light either the mayor’s house all night or the public hall for two hours. No one disputed the figures. The argument began when a councillor proposed measuring the value of light in hours alone. In the end the lamp went to the hall, where twenty people were learning to read. Two hours, the teacher remarked, can sometimes add up to forty.",
  "id": "plan-9",
  "src": "图纸副页 · 独立挑战",
  "q": [
   {
    "ask": "What caused the disagreement?",
    "opts": [
     "The criterion used to measure benefit.",
     "The accuracy of the battery readings.",
     "The mayor’s estimate of repair costs.",
     "The number of people taking classes."
    ],
    "why": "争论的是衡量标准。"
   },
   {
    "ask": "Where did the lamp go?",
    "opts": [
     "To a shared learning space.",
     "To the mayor’s house at night.",
     "To the battery testing station.",
     "To a classroom in another town."
    ],
    "why": "hall 是大家学习的地方。"
   },
   {
    "ask": "What does forty represent?",
    "opts": [
     "The total hours enjoyed by learners.",
     "The remaining lifetime of the battery.",
     "The number of lamps the village needs.",
     "The number of lessons given each month."
    ],
    "why": "二十人各两小时。"
   }
  ]
 }
];
