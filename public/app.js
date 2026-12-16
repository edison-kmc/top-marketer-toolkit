{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);

/* ---------- content ---------- */
const PILLARS=[
 {id:'listings',name:'Win listings',c:'--p1'},
 {id:'seen',name:'Get seen',c:'--p2'},
 {id:'leads',name:'Get leads',c:'--p3'},
 {id:'community',name:'Own the community',c:'--p4'},
 {id:'systems',name:'Run the business',c:'--p5'}];
const QUIZ=[
 ['listings','Do sellers get a packet or videos from you before the listing appointment?'],
 ['listings','Do you bring a premium presentation, like a CMA box, to appointments?'],
 ['listings','Do you run a repeating drop-off and postcard sequence in a farm?'],
 ['seen','Do you post a new video at least once a week?'],
 ['seen','Do you send a monthly market update to your sphere?'],
 ['seen','Are you showing up on three or more channels every week?'],
 ['leads','Do you have a funnel built for a neighborhood or niche?'],
 ['leads','Do you run ads with a pixel and retargeting set up?'],
 ['leads','Is your ideal client written down, with where to find them?'],
 ['community','Have you hosted or sponsored a local event in the last 6 months?'],
 ['community','Do you regularly spotlight local businesses or causes?'],
 ['community','Are you known as the go-to agent for a specific area?'],
 ['systems','Is every lead in a CRM with a follow-up plan?'],
 ['systems','Do you review your numbers (leads, appointments, money) every month?'],
 ['systems','Do you have templates or automations for your transactions?']];

const TOOLS=[
 {id:'packet',p:'listings',kind:'check',name:'Listing Packet Builder',ch:'Chapter 2 · Win Before You Arrive',ds:'What to send sellers before you show up',
  items:[['Before','Personal welcome video sent within an hour of booking'],['Before','Printed packet on quality stock, delivered or mailed'],['Before','Your recent stats: days on market, list-to-sale ratio, homes sold'],['Before','Examples of your listing marketing: photos, video tour, ads'],['Before','Short client stories or reviews you already have'],['Before','Follow-up text the day before to confirm and answer questions'],['At the appointment','Walk the home first and ask what matters most to them'],['At the appointment','Show, don\'t tell: open your marketing examples on a tablet'],['At the appointment','Agree on prep and staging steps to get the home show-ready'],['After','Thank-you note and next-steps recap within 24 hours']]},
 {id:'cmabox',p:'listings',kind:'check',name:'CMA Box Checklist',ch:'Chapter 12 · Claim the Zip Code',ds:'Assemble a box that wins before the meeting',
  items:[['Initial call','Treat the first call as an interview: motivation, timing, price hopes'],['Initial call','Book the appointment and tell them a box is on its way'],['In the box','Printed CMA with comps and your pricing reasoning'],['In the box','Marketing plan for their home, step by step'],['In the box','Your bio, results and what makes you different'],['In the box','Seller\'s guide: timeline, costs, what to expect'],['In the box','A small branded gift that fits the neighborhood'],['In the box','QR code to a video walking them through the box'],['Delivery','Hand-deliver 1 to 2 days before the appointment'],['Delivery','Text a short video once it arrives']]},
 {id:'dropoff',p:'listings',kind:'sched',name:'CMA Drop-Off Planner',ch:'Chapter 12 · Claim the Zip Code',ds:'Seven farm touches, dated for you',
  items:[[0,'Drop-off 1: personalised CMA at the door'],[7,'Postcard 1: follow-up on the CMA'],[14,'Drop-off 2: seller\'s guide'],[21,'Postcard 2: recent sales in the area'],[28,'Drop-off 3: market stats and home tips'],[35,'Postcard 3: invitation to a face-to-face valuation'],[42,'CMA box offer to every homeowner who responded']]},
 {id:'openhouse',p:'listings',kind:'check',name:'Open House Game Plan',ch:'Chapter 11 · Open Houses Done Right',ds:'Run an open house with everything behind it',
  items:[['The week before','Knock on neighbors\' doors and invite them to a private preview'],['The week before','Post a video tour and teaser clips on every channel'],['The week before','Line up a lender partner to host a table'],['On the day','Branded signs and a welcome setup from the curb to the door'],['On the day','Sign-in by QR code for every guest'],['On the day','Ask about the guest\'s plans and needs, not only the house'],['On the day','Note each guest\'s timeline and what they\'re looking for'],['Follow-up','Personal text or video to every guest within 24 hours'],['Follow-up','Add every guest to a nurture sequence in your CRM'],['Follow-up','Send neighbors the result and a market update']]},
 {id:'coach',p:'listings',kind:'chat',name:'Listing Script Coach',ch:'Chapter 14 · Stop Using AI for Content, Start Using AI for Clients',ds:'Role-play a seller, then get feedback'},
 {id:'video',p:'seen',kind:'ai',name:'Video Topic Generator',ch:'Chapter 4 · Video: Your Secret Weapon',ds:'A month of video ideas with hooks',
  fields:[['topic','Focus this month','Buyers moving up in my farm'],['style','Your style','Warm and practical']],
  prompt:f=>`Create 12 short video ideas for a real estate agent or loan officer for one month. Focus: ${f.topic}. Tone: ${f.style}. Each video solves one problem a local buyer or seller has, like the book suggests. For each give: a title, a one-line hook to say in the first 3 seconds, and 3 talking points. Group them by week (## Week 1 etc.), use "- " bullets.`,
  fallback:(f,P)=>['Week 1','What a home in '+P.farm+' is worth right now','3 mistakes sellers make before listing','Week 2','Is now a good time to move up?','What '+(P.niche||'buyers')+' ask me most','Week 3','Inside a recent sale: what got it sold','Hidden costs of buying, explained','Week 4','Best local spots in '+P.farm,'How I market a home differently']},
 {id:'market',p:'seen',kind:'ai',name:'Market Update Generator',ch:'Chapter 2 · Win Before You Arrive',ds:'Turn this month\'s stats into a script',
  fields:[['price','Median sale price','$612,000'],['change','Change vs last year','+3.8%'],['dom','Average days on market','24'],['inv','Months of inventory','1.9']],
  prompt:f=>`Write a monthly market update for a real estate agent that leads with value. Stats: median price ${f.price}, change ${f.change}, days on market ${f.dom}, months of inventory ${f.inv}. Give: ## 60-second video script (plain spoken words), ## Social caption (under 80 words), ## Email subject lines (3 options, "- " bullets). Explain what the numbers mean for buyers and sellers, no hype.`,
  fallback:(f,P)=>[`Hi, it's ${P.name}, with your ${P.farm} market update.`,`The median sale price is ${f.price}, ${f.change} versus last year.`,`Homes are selling in about ${f.dom} days, and we have ${f.inv} months of inventory.`,'For sellers: pricing right still gets fast offers.','For buyers: come in prepared with a pre-approval.','Want to know what this means for your home? Message me.']},
 {id:'voice',p:'seen',kind:'ai',name:'Authentic Voice Finder',ch:'Chapter 4 · Video: Your Secret Weapon',ds:'Find the on-camera style that fits you',
  fields:[['you','Three words friends use for you','Funny, direct, caring'],['love','What you love talking about','Local food spots and first-time buyers'],['fear','What holds you back on camera','I ramble and hate how I sound']],
  prompt:f=>`Help a real estate agent find their authentic on-camera voice. They are: ${f.you}. They love talking about: ${f.love}. Holding them back: ${f.fear}. Give ## Your voice (a name for their style and 2 sentences), ## Formats that fit you (4 "- " bullets), ## First 3 videos to record, ## Getting past "${f.fear}" (3 practical tips).`},
 {id:'omni',p:'seen',kind:'ai',name:'Omnipresence Calendar',ch:'Chapter 3 · The Monetization Multiplier',ds:'One week of posts across every channel',
  fields:[['channels','Channels you use','Facebook, Instagram, YouTube, email'],['theme','This week\'s theme','Spring selling season']],
  prompt:f=>`Build a 7-day content plan for a real estate agent so they show up everywhere. Channels: ${f.channels}. Theme: ${f.theme}. For each day (## Monday etc.) list each channel as "- Channel: what to post" with one concrete idea. Repurpose one main video across channels where possible.`},
 {id:'aeo',p:'seen',kind:'ai',name:'AI Search Authority Planner',ch:'Chapter 13 · Who Is Being Recommended, You or Your Competition',ds:'Get recommended when people ask AI',
  fields:[['area','Area you serve','Laguna West and Elk Grove'],['services','What you want to be known for','Move-up families, VA loans']],
  prompt:f=>`Plan content that helps an agent or loan officer get recommended when people ask AI assistants (ChatGPT, Google AI answers) about ${f.area}. Known for: ${f.services}. Give ## 12 question-style video titles (questions locals would type into AI), ## What to put on your website and profiles so AI can cite you (5 "- " bullets), ## How to tell if it's working. Plain, specific, no jargon.`},
 {id:'vsl',p:'leads',kind:'ai',name:'VSL Script Builder',ch:'Chapter 8 · The Sale Before the Sale (VSL)',ds:'Draft a video sales letter that sells before you meet',
  fields:[['who','Who it\'s for','Homeowners in Laguna West thinking of selling'],['mechanism','Your unique method','My 3-week pre-market launch'],['data','A number that shows the old way fails','Most listings sit 30% longer without pre-launch buzz']],
  prompt:f=>`Write a video sales letter (VSL) script for a real estate agent or loan officer. Audience: ${f.who}. Their unique method: ${f.mechanism}. Data that contradicts the old way: ${f.data}. Give ## 3 alternative openings for different viewers, ## The problem, ## Why the old way fails (use the data), ## The method, step by step, ## Proof to add (what to show on screen), ## The one call to action. Written to be spoken, about 5 minutes.`},
 {id:'seminar',p:'community',kind:'ai',name:'Seminar Planner',ch:'Chapter 9 · The Meeting Nobody Else Is Running',ds:'Plan a small, specific in-person event',
  fields:[['topic','Seminar topic','Downsizing for empty nesters'],['who','Who should come','Homeowners 55+ in Laguna West'],['when','When','A Thursday evening in 4 weeks']],
  prompt:f=>`Plan a small, specific in-person seminar for a real estate agent or loan officer. Topic: ${f.topic}. Audience: ${f.who}. When: ${f.when}. Smaller and specific beats big and general. Give ## Title and promise, ## 4-week promotion timeline, ## Run of show (60 minutes), ## Materials to hand out, ## Follow-up for attendees and no-shows. Use "- " bullets.`},
 {id:'funnel',p:'leads',kind:'ai',name:'Authority Funnel Builder',ch:'Chapter 5 · The Authority Funnel Stack',ds:'Plan a funnel for an area or niche',
  fields:[['area','Neighborhood or niche','Laguna West'],['offer','What people get for their info','Monthly home value report']],
  prompt:f=>`Plan an authority funnel for a real estate agent or loan officer targeting ${f.area}. Lead offer: ${f.offer}. Give: ## Landing page (headline, 3 bullets, call to action), ## Content to drive traffic (5 video or post ideas), ## Ads (who to target and retarget), ## Follow-up sequence (5 touches over 30 days), ## What to track. Show how it turns attention into appointments without chasing. Use "- " bullets.`},
 {id:'ads',p:'leads',kind:'ads',name:'Facebook Ads Planner',ch:'Chapter 10 · Everyone Is Fighting Over the Same 3%',ds:'Split a budget across the ad ladder'},
 {id:'icp',p:'leads',kind:'ai',name:'Ideal Client Builder',ch:'Chapter 12 · Claim the Zip Code',ds:'Define who you serve best',
  fields:[['best','Describe your best past client','Young family upgrading from a condo'],['why','Why they were great','Referred 3 friends, easy to work with']],
  prompt:f=>`Build an ideal client profile for a real estate agent. Best past client: ${f.best}. Why: ${f.why}. Give ## Who they are, ## What keeps them up at night, ## Where they spend time online and locally, ## What content attracts them (5 ideas), ## How to reach more like them. Use "- " bullets.`},
 {id:'events',p:'community',kind:'event',name:'Community Event Planner',ch:'Chapter 15 · Be the Ritz',ds:'Timelines for events that build your name'},
 {id:'audit',p:'systems',kind:'check',name:'Systems Audit',ch:'Chapter 16 · Work Smarter, Not Harder',ds:'Find the gaps that cost you deals',
  items:[['CRM','Every lead enters one CRM automatically'],['CRM','Each lead source has its own follow-up plan'],['CRM','Past clients get touched at least monthly'],['Transactions','Checklist per transaction from contract to close'],['Transactions','Template emails for each milestone'],['Finances','Business account separate from personal'],['Finances','Money set aside for taxes every month'],['Finances','Monthly review of spend vs. results'],['Marketing','Content calendar planned a month ahead'],['Marketing','Brand kit: colors, fonts, headshots, logo files']]},
 {id:'timeback',p:'systems',kind:'time',name:'Time-Back Calculator',ch:'Chapter 16 · Work Smarter, Not Harder',ds:'Hours you could win back each year'},
 {id:'roadmap',p:'systems',kind:'check',name:'90-Day Action Plan',ch:'Chapter 17 · Set the Goal, Burn the Boats',ds:'Turn the book into a 90-day to-do list',
  items:[['Days 1–30','Pick one farm or niche to own'],['Days 1–30','Set up a business page and CRM'],['Days 1–30','Record your first 5 videos, imperfect is fine'],['Days 1–30','Tell your sphere you\'re in business'],['Days 31–60','Post video weekly and send your first market update'],['Days 31–60','Launch a simple funnel with a lead offer'],['Days 31–60','Start a CMA drop-off sequence in your farm'],['Days 61–90','Run your first small retargeting ad'],['Days 61–90','Host or co-host a small community event'],['Days 61–90','Review your numbers and double what worked']]}];
const EVENTS={
 'Community Date Night':['8 weeks out: pick a local restaurant partner and a date','6 weeks: agree on a giveaway (dinner for two, sitter credit)','5 weeks: film a teaser video at the venue','4 weeks: open sign-ups through a simple form','2 weeks: post daily stories featuring the partner','Event: go live, introduce the partner, draw winners','Next day: thank-you video tagging everyone','1 week after: follow up with every sign-up'],
 'Holiday Giveaway Series':['6 weeks out: line up 12 local businesses to feature','5 weeks: collect a gift or discount from each','4 weeks: film a 30-second spotlight per business','2 weeks: announce the series and how to enter','Each day: release one spotlight and one giveaway','Final day: recap video thanking every partner','After: send partners the views and entries they got'],
 'Live Here, Give Here':['Pick a local cause that matters to your area','Meet the organisers and agree on a goal','Commit a donation from each closing or a matching drive','Film the story of the cause and why you care','Share progress updates every two weeks','Celebrate the result publicly with the organisers'],
 'Client Appreciation Party':['Choose a family-friendly date and venue','Invite past clients and their friends by mail and text','Add a draw: ask guests to bring a friend','Set up photo spots with your branding','Collect contact info for every new guest','Send photos and a thank-you within 48 hours']};

/* ---------- state ---------- */
const SAMPLE_P={name:'Jordan Reyes',market:'Elk Grove, CA',farm:'Laguna West',niche:'move-up families',exp:'1–3 years',sample:true};
const SAMPLE_A=[2,1,0,1,1,0,0,0,1,2,1,1,2,1,0];
let S={profile:Object.assign({},SAMPLE_P),answers:SAMPLE_A.slice(),checks:{packet:{0:1,2:1,3:1},roadmap:{0:1,1:1,2:1,3:1,4:1}},dropStart:null,event:'Community Date Night',fields:{},ads:900,tb:{calls:8,repeat:5,prep:4,appts:4},theme:'auto',bookPage:1,bookTab:'read',zoom:1,podChap:1,podPos:{},podRate:1,readMode:'text',txChap:0,txSize:2,txPos:{},studyChap:1,studyMode:'recap',studyKnown:{},studyQuiz:{},view:'home'};
try{const r=localStorage.getItem('tpt-v1');if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
const save=()=>{try{localStorage.setItem('tpt-v1',JSON.stringify({profile:S.profile,answers:S.answers,checks:S.checks,dropStart:S.dropStart,event:S.event,fields:S.fields,ads:S.ads,tb:S.tb,theme:S.theme,podChap:S.podChap,podPos:S.podPos,podRate:S.podRate,bookPage:S.bookPage,bookTab:S.bookTab,zoom:S.zoom,readMode:S.readMode,txChap:S.txChap,txSize:S.txSize,txPos:S.txPos,studyChap:S.studyChap,studyMode:S.studyMode,studyKnown:S.studyKnown,studyQuiz:S.studyQuiz}))}catch(e){}};
const chats={ask:[],coach:[]};
let sample=null,aiState='pending';
(async()=>{try{sample=window.claude?await window.claude.use('sample'):null}catch(e){sample=null}aiState=sample?'on':'off';if(S.view.startsWith('tool:')||S.view==='ask')render()})();

const scores=()=>{const out={};PILLARS.forEach(p=>{let t=0,n=0;QUIZ.forEach((q,i)=>{if(q[0]===p.id){n+=2;t+=S.answers[i]??0}});out[p.id]=Math.round(t/n*100)});return out};
const overall=sc=>Math.round(PILLARS.reduce((a,p)=>a+sc[p.id],0)/PILLARS.length);
const col=v=>`var(${v})`;
const tool=id=>TOOLS.find(t=>t.id===id);
const pil=id=>PILLARS.find(p=>p.id===id);
const toolDone=t=>{const c=S.checks[t.id]||{};const n=(t.items||[]).length;return n?Object.keys(c).length/n:0};
const BEST={listings:'packet',seen:'video',leads:'funnel',community:'seminar',systems:'audit'};

/* ---------- nav ---------- */
const ICON={home:'<path d="M4 11l8-7 8 7v9h-5v-6h-6v6H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',tools:'<rect x="4" y="4" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="13" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/>',book:'<path d="M12 6c-2-1.5-5-2-8-1.6V19c3-.4 6 .1 8 1.6 2-1.5 5-2 8-1.6V4.4C17 4 14 4.5 12 6zM12 6v14.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',ask:'<path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2H10l-5 4v-4a2 2 0 01-1-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',me:'<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6" fill="none" stroke="currentColor" stroke-width="1.8"/>'};

/* ---------- graphics: icons, cover art, motion ---------- */
const TI={packet:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 12h6M9.5 15.5h6"/>',cmabox:'<path d="M12 3l8 4v10l-8 4-8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/>',dropoff:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M4 10h16M9 15l2 2 4-4"/>',openhouse:'<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',coach:'<path d="M5 5h14a2 2 0 012 2v8a2 2 0 01-2 2h-7l-5 4v-4H5a2 2 0 01-2-2V7a2 2 0 012-2z"/><path d="M8 10h8M8 13h5"/>',video:'<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="M16 10l5-3v10l-5-3z"/>',market:'<path d="M5 20v-7M11 20V6M17 20v-10M3 20h18"/>',voice:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',omni:'<circle cx="12" cy="12" r="2"/><path d="M7.5 7.5a6 6 0 000 9M16.5 7.5a6 6 0 010 9M4.5 4.5a10 10 0 000 15M19.5 4.5a10 10 0 010 15"/>',aeo:'<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4M11 8.5v5M8.5 11h5"/>',vsl:'<rect x="3" y="5" width="18" height="12" rx="2.5"/><path d="M10 9l5 2.5-5 2.5zM8 21h8"/>',seminar:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20c0-3.5 2.5-5.5 6-5.5s6 2 6 5.5M16 14.5c3 0 5 1.8 5 4.5"/>',funnel:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',ads:'<path d="M4 10v4h3l8 4V6L7 10z"/><path d="M18 9a4 4 0 010 6"/>',icp:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>',events:'<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4 6.8 19.2l1-5.9L3.5 9.2l5.9-.8z"/>',audit:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 3h6v3H9zM9 12l2 2 4-4M9 17h6"/>',timeback:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 3h6"/>',roadmap:'<path d="M6 21V4"/><path d="M6 5h11l-2 4 2 4H6"/>'};
const toolIco=id=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TI[id]||'<circle cx="12" cy="12" r="7"/>'}</svg>`;
Object.assign(ICON,{
 home:'<path d="M4 11l8-7 8 7v9h-5v-6h-6v6H4z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
 tools:'<rect x="4" y="4" width="7" height="7" rx="2" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="7" rx="2" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="7" height="7" rx="2" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="13" width="7" height="7" rx="2" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.8"/>',
 book:'<path d="M12 6c-2-1.5-5-2-8-1.6V19c3-.4 6 .1 8 1.6 2-1.5 5-2 8-1.6V4.4C17 4 14 4.5 12 6z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 6v14.6" stroke="currentColor" stroke-width="1.8" fill="none"/>',
 ask:'<path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2H10l-5 4v-4a2 2 0 01-1-2z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 9h8M8 12h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
 me:'<circle cx="12" cy="8" r="4" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.8"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'});
const COVP=[['#FFE86B','#F5C400','#121317'],['#3A3C4A','#121317','#FDE003'],['#FFB45F','#F07A10','#FFFFFF'],['#FF8A8E','#E5484D','#FFFFFF'],['#D5D7E0','#8A8D99','#121317']];
function cover(seed,label,big){const P=COVP[((seed%5)+5)%5],s=seed*7+11,r=k=>(((s+k)*9301+49297)%233280)/233280,id='cg'+seed+(big?'b':'');
 const sh=[0,1,2].map(k=>{const x=10+r(k*3)*80,y=10+r(k*3+1)*80,z=14+r(k*3+2)*26;return k===1?`<rect x="${x-z/2}" y="${y-z/2}" width="${z}" height="${z}" rx="6" transform="rotate(${Math.round(r(k+9)*60)} ${x} ${y})" fill="${P[2]}" opacity=".13"/>`:`<circle cx="${x}" cy="${y}" r="${z}" fill="${P[2]}" opacity="${k?'.1':'.15'}"/>`}).join('');
 const bars=[0,1,2,3].map(k=>`<rect x="${60+k*9}" y="${78-(k+1)*(6+r(k+20)*5)}" width="6" height="${(k+1)*(6+r(k+20)*5)}" rx="1.5" fill="${P[2]}" opacity=".22"/>`).join('');
 return`<svg class="cv${big?' big':''}" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${P[0]}"/><stop offset="1" stop-color="${P[1]}"/></linearGradient></defs><rect width="100" height="100" fill="url(#${id})"/>${sh}${bars}<text x="12" y="${big?88:90}" font-family="Plus Jakarta Sans,system-ui,sans-serif" font-weight="800" font-size="${String(label).length>1?40:56}" fill="${P[2]}" letter-spacing="-2">${label}</text></svg>`}
const lvlName=o=>o<20?'Getting started':o<40?'Building momentum':o<60?'Rising marketer':o<80?'Local authority':'Top marketer';
let fxLast='',fxT=0;
function fxKick(v){const key=v+(v==='book'?S.bookTab:'');if(key===fxLast)return;fxLast=key;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const b=document.body;b.classList.remove('tmfx');void b.offsetWidth;b.classList.add('tmfx');clearTimeout(fxT);fxT=setTimeout(()=>b.classList.remove('tmfx'),1100);
 document.querySelectorAll('[data-count]').forEach(el=>{const n=+el.dataset.count,t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/850),e=1-Math.pow(1-k,3);el.textContent=Math.round(n*e);if(k<1)requestAnimationFrame(f)})(t0)})}
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const w=document.createElement('div');w.className='cfw';w.setAttribute('aria-hidden','true');const C=['#FDE003','#F5C400','#121317','#F07A10','#E5484D','#8A8D99'];
 for(let i=0;i<46;i++){const p=document.createElement('i');p.style.cssText=`left:${Math.random()*100}%;background:${C[i%C.length]};animation-delay:${Math.random()*.25}s;animation-duration:${1.3+Math.random()*.9}s;--dx:${(Math.random()-.5)*160}px;--rot:${Math.round(Math.random()*720)}deg;width:${6+Math.random()*6}px;height:${9+Math.random()*7}px`;w.appendChild(p)}
 document.body.appendChild(w);setTimeout(()=>w.remove(),2600)}
document.addEventListener('change',e=>{const c=e.target&&e.target.closest&&e.target.closest('[data-chk]');if(!c||!c.checked)return;const t=tool(c.dataset.chk.slice(0,c.dataset.chk.lastIndexOf(':')));if(t&&t.items&&toolDone(t)>=1)confetti()});
const NAV=[['home','Home'],['tools','Tools'],['book','Book'],['ask','Ask'],['me','Profile']];
function renderNav(){const cur=S.view.startsWith('tool:')?'tools':S.view==='quiz'||S.view==='reminders'?'home':S.view;$('#nav').innerHTML=NAV.map(([k,l])=>`<button data-go="${k}" class="${cur===k?'on':''}" aria-current="${cur===k?'page':'false'}"><svg viewBox="0 0 24 24">${ICON[k]}</svg>${l}</button>`).join('')}
function go(v){if(typeof hlClear==='function')hlClear();S.view=v;render();window.scrollTo(0,0)}

const top=(title,sub,back)=>`<header class="top">${back?`<button class="back" data-go="${back}" aria-label="Back"><svg width="18" height="18" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>`:''}<h1>${title}${sub?`<span class="sub">${sub}</span>`:''}</h1><button class="themebtn" data-go="reminders" aria-label="Reminders${dueCount()?', '+dueCount()+' due':''}" title="Reminders">${BELL}<span class="bdg"${dueCount()?'':' hidden'}>${dueCount()}</span></button><button class="themebtn" id="themeBtn" aria-label="${isDark()?'Switch to day mode':'Switch to night mode'}" title="${isDark()?'Day mode':'Night mode'}">${isDark()?SUN:MOON}</button></header>`;

/* ---------- day / night ---------- */
const ROOT=document.documentElement,HOST_THEME=ROOT.getAttribute('data-theme');
const SUN='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
const MOON='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg>';
function isDark(){const t=S.theme==='auto'?ROOT.getAttribute('data-theme'):S.theme;if(t==='dark')return true;if(t==='light')return false;return matchMedia('(prefers-color-scheme: dark)').matches}
let themeLock=false;function applyTheme(){themeLock=true;if(S.theme==='auto'){if(HOST_THEME)ROOT.setAttribute('data-theme',HOST_THEME);else ROOT.removeAttribute('data-theme');ROOT.style.colorScheme=HOST_THEME||''}else{ROOT.setAttribute('data-theme',S.theme);ROOT.style.colorScheme=S.theme}themeLock=false}
try{new MutationObserver(()=>{if(!themeLock&&S.theme!=='auto'&&ROOT.getAttribute('data-theme')!==S.theme)applyTheme()}).observe(ROOT,{attributes:true,attributeFilter:['data-theme']})}catch(e){}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(S.theme==='auto')render()})}catch(e){}

/* ---------- ring ---------- */
function ring(sc){
 const o=overall(sc);
 const cols=PILLARS.map(p=>{const v=sc[p.id];return`<div class="sbc"><b>${v}</b><div class="sbt"><i style="height:${Math.max(v,4)}%;background:${col(p.c)}"></i></div><span>${p.name}</span></div>`}).join('');
 return`<div class="sbhead"><div><div class="sbn"><span data-count="${o}">${o}</span><small>/100</small></div><div class="small mute">Readiness score</div></div><span class="lvl">${lvlName(o)}</span></div><div class="sbars" role="img" aria-label="Readiness score ${o} out of 100. ${PILLARS.map(p=>p.name+' '+sc[p.id]).join(', ')}">${cols}</div>`}

/* ---------- reminders ---------- */
const BELL='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/></svg>';
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
const stamp=d=>ymd(d)+'T'+hm(d);
const REPEAT={none:'Once',daily:'Every day',weekly:'Every week',monthly:'Every month'};
let REM=[],remCol=null,dlApi=null,lastDue=-1;
try{REM=JSON.parse(localStorage.getItem('tpt-rem')||'[]')}catch(e){REM=[]}
const saveLocalRem=()=>{try{localStorage.setItem('tpt-rem',JSON.stringify(REM))}catch(e){}};
(async()=>{if(!window.claude)return;try{const [db,u,dl]=await Promise.all([claude.use('db'),claude.use('user'),claude.use('downloads')]);dlApi=dl;const uid=db&&u?await u.id():null;
 if(!db||!uid){remChanged(true);return}
 const col=db.collection('data/users/'+uid+'/app/reminders');let first=true;
 col.onSnapshot(s=>{const fromDb=s.docs.map(d=>Object.assign({},d.data(),{id:d.id}));
  if(first){first=false;const local=REM.filter(r=>!fromDb.some(x=>x.id===r.id));remCol=col;local.forEach(r=>{const {id,...data}=r;col.doc(id).set(data).catch(()=>{})});REM=fromDb.concat(local);try{localStorage.removeItem('tpt-rem')}catch(e){}}
  else REM=fromDb;remChanged(true)},()=>{remCol=null;remChanged(true)})}catch(e){}})();
const dueAt=r=>new Date(r.due).getTime();
const isDue=r=>!r.done&&dueAt(r)<=Date.now();
function dueCount(){return REM.filter(isDue).length}
function hasRem(title,at){return REM.some(r=>r.title===title&&r.due===at&&!r.done)}
function remChanged(full){const n=dueCount();document.querySelectorAll('.bdg').forEach(b=>{b.textContent=n;b.hidden=!n});
 if(!full&&n===lastDue)return;lastDue=n;
 if(['home','reminders','tool:dropoff'].includes(S.view)){const a=document.activeElement;if(a&&a.closest&&a.closest('#remForm')&&a.matches('input,select'))return;const y=scrollY;render();scrollTo(0,y)}}
function nextDue(r){const d=new Date(r.due);do{if(r.repeat==='daily')d.setDate(d.getDate()+1);else if(r.repeat==='weekly')d.setDate(d.getDate()+7);else d.setMonth(d.getMonth()+1)}while(d.getTime()<=Date.now());return stamp(d)}
function addRem(r){r=Object.assign({repeat:'none',tool:''},r,{id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),created:new Date().toISOString(),done:false});REM.push(r);
 if(remCol){const {id,...data}=r;remCol.doc(id).set(data).catch(()=>toast('Couldn\'t save that reminder. Try again.'))}else saveLocalRem();remChanged(true);return r}
function updRem(id,patch){const r=REM.find(x=>x.id===id);if(!r)return;Object.assign(r,patch);if(remCol)remCol.doc(id).update(patch).catch(()=>toast('Couldn\'t save that change. Try again.'));else saveLocalRem();remChanged(true)}
function delRem(id){REM=REM.filter(x=>x.id!==id);if(remCol)remCol.doc(id).delete().catch(()=>{});else saveLocalRem();remChanged(true)}
function doneRem(id){const r=REM.find(x=>x.id===id);if(!r)return;if(r.repeat&&r.repeat!=='none'){updRem(id,{due:nextDue(r)});toast('Done. Next one: '+fmtWhen({due:nextDue(r)}))}else updRem(id,{done:true})}
function snoozeRem(id){const r=REM.find(x=>x.id===id);if(!r)return;const t=new Date(r.due),d=new Date(Date.now()+86400000);d.setHours(t.getHours(),t.getMinutes(),0,0);updRem(id,{due:stamp(d)})}
function fmtWhen(r){const d=new Date(r.due),now=new Date(),tm=d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});const days=Math.round((new Date(ymd(d)+'T12:00')-new Date(ymd(now)+'T12:00'))/86400000);
 const day=days===0?'Today':days===1?'Tomorrow':days===-1?'Yesterday':d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});return day+', '+tm}
function gcal(r){const s=new Date(r.due),e=new Date(s.getTime()+1800000),f=d=>ymd(d).replace(/-/g,'')+'T'+hm(d).replace(':','')+'00';
 return'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(r.title)+'&dates='+f(s)+'/'+f(e)+'&details='+encodeURIComponent('Reminder from Top Marketer Toolkit')+(r.repeat&&r.repeat!=='none'?'&recur='+encodeURIComponent('RRULE:FREQ='+r.repeat.toUpperCase()):'')}
function icsText(r){const s=new Date(r.due),e=new Date(s.getTime()+1800000),f=d=>ymd(d).replace(/-/g,'')+'T'+hm(d).replace(':','')+'00',x=t=>String(t).replace(/[\\,;]/g,m=>'\\'+m).replace(/\n/g,' ');
 return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Top Marketer Toolkit//EN','BEGIN:VEVENT','UID:'+r.id+'@top-producer-toolkit','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+f(s),'DTEND:'+f(e),'SUMMARY:'+x(r.title),'DESCRIPTION:Reminder from Top Marketer Toolkit',...(r.repeat&&r.repeat!=='none'?['RRULE:FREQ='+r.repeat.toUpperCase()]:[]),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+x(r.title),'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n')}
async function dlIcs(id){const r=REM.find(x=>x.id===id);if(!r||!dlApi)return;try{await dlApi.save({filename:(r.title.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').slice(0,40)||'reminder')+'.ics',data:icsText(r)})}catch(e){if(e?.code!=='declined')toast('The calendar file couldn\'t be saved here.')}}
function toast(msg,open){document.querySelector('.toast')?.remove();const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');const b=document.createElement('b');b.textContent=msg;t.appendChild(b);
 if(open){const o=document.createElement('button');o.textContent='Open';o.dataset.go='reminders';o.addEventListener('click',()=>t.remove());t.appendChild(o)}
 const x=document.createElement('button');x.className='x';x.textContent='Close';x.addEventListener('click',()=>t.remove());t.appendChild(x);document.body.appendChild(t);setTimeout(()=>t.remove(),open?15000:5000)}
const alerted=new Set();
setInterval(()=>{REM.forEach(r=>{const k=r.id+r.due;if(isDue(r)&&!alerted.has(k)&&dueAt(r)>Date.now()-120000){alerted.add(k);toast('Reminder: '+r.title,true)}});remChanged(false)},30000);
const at=(days,h,m)=>{const d=new Date();d.setDate(d.getDate()+days);d.setHours(h,m||0,0,0);return stamp(d)};
const nextWd=(wd,h)=>{const d=new Date();d.setHours(h,0,0,0);let k=(wd-d.getDay()+7)%7;if(k===0&&d<=new Date())k=7;d.setDate(d.getDate()+k);return stamp(d)};
const nextMd=(md,h)=>{const d=new Date();d.setHours(h,0,0,0);d.setDate(md);if(d<=new Date())d.setMonth(d.getMonth()+1);return stamp(d)};
const PRESETS=[
 ['Record this week\'s video','weekly','video',()=>nextWd(1,9)],
 ['Post on every channel','daily','omni',()=>at(1,9)],
 ['Send my monthly market update','monthly','market',()=>nextMd(1,9)],
 ['Read the next chapter','weekly','book',()=>nextWd(0,19)],
 ['Review my numbers','monthly','audit',()=>nextMd(28,16)],
 ['Follow up with open house guests','none','openhouse',()=>at(1,10)],
 ['Retake the readiness scorecard','none','quiz',()=>at(90,9)]];
const linkGo=k=>k==='quiz'?'quiz':k==='book'?'book':'tool:'+k;
const linkName=k=>k==='quiz'?'Scorecard':k==='book'?'Read the book':(tool(k)?.name||'');
function remItem(r){const due=isDue(r);return`<div class="rem"><div class="rt">${esc(r.title)}</div><div class="rw ${due?'due':''}">${due?'Due · ':''}${esc(fmtWhen(r))}${r.repeat&&r.repeat!=='none'?' · '+REPEAT[r.repeat]:''}</div>
 <div class="row">${r.done?'':`<button class="mini" data-rdone="${r.id}">${r.repeat&&r.repeat!=='none'?'Done, next':'Done'}</button>`}${due?`<button class="mini" data-rsnooze="${r.id}">Tomorrow</button>`:''}${r.tool&&linkName(r.tool)?`<button class="mini" data-go="${linkGo(r.tool)}">${esc(linkName(r.tool))}</button>`:''}${r.done?'':`<a class="mini" href="${gcal(r)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">Google Calendar</a>${dlApi?`<button class="mini" data-rics="${r.id}">.ics file</button>`:''}`}<button class="mini" data-rdel="${r.id}">Delete</button></div></div>`}
function dueCard(){const due=REM.filter(isDue).sort((a,b)=>dueAt(a)-dueAt(b));
 if(due.length)return`<div class="card duecard"><div class="rl"><span>Due now</span><button class="mini" data-go="reminders" style="margin:0">All reminders</button></div>${due.slice(0,3).map(remItem).join('')}</div>`;
 const nx=REM.filter(r=>!r.done).sort((a,b)=>dueAt(a)-dueAt(b))[0];
 return nx?`<button class="tool" data-go="reminders"><span class="ic" style="background:var(--p2)">${BELL}</span><span><span class="nm">${esc(nx.title)}</span><br><span class="ds">Next reminder · ${esc(fmtWhen(nx))}</span></span><span class="ar">›</span></button>`:''}
function vRem(){const open=REM.filter(r=>!r.done).sort((a,b)=>dueAt(a)-dueAt(b)),due=open.filter(isDue),up=open.filter(r=>!isDue(r)),done=REM.filter(r=>r.done);
 const tomorrow=new Date(Date.now()+86400000);
 return top('Reminders','Keep the work on schedule','home')+`<div class="wrap">
 <h3 style="margin-top:4px">Quick add</h3><div class="chips">${PRESETS.map((p,i)=>`<button data-preset="${i}">${esc(p[0])}</button>`).join('')}</div>
 <form id="remForm" class="card"><label class="f"><span>Remind me to</span><input class="in" id="remTitle" name="title" maxlength="120" placeholder="Call back the Hendersons about their CMA" required></label>
 <div class="grid2"><label class="f"><span>Date</span><input class="in" type="date" id="remDate" name="date" value="${ymd(tomorrow)}" required></label><label class="f"><span>Time</span><input class="in" type="time" id="remTime" name="time" value="09:00"></label></div>
 <div class="grid2"><label class="f"><span>Repeat</span><select class="in" id="remRepeat" name="repeat">${Object.entries(REPEAT).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></label>
 <label class="f"><span>Open with it</span><select class="in" id="remTool" name="tool"><option value="">Nothing</option><option value="book">The book</option><option value="quiz">Scorecard</option>${TOOLS.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label></div>
 <button class="btn full" type="submit">Add reminder</button></form>
 ${due.length?`<h3>Due now</h3><div class="card duecard">${due.map(remItem).join('')}</div>`:''}
 <h3>Coming up</h3>${up.length?`<div class="card">${up.map(remItem).join('')}</div>`:'<p class="mute small">Nothing scheduled. Use a quick add above, or the Remind me buttons in the CMA Drop-Off Planner.</p>'}
 ${done.length?`<details style="margin-top:14px"><summary class="small mute" style="cursor:pointer">Done (${done.length})</summary><div class="card" style="margin-top:8px">${done.map(remItem).join('')}</div></details>`:''}
 <p class="note">Reminders pop up and show on the bell while the app is open. To get an alert on your phone when it's closed, tap Google Calendar${dlApi?' or download the .ics file for Apple or Outlook calendars':''}.</p>
 <p class="small mute">${remCol?'Saved to your account and private to you.':'Saved on this device.'}</p></div>`}
document.addEventListener('click',e=>{
 const rm=e.target.closest('[data-remind]');if(rm){e.preventDefault();const r=addRem({title:rm.dataset.rtitle,due:rm.dataset.remind,tool:rm.dataset.rtool});toast('Reminder set for '+fmtWhen(r));return}
 const pr=e.target.closest('[data-preset]');if(pr){const p=PRESETS[+pr.dataset.preset];const r=addRem({title:p[0],repeat:p[1],tool:p[2],due:p[3]()});toast('Added: '+p[0]+' · '+fmtWhen(r));return}
 const dn=e.target.closest('[data-rdone]');if(dn){doneRem(dn.dataset.rdone);return}
 const sz=e.target.closest('[data-rsnooze]');if(sz){snoozeRem(sz.dataset.rsnooze);return}
 const ic=e.target.closest('[data-rics]');if(ic){dlIcs(ic.dataset.rics);return}
 const dl=e.target.closest('[data-rdel]');if(dl){if(dl.dataset.sure)delRem(dl.dataset.rdel);else{dl.dataset.sure=1;dl.textContent='Tap to delete'}}});
document.addEventListener('submit',e=>{if(e.target.id!=='remForm')return;e.preventDefault();const f=e.target,title=f.elements.title.value.trim(),date=f.elements.date.value;if(!title||!date)return;
 const r=addRem({title:title.slice(0,120),due:date+'T'+(f.elements.time.value||'09:00'),repeat:f.elements.repeat.value,tool:f.elements.tool.value});document.activeElement?.blur();toast('Reminder set for '+fmtWhen(r));const y=scrollY;render();scrollTo(0,y)});

/* ---------- views ---------- */
function vHome(){
 const P=S.profile,sc=scores();const low=PILLARS.slice().sort((a,b)=>sc[a.id]-sc[b.id])[0];const t=tool(BEST[low.id]);
 return top('Top Marketer Toolkit','Companion to Top Producer = Top Marketer')+`<div class="wrap">
 <div class="hero"><svg class="hbg" viewBox="0 0 320 150" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs><linearGradient id="hg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FDE003" stop-opacity=".15"/><stop offset="1" stop-color="#FDE003" stop-opacity=".9"/></linearGradient></defs><g fill="url(#hg)"><rect x="170" y="100" width="22" height="50" rx="3"/><rect x="200" y="82" width="22" height="68" rx="3"/><rect x="230" y="60" width="22" height="90" rx="3"/><rect x="260" y="34" width="22" height="116" rx="3"/><rect x="290" y="12" width="22" height="138" rx="3"/></g><path d="M176 84l30-20 30-12 30-26 30-20" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4 7"/><circle cx="296" cy="6" r="5" fill="#fff"/></svg><div class="hk">Welcome back</div><div class="hn">Hi ${esc(P.name.split(' ')[0])}</div><div class="hs">${esc(P.farm)}, ${esc(P.market)}</div></div>
 ${dueCard()}
 <div class="card">${ring(sc)}
 <div class="row" style="margin-top:14px"><button class="btn ghost full" data-go="quiz">Retake the scorecard</button></div></div>
 <button class="next" data-go="tool:${t.id}"><div class="k">Your next best move · weakest pillar: ${low.name}</div><div class="t">${t.name}</div><div class="d">${esc(t.ds)}. From ${esc(t.ch)}.</div></button>
 ${P.sample?`<p class="note">You're looking at a sample agent. Take the scorecard and set up your profile to make it yours.</p>`:''}
 <h3>Keep going</h3>${TOOLS.filter(x=>x.items&&toolDone(x)>0&&toolDone(x)<1).map(tCard).join('')||'<p class="mute small">Tools you start will show up here.</p>'}
 </div>`}
function tCard(t){const p=pil(t.p),d=toolDone(t);return`<button class="tool" data-go="tool:${t.id}"><span class="ic pc-${t.p}">${toolIco(t.id)}</span><span><span class="nm">${t.name}${t.items?`<span class="tag">${Math.round(d*100)}%</span>`:t.kind==='ai'||t.kind==='chat'?'<span class="tag">AI</span>':''}</span><br><span class="ds">${esc(t.ds)}</span></span><span class="ar">›</span></button>`}
function vTools(){const sc=scores();return top('Tools',TOOLS.length+' tools in five pillars')+`<div class="wrap">${PILLARS.map(p=>`<div class="sec"><h3>${p.name}</h3><span class="bar"><i style="width:${sc[p.id]}%;background:${col(p.c)}"></i></span><span class="small mute">${sc[p.id]}</span></div>${TOOLS.filter(t=>t.p===p.id).map(tCard).join('')}`).join('')}</div>`}
function vQuiz(){return top('Readiness Scorecard','15 questions · about 2 minutes','home')+`<div class="wrap"><p class="mute">Answer honestly. Your score shows which pillar to work on first.</p>${QUIZ.map((q,i)=>`<div class="q"><span class="pill" style="background:transparent;padding:0;color:${col(pil(q[0]).c)}">${pil(q[0]).name}</span><p>${q[1]}</p><div class="seg">${['No','Sometimes','Yes'].map((l,v)=>`<button data-ans="${i}:${v}" class="${S.answers[i]===v?'on':''}">${l}</button>`).join('')}</div></div>`).join('')}<div style="margin-top:16px"><button class="btn full" data-go="home">See my results</button></div></div>`}

function vTool(id){
 const t=tool(id),p=pil(t.p);let b='';
 if(t.kind==='check')b=checkView(t,t.items.map(x=>({when:x[0],tx:x[1]})));
 if(t.kind==='sched'){const st=S.dropStart||new Date().toISOString().slice(0,10);const d0=new Date(st+'T12:00:00');
  b=`<label class="f"><span>Start date for ${esc(S.profile.farm)}</span><input class="in" type="date" id="dropStart" value="${st}"></label><p class="small mute">Suggested weekly spacing. Adjust it to your farm.</p>`+checkView(t,t.items.map(x=>{const d=new Date(d0);d.setDate(d.getDate()+x[0]);return{when:d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}),tx:x[1],at:ymd(d)+'T09:00'}}))+`<p class="note">Never give a specific value at the door. Save that for face to face.</p>`}
 if(t.kind==='event'){const it=EVENTS[S.event];b=`<div class="chips">${Object.keys(EVENTS).map(k=>`<button data-ev="${esc(k)}" class="${k===S.event?'on':''}">${k}</button>`).join('')}</div>`+checkView({id:'ev-'+S.event},it.map(x=>{const m=x.split(': ');return m.length>1?{when:m[0],tx:m.slice(1).join(': ')}:{when:'',tx:x}}))}
 if(t.kind==='ai')b=aiView(t);
 if(t.kind==='chat')b=chatView('coach');
 if(t.kind==='ads')b=adsView();
 if(t.kind==='time')b=timeView();
 return top(esc(t.name),esc(p.name),'tools')+`<div class="wrap"><p class="small mute" style="margin-bottom:14px">From the chapter: ${esc(t.ch)}</p>${b}</div>`}

function checkView(t,items){const c=S.checks[t.id]||{};const n=items.length,d=Object.keys(c).length;
 return`<div class="card"><div class="rl"><span>${d} of ${n} done</span><b>${Math.round(d/n*100)}%</b></div><div class="prog"><i style="width:${d/n*100}%"></i></div>
 ${items.map((x,i)=>`<label class="chk ${c[i]?'done':''}"><input type="checkbox" data-chk="${esc(t.id)}:${i}" ${c[i]?'checked':''}><span><span class="when">${esc(x.when)}</span><span class="tx">${esc(x.tx)}</span></span>${x.at?(hasRem(x.tx,x.at)?'<span class="mini on">Reminder set</span>':`<button type="button" class="mini" data-remind="${esc(x.at)}" data-rtitle="${esc(x.tx)}" data-rtool="${esc(t.id)}">Remind me</button>`):''}</label>`).join('')}
 ${d?`<button class="btn ghost" style="margin-top:12px" data-reset="${esc(t.id)}">Reset</button>`:''}</div>`}

function aiView(t){const f=Object.assign({},...t.fields.map(x=>({[x[0]]:x[2]})),S.fields[t.id]||{});
 return`<form id="aiForm" data-tool="${t.id}" class="card">${t.fields.map(x=>`<label class="f"><span>${x[1]}</span><input class="in" id="f-${x[0]}" name="${x[0]}" value="${esc(f[x[0]])}"></label>`).join('')}
 <button class="btn full" id="aiGo" type="submit"${aiState==='off'&&!t.fallback?' disabled':''}>${aiState==='off'?(t.fallback?'Build from template':'AI not available here'):'Generate with AI'}</button>
 ${aiState==='off'?`<p class="small mute" style="margin:10px 0 0">AI writing turns on once an Anthropic API key is added to the app.${t.fallback?' A simple template is used instead.':''}</p>`:''}</form>
 <div class="card" id="aiOut" hidden><div class="out" id="aiText"></div><div class="row" style="margin-top:12px"><button class="btn ghost" id="aiCopy" type="button">Copy</button><button class="btn ghost" id="aiStop" type="button" hidden>Stop</button></div></div>`}

function chatView(k){const msgs=chats[k];const starters=k==='coach'?['Practice the first call','A seller wants a higher price','“Will you cut your commission?”','We\'re interviewing 3 agents']:['What is the commodity trap?','How does the Authority Funnel Stack work?','How do I get recommended by AI search?','Which chapter should I read first?'];
 const intro=k==='coach'?'I\'ll play a homeowner in '+esc(S.profile.farm)+'. Pick a scenario or type your opening line. Type “feedback” any time for coaching.':'Ask anything about the strategies in Top Producer = Top Marketer. I\'ll point you to the chapter and the tool to use.';
 return`<div class="chat" id="chat"><div class="msg a">${intro}</div>${msgs.map(m=>`<div class="msg ${m.role==='user'?'u':'a'}">${m.role==='user'?esc(m.content):md(m.content)}</div>`).join('')}</div>
 ${msgs.length?'':`<div class="chips">${starters.map(s=>`<button data-starter="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}
 ${aiState==='off'?'<p class="note">The AI chat turns on once an Anthropic API key is added to the app.</p>':''}
 <form class="composer" id="chatForm" data-chat="${k}"><input class="in" id="chatIn" placeholder="${k==='coach'?'Your line…':'Ask a question…'}" autocomplete="off"${aiState==='off'?' disabled':''}><button class="btn" type="submit"${aiState==='off'?' disabled':''}>Send</button></form>`}

function adsView(){const B=S.ads,a=Math.round(B*.5),r=Math.round(B*.3),f=B-a-r;
 return`<div class="card"><div class="rl"><span>Monthly ad budget</span><b>$${B.toLocaleString()}</b></div><input type="range" id="adsB" min="150" max="5000" step="50" value="${B}">
 <div class="split"><i style="width:50%;background:var(--p2)"></i><i style="width:30%;background:var(--p3)"></i><i style="width:20%;background:var(--acc)"></i></div>
 <div class="stats"><div class="stat"><b>$${a}</b><span>1 · Cold: value content<br>$${Math.round(a/30)}/day</span></div><div class="stat"><b>$${r}</b><span>2 · Warm: retarget viewers<br>$${Math.round(r/30)}/day</span></div><div class="stat"><b>$${f}</b><span>3 · Hot: funnel offer<br>$${Math.round(f/30)}/day</span></div></div></div>
 <h3>The ladder</h3><div class="card"><p><b>1. Cold.</b> Ads spread authority rather than create it. Spend half putting helpful video in front of a broad local audience and ask for nothing yet.</p><p><b>2. Warm.</b> Your pixel builds an audience of people who watched. Show them more value and proof.</p><p style="margin:0"><b>3. Hot.</b> Send warm viewers to your funnel: a home value report, buyer guide or event.</p></div>
 <p class="small mute">The 50/30/20 split is a starting point, not a rule from the book. Shift it as your retargeting audience grows.</p>`}

function timeView(){const T=S.tb;const saved=T.calls*.6+T.repeat*.7+(T.prep*T.appts*12/52)*.4;const yr=Math.round(saved*52);
 const sl=(k,l,max,u)=>`<div style="margin-bottom:10px"><div class="rl"><span>${l}</span><b>${T[k]} ${u}</b></div><input type="range" data-tb="${k}" min="0" max="${max}" value="${T[k]}"></div>`;
 return`<div class="card" style="text-align:center"><div class="big">${yr.toLocaleString()} hrs</div><p class="mute" style="margin:4px 0 0">back each year, about ${Math.round(yr/40)} work weeks</p></div>
 <div class="card">${sl('calls','Cold calling and door knocking',25,'hrs/wk')}${sl('repeat','Answering the same questions',15,'hrs/wk')}${sl('prep','Prep per listing appointment',8,'hrs')}${sl('appts','Listing appointments',12,'/mo')}</div>
 <h3>Where the time comes from</h3><div class="card"><p>Video and funnels bring leads to you, replacing about 60% of cold outreach.</p><p>A short FAQ video library answers repeat questions, saving about 70%.</p><p style="margin:0">A templated CMA box cuts appointment prep by about 40%.</p></div><p class="small mute">Savings rates are rough estimates for planning, not figures from the book.</p>`}

/* ---------- book ---------- */
const CHAPTERS=[
 [1,'Introduction','Introduction','Krista\'s story, who the book is for (agents and loan officers) and its one argument: top producer equals top marketer.','quiz'],
 [7,'Chapter 1','The Commodity Trap','Why most agents look interchangeable to clients, and what that costs them.','quiz'],
 [23,'Chapter 2','Win Before You Arrive','Build trust before the first meeting with planned touch points and a premium listing process.','packet'],
 [41,'Chapter 3','The Monetization Multiplier','Move from one-to-one and one-to-few work to reaching a whole market at once.','omni'],
 [55,'Chapter 4','Video: Your Secret Weapon','Why video builds trust fastest, why bad first videos are fine, and short versus long form.','video'],
 [71,'Chapter 5','The Authority Funnel Stack','A system that turns attention into appointments. Build it once and it keeps running.','funnel'],
 [85,'Chapter 6','You Become Impossible to Compare','Writing your own book to stand apart, even if you don\'t think of yourself as a writer.',null],
 [99,'Chapter 7','The Machine That Turns Authority into Clients at Scale','Using a room full of the right people and one clear ask to win clients at scale.','seminar'],
 [113,'Chapter 8','The Sale Before the Sale (VSL)','The video sales letter: a unique method, data against the old way, and how to record it.','vsl'],
 [129,'Chapter 9','The Meeting Nobody Else Is Running','Small, specific seminars and the funnel that fills them.','seminar'],
 [147,'Chapter 10','Everyone Is Fighting Over the Same 3%','Ads spread authority rather than create it: cold, warm and hot audiences, the pixel and retargeting.','ads'],
 [163,'Chapter 11','Open Houses Done Right','Open houses with all your marketing behind them, from the neighbors to the follow-up.','openhouse'],
 [179,'Chapter 12','Claim the Zip Code','Pick a place and its people, run the CMA drop-off as a sequence and rethink the listing appointment.','dropoff'],
 [193,'Chapter 13','Who Is Being Recommended, You or Your Competition','Getting recommended by AI search: AEO, GEO and the content that earns it.','aeo'],
 [209,'Chapter 14','Stop Using AI for Content, Start Using AI for Clients','Using AI across the business, from winning listings to matching buyers, not only for posts.','coach'],
 [225,'Chapter 15','Be the Ritz','Five-star service that keeps clients coming back: refer, retain, resell.','events'],
 [239,'Chapter 16','Work Smarter, Not Harder','Systems: your CRM, a daily sheet, knowing your numbers and getting support.','audit'],
 [253,'Chapter 17','Set the Goal, Burn the Boats','Start with the vision, the traits that decide success, and committing all the way.','roadmap']];
let BOOK_DOC=null,bookReady=false,canEditBook=false,assetsApi=null,dbApi=null,pdfDoc=null,pdfUrl=null,pdfLoading=null,upMsg='';
const offset=()=>Number(BOOK_DOC?.offset)||0;
const pdfFor=printed=>Math.max(1,printed+offset());
const chapterAt=pg=>{let c=CHAPTERS[0];for(const x of CHAPTERS)if(pdfFor(x[0])<=pg)c=x;return c};const chapName=c=>c[1]===c[2]?c[2]:c[1]+': '+c[2];
(async()=>{if(!window.claude)return;try{const [db,u,as]=await Promise.all([claude.use('db'),claude.use('user'),claude.use('assets')]);dbApi=db;assetsApi=as;canEditBook=!!(as&&(await u?.canEdit?.()));
 if(!db){bookReady=true;if(S.view==='book')render();return}
 db.doc('book/current').onSnapshot(s=>{BOOK_DOC=s.exists?s.data():null;bookReady=true;if(S.view==='book')render()},()=>{bookReady=true;if(S.view==='book')render()})}catch(e){bookReady=true}})();
setTimeout(()=>{if(!bookReady){bookReady=true;if(S.view==='book')render()}},10000);
const loadScript=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function getPdf(){const id=String(BOOK_DOC?.assetId||'');if(!/^[0-9a-f]{32}$/.test(id))return null;const url='/api/book/'+id;
 if(pdfDoc&&pdfUrl===url)return pdfDoc;if(pdfLoading&&pdfUrl===url)return pdfLoading;pdfUrl=url;
 pdfLoading=(async()=>{const base='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';if(!window.pdfjsWorker)await loadScript(base+'pdf.worker.min.js');if(!window.pdfjsLib)await loadScript(base+'pdf.min.js');
  pdfjsLib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.js';const task=pdfjsLib.getDocument({url,isEvalSupported:false});
  task.onProgress=p=>{const el=$('#rdMsg');if(el&&p.total)el.textContent='Loading the book… '+Math.round(p.loaded/p.total*100)+'%'};pdfDoc=await task.promise;return pdfDoc})();
 try{return await pdfLoading}catch(e){pdfLoading=null;pdfUrl=null;throw e}}
let drawing=0;
async function drawPage(){const box=$('#reader');if(!box)return;const my=++drawing;
 try{const doc=await getPdf();if(!doc||my!==drawing)return;const n=Math.min(Math.max(1,S.bookPage|0),doc.numPages);S.bookPage=n;
  const page=await doc.getPage(n);const v1=page.getViewport({scale:1});const w=(box.clientWidth-2)*S.zoom;const scale=w/v1.width;const dpr=Math.min(window.devicePixelRatio||1,2.5);const vp=page.getViewport({scale:scale*dpr});
  const cv=document.createElement('canvas');cv.width=Math.floor(vp.width);cv.height=Math.floor(vp.height);cv.style.width=Math.floor(vp.width/dpr)+'px';cv.style.height=Math.floor(vp.height/dpr)+'px';cv.setAttribute('aria-label','Book page '+n);
  await page.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;if(my!==drawing||!$('#reader'))return;
  const wrap=document.createElement('div');wrap.className='pgw';wrap.style.width=cv.style.width;wrap.style.height=cv.style.height;const hlL=document.createElement('div');hlL.className='hlLayer';const tlL=document.createElement('div');tlL.className='textLayer'+(hlMode?' pen':'');tlL.style.setProperty('--scale-factor',scale);wrap.append(cv,hlL,tlL);box.replaceChildren(wrap);PG={n,scale,hl:hlL,tl:tlL,wrap};drawHL();addTextLayer(page,my);const pi=$('#pgIn');if(pi)pi.value=n;const pt=$('#pgTot');if(pt)pt.textContent='of '+doc.numPages;const ct=$('#rdChap');if(ct)ct.textContent=chapName(chapterAt(n));save()}
 catch(e){const el=$('#reader');if(el)el.innerHTML='<p class="mute small" style="padding:20px">The book couldn\'t be opened here. Try again on a stronger connection.</p>'}}
function turn(d){hlClear();S.bookPage=Math.max(1,(S.bookPage|0)+d);if(pdfDoc)S.bookPage=Math.min(S.bookPage,pdfDoc.numPages);drawPage();$('#reader')?.scrollTo(0,0)}
/* ---------- highlights ---------- */
const HLC={y:'#FFE45C',g:'#A7E8A0',p:'#FFB0CF',b:'#A9D1FF'},HLN={y:'Yellow',g:'Green',p:'Pink',b:'Blue'};
let HL=[],hlCol=null,hlMode=false,PG=null,hlSel=null,hlEdit=null,pen=null,hlHideT=0,hlNoteT=0;
let hlLast='y';try{hlLast=localStorage.getItem('tpt-hlc')||'y'}catch(e){}
try{HL=JSON.parse(localStorage.getItem('tpt-hl')||'[]')}catch(e){HL=[]}
const saveLocalHL=()=>{if(!hlCol)try{localStorage.setItem('tpt-hl',JSON.stringify(HL))}catch(e){}};
(async()=>{if(!window.claude)return;try{const [db,u]=await Promise.all([claude.use('db'),claude.use('user')]);const uid=db&&u?await u.id():null;if(!db||!uid)return;
 const col=db.collection('data/users/'+uid+'/app/highlights');let first=true;
 col.onSnapshot(s=>{const fromDb=s.docs.map(d=>Object.assign({},d.data(),{id:d.id}));
  if(first){first=false;hlCol=col;const local=HL.filter(h=>!fromDb.some(x=>x.id===h.id));local.forEach(h=>{const {id,...d}=h;col.doc(id).set(d).catch(()=>{})});HL=fromDb.concat(local);try{localStorage.removeItem('tpt-hl')}catch(e){}}
  else HL=fromDb;hlChanged()},()=>{hlCol=null})}catch(e){}})();
function hlChanged(){drawHL();if(S.view==='book'&&S.bookTab==='marks'){const a=document.activeElement;if(a&&a.matches&&a.matches('.hlnote'))return;const y=scrollY;render();scrollTo(0,y)}}
function hlPut(h){const i=HL.findIndex(x=>x.id===h.id);if(i>=0)HL[i]=h;else HL.push(h);saveLocalHL();drawHL();if(hlCol){const {id,...d}=h;hlCol.doc(id).set(d).catch(()=>{})}}
function hlDel(id){HL=HL.filter(x=>x.id!==id);saveLocalHL();drawHL();if(hlCol)hlCol.doc(id).delete().catch(()=>{})}
const hlById=id=>HL.find(x=>x.id===id);
const printedPg=p=>p-offset()>0?p-offset():p;
function drawHL(){txMarks();if(!PG||!PG.hl.isConnected)return;const s=PG.scale;
 PG.hl.innerHTML=HL.filter(h=>h.page===PG.n&&Array.isArray(h.r)).map(h=>{let o='';for(let i=0;i+3<h.r.length;i+=4)o+=`<i style="left:${h.r[i]*s}px;top:${h.r[i+1]*s}px;width:${h.r[i+2]*s}px;height:${h.r[i+3]*s}px;background:${hlHex(h.c)}${hlEdit===h.id?';box-shadow:0 0 0 2px #121317':''}"></i>`;return o}).join('')}
async function addTextLayer(page,my){if(!PG||!window.pdfjsLib?.renderTextLayer)return;try{const tc=await page.getTextContent();if(my!==drawing||!PG.tl.isConnected)return;
 await pdfjsLib.renderTextLayer({textContentSource:tc,container:PG.tl,viewport:page.getViewport({scale:PG.scale}),textDivs:[]}).promise}catch(e){}}
function selInfo(){const sel=getSelection();if(!sel||sel.isCollapsed||!sel.rangeCount||!PG||!PG.tl.isConnected)return null;const rg=sel.getRangeAt(0);if(!PG.tl.contains(rg.commonAncestorContainer))return null;
 const text=String(sel).replace(/\s+/g,' ').trim();if(!text)return null;const b=PG.wrap.getBoundingClientRect(),s=PG.scale;
 const rs=[...rg.getClientRects()].filter(r=>r.width>1&&r.height>1).map(r=>({x:(r.left-b.left)/s,y:(r.top-b.top)/s,w:r.width/s,h:r.height/s}));
 rs.sort((a,c)=>a.y-c.y||a.x-c.x);const m=[];
 for(const r of rs){const l=m[m.length-1];if(l&&Math.abs(l.y-r.y)<Math.max(l.h,r.h)*.5&&r.x<=l.x+l.w+r.h){const x2=Math.max(l.x+l.w,r.x+r.w),y2=Math.max(l.y+l.h,r.y+r.h);l.x=Math.min(l.x,r.x);l.y=Math.min(l.y,r.y);l.w=x2-l.x;l.h=y2-l.y}else m.push(Object.assign({},r))}
 if(!m.length)return null;return{text:text.slice(0,1500),r:m.flatMap(r=>[r.x,r.y,r.w,r.h].map(v=>Math.round(v*10)/10))}}
function hlNew(info,c){const h={id:'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),page:PG.n,c,r:info.r,text:info.text,note:'',at:new Date().toISOString()};hlLast=c;updPenDot();try{localStorage.setItem('tpt-hlc',c)}catch(e){}hlPut(h);return h}
const hlHex=c=>HLC[c]||(/^#[0-9a-f]{6}$/i.test(c)?c:HLC.y);
const PAL=[['#FFE45C','Yellow'],['#FFC38A','Orange'],['#FFA8A0','Coral'],['#FFB0CF','Pink'],['#D9B8FF','Purple'],['#A9D1FF','Blue'],['#8FE3E0','Teal'],['#A7E8A0','Green'],['#D8F08A','Lime'],['#D5D8DF','Grey']];
let hlCu=[];try{hlCu=(JSON.parse(localStorage.getItem('tpt-hlcu')||'[]')||[]).filter(c=>/^#[0-9a-f]{6}$/i.test(c)).slice(0,5)}catch(e){}
let palCtx='bar',hlPick=false,hlPickT=0,hlPending='';
const sameC=(a,b)=>String(hlHex(a)).toLowerCase()===String(hlHex(b)).toLowerCase();
const palCur=()=>{const h=palCtx==='bar'&&hlEdit&&hlById(hlEdit);return h?h.c:hlLast};
function updPenDot(){const d=$('#penCol');if(d){d.style.background=hlHex(hlLast);d.setAttribute('aria-label','Highlighter colour: '+((PAL.find(p=>sameC(p[0],hlLast))||[0,'custom'])[1]))}}
const hlpal=document.createElement('div');hlpal.className='hlpal';hlpal.hidden=true;hlpal.setAttribute('role','dialog');hlpal.setAttribute('aria-label','Highlighter colour');document.body.appendChild(hlpal);
['pointerdown','mousedown'].forEach(t=>hlpal.addEventListener(t,e=>{if(!e.target.closest('.cust'))e.preventDefault()}));
function palHide(){hlpal.hidden=true;hlPick=false;clearTimeout(hlPickT)}
function palShow(ctx){palCtx=ctx;const cur=palCur();
 hlpal.className='hlpal';hlpal.style.bottom=ctx==='bar'&&!hlbar.hidden?(innerHeight-hlbar.getBoundingClientRect().top+10)+'px':'';
 hlpal.innerHTML=`<div class="pt"><span>${ctx==='bar'?'Highlight colour':'Highlighter colour'}</span><button data-hlpx aria-label="Close">✕</button></div>
 <div class="pg">${PAL.map(([c,n])=>`<button class="ps${sameC(c,cur)?' on':''}" data-hlp="${c}" style="background:${c}" aria-label="${n}"></button>`).join('')}</div>
 <p class="pl">Your colours</p><div class="cu"><label class="cust"><i></i>Custom<input type="color" id="hlCustom" value="${hlHex(cur).toLowerCase()}" aria-label="Pick a custom colour"></label>${hlCu.map(c=>`<button class="ps${sameC(c,cur)?' on':''}" data-hlp="${c}" style="background:${c};width:30px;height:30px" aria-label="Saved colour ${c}"></button>`).join('')}</div>`;
 hlpal.hidden=false}
function togglePal(ctx){if(!hlpal.hidden&&palCtx===ctx){palHide();return}palShow(ctx)}
function pickColor(c){c=hlHex(c);hlLast=c;try{localStorage.setItem('tpt-hlc',c)}catch(e){}
 const ctx=palCtx,mode=hlbar.dataset.mode,h=hlEdit&&hlById(hlEdit);palHide();
 if(ctx==='bar'&&mode==='sel'&&hlSel&&hlSel.k==='t'){txNew(hlSel,c);hlClear();updPenDot();return}
 if(ctx==='bar'&&mode==='sel'&&hlSel&&PG){hlNew(hlSel,c);hlClear();updPenDot();return}
 if(ctx==='bar'&&mode==='edit'&&h)hlPut(Object.assign({},h,{c}));
 updPenDot();if(mode)showBar(mode)}
hlpal.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.hlpx!==undefined){palHide();return}if(b.dataset.hlp)pickColor(b.dataset.hlp)});
hlpal.addEventListener('click',e=>{if(e.target.closest('.cust')){hlPick=true;clearTimeout(hlPickT);hlPickT=setTimeout(()=>{hlPick=false},90000)}});
hlpal.addEventListener('input',e=>{if(e.target.id==='hlCustom')hlPending=e.target.value});
hlpal.addEventListener('change',e=>{if(e.target.id!=='hlCustom')return;const c=e.target.value;if(!/^#[0-9a-f]{6}$/i.test(c))return;hlCu=[c.toLowerCase()].concat(hlCu.filter(x=>x.toLowerCase()!==c.toLowerCase())).slice(0,5);try{localStorage.setItem('tpt-hlcu',JSON.stringify(hlCu))}catch(er){}hlPick=false;pickColor(c)});
document.addEventListener('click',e=>{if(e.target.closest('#penCol')){togglePal('pen');return}
 if(!hlpal.hidden&&!e.target.closest('.hlpal')&&!e.target.closest('[data-hla="more"]'))palHide()},true);
function swBar(){const cur=palCtxBar();const q=Object.keys(HLC).map(k=>`<button class="sw${sameC(k,cur)?' on':''}" data-hlc="${k}" style="background:${HLC[k]}" aria-label="${HLN[k]}"></button>`).join('');
 const custom=!Object.values(HLC).some(v=>sameC(v,cur));
 return q+`<button class="sw more${custom?' on':''}" data-hla="more" ${custom?`style="background:${hlHex(cur)}" `:''}aria-label="More colours${custom?' (custom colour in use)':''}"></button>`}
function palCtxBar(){const h=hlEdit&&hlById(hlEdit);return h?h.c:hlLast}
const hlbar=document.createElement('div');hlbar.className='hlbar';hlbar.hidden=true;hlbar.setAttribute('role','toolbar');hlbar.setAttribute('aria-label','Highlight');document.body.appendChild(hlbar);
function showBar(mode){clearTimeout(hlHideT);if(!mode){palHide();hlbar.hidden=true;hlbar.dataset.mode='';return}
 const sw=swBar();
 hlbar.innerHTML=mode==='sel'?`<span class="hll">Highlight</span>${sw}<button class="hlb" data-hla="ask">Ask</button><button class="hlx" data-hla="close" aria-label="Close">✕</button>`
  :`${sw}<button class="hlb" data-hla="note">Note</button><button class="hlb" data-hla="ask">Ask</button><button class="hlb" data-hla="del">Delete</button><button class="hlx" data-hla="close" aria-label="Close">✕</button>`;
 hlbar.dataset.mode=mode;hlbar.hidden=false}
function hlClear(){hlEdit=null;hlSel=null;try{getSelection().removeAllRanges()}catch(e){}showBar(null);drawHL()}
function askAbout(text,page,ch){const q=`Explain this passage from ${page!=null?'page '+printedPg(page)+' of the book':'the chapter “'+ch+'”'} and how I can use it in my business: "${String(text).slice(0,700)}"`;hlClear();go('ask');
 setTimeout(()=>{const i=$('#chatIn');if(i&&!i.disabled){i.value=q;i.focus();try{i.setSelectionRange(q.length,q.length)}catch(e){}}},60)}
function openNote(id){hlClear();S.bookTab='marks';save();render();setTimeout(()=>{const el=document.getElementById('hl-'+id);if(el){el.scrollIntoView({block:'center'});el.querySelector('textarea')?.focus()}},60)}
['pointerdown','mousedown'].forEach(t=>hlbar.addEventListener(t,e=>e.preventDefault()));
hlbar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const mode=hlbar.dataset.mode;const h=hlEdit&&hlById(hlEdit);
 if(b.dataset.hlc){if(mode==='sel'&&hlSel&&hlSel.k==='t'){txNew(hlSel,b.dataset.hlc);hlClear()}else if(mode==='sel'&&hlSel&&PG){hlNew(hlSel,b.dataset.hlc);hlClear()}else if(h){hlPut(Object.assign({},h,{c:b.dataset.hlc}));hlLast=b.dataset.hlc;try{localStorage.setItem('tpt-hlc',hlLast)}catch(e){}}return}
 const a=b.dataset.hla;if(a==='close')return hlClear();if(a==='more'){togglePal('bar');return}
 if(a==='ask'){if(mode==='sel'&&hlSel&&hlSel.k==='t')askAbout(hlSel.text,null,txTitle(hlSel.ch));else if(mode==='sel'&&hlSel&&PG)askAbout(hlSel.text,PG.n);else if(h)askAbout(h.text,h.k==='t'?null:h.page,h.k==='t'?txTitle(h.ch):'');return}
 if(a==='note'&&h)return openNote(h.id);
 if(a==='del'&&h){hlDel(h.id);hlClear()}});
document.addEventListener('selectionchange',()=>{if(pen||S.view!=='book'||S.bookTab!=='read')return;const info=selInfo()||txSel();
 if(info){hlSel=info;hlEdit=null;drawHL();showBar('sel')}else if(hlbar.dataset.mode==='sel'){clearTimeout(hlHideT);hlHideT=setTimeout(()=>{if(!selInfo()&&!txSel()&&!hlPick){hlSel=null;showBar(null)}},400)}});
function rawCaret(x,y){if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(x,y);return p&&{n:p.offsetNode,o:p.offset}}if(document.caretRangeFromPoint){const r=document.caretRangeFromPoint(x,y);return r&&{n:r.startContainer,o:r.startOffset}}return null}
function caretAt(x,y){let p=rawCaret(x,y);if(p&&p.n.nodeType===3&&PG&&PG.tl.contains(p.n))return p;if(!PG)return null;let best=null,bs=1e9;for(const sp of PG.tl.querySelectorAll('span')){if(!sp.firstChild||sp.firstChild.nodeType!==3||!sp.textContent.trim())continue;const r=sp.getBoundingClientRect();if(!r.height)continue;const dy=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0,dx=x<r.left?r.left-x:x>r.right?x-r.right:0,sc=dy*6+dx;if(sc<bs){bs=sc;best=[sp,r]}}if(!best)return null;const [sp,r]=best;p=rawCaret(Math.min(Math.max(x,r.left+.5),r.right-.5),r.top+r.height/2);if(p&&p.n.nodeType===3&&sp.contains(p.n))return p;return{n:sp.firstChild,o:x<r.left?0:sp.firstChild.length}}
document.addEventListener('pointerdown',e=>{const tl=e.target.closest&&e.target.closest('.textLayer.pen');if(!tl)return;e.preventDefault();pen={x:e.clientX,y:e.clientY};hlEdit=null;showBar(null);try{tl.setPointerCapture(e.pointerId)}catch(err){}});
document.addEventListener('pointermove',e=>{if(!pen||!PG)return;const a=caretAt(pen.x,pen.y),b=caretAt(e.clientX,e.clientY);if(!a||!b||!PG.tl.contains(a.n)||!PG.tl.contains(b.n))return;
 const r=document.createRange();try{r.setStart(a.n,a.o);r.setEnd(b.n,b.o);if(r.collapsed){r.setStart(b.n,b.o);r.setEnd(a.n,a.o)}const s=getSelection();s.removeAllRanges();s.addRange(r)}catch(err){}});
document.addEventListener('pointerup',()=>{if(!pen)return;pen=null;const info=selInfo();if(info&&PG)hlNew(info,hlLast);try{getSelection().removeAllRanges()}catch(e){}});
document.addEventListener('pointercancel',()=>{pen=null});
document.addEventListener('click',e=>{
 if(e.target.closest('#penBtn')){hlMode=!hlMode;const b=e.target.closest('#penBtn');b.classList.toggle('on',hlMode);b.setAttribute('aria-pressed',hlMode);PG?.tl.classList.toggle('pen',hlMode);hlClear();return}
 const mk=e.target.closest('mark.hlm');if(mk){const s=getSelection();if(s&&!s.isCollapsed)return;hlEdit=mk.dataset.hl;hlSel=null;drawHL();showBar('edit');return}
 if(hlEdit&&e.target.closest('#tx')){hlClear();return}
 const tl=e.target.closest('.textLayer');
 if(tl&&PG&&!hlMode){const s=getSelection();if(s&&!s.isCollapsed)return;const b=PG.wrap.getBoundingClientRect(),x=(e.clientX-b.left)/PG.scale,y=(e.clientY-b.top)/PG.scale;
  const hit=HL.find(h=>h.page===PG.n&&Array.isArray(h.r)&&h.r.some((v,i)=>i%4===0&&x>=v&&x<=v+h.r[i+2]&&y>=h.r[i+1]&&y<=h.r[i+1]+h.r[i+3]));
  if(hit){hlEdit=hit.id;hlSel=null;drawHL();showBar('edit')}else if(hlEdit)hlClear();return}
 const g=e.target.closest('[data-hlgo]');if(g){const h=hlById(g.dataset.hlgo);if(h&&h.k==='t'){const ti=TXC.findIndex(x=>x.id===h.ch);if(ti>=0){S.txChap=ti;S.txPos[ti]=h.p;S.readMode='text';txFlash=h.id;S.bookTab='read';save();render();window.scrollTo(0,0)}}else if(h){S.bookPage=h.page;S.readMode='pages';S.bookTab='read';save();render();window.scrollTo(0,0)}return}
 const k=e.target.closest('[data-hlask]');if(k){const h=hlById(k.dataset.hlask);if(h)askAbout(h.text,h.k==='t'?null:h.page,h.k==='t'?txTitle(h.ch):'');return}
 const d=e.target.closest('[data-hldel]');if(d){hlDel(d.dataset.hldel);if(S.view==='book'&&S.bookTab==='marks'){const y=scrollY;render();scrollTo(0,y)}return}
 if(e.target.closest('[data-btab]'))hlClear()});
document.addEventListener('input',e=>{const t=e.target.closest&&e.target.closest('[data-hlnote]');if(!t)return;clearTimeout(hlNoteT);hlNoteT=setTimeout(()=>{const h=hlById(t.dataset.hlnote);if(h&&h.note!==t.value)hlPut(Object.assign({},h,{note:t.value.slice(0,2000)}))},700)});
/* ---------- typed reader: the book as text ---------- */
const TXC=[{id:'f',title:'Foreword',kicker:''}].concat(CHAPTERS.map((c,i)=>({id:String(i),title:c[2],kicker:c[1]===c[2]?'':c[1]})));
const TXS=[16,17,18,20,22],txName=x=>x.kicker?x.kicker+': '+x.title:x.title,txTitle=id=>(TXC.find(x=>x.id===id)||{title:'the book'}).title;
let txDocs={},txState={},txP={},txFlash='',txRT=0,txT=0;
const txIdx=()=>Math.max(0,Math.min(TXC.length-1,+S.txChap||0));
const cleanTx=d=>{const b=d&&Array.isArray(d.b)?d.b.filter(x=>typeof x==='string'&&x.trim()):[];return b.length>2?b:null};
function loadTx(i,pre){if(txP[i])return txP[i];if(!dbApi){if(bookReady)txState[i]='none';return Promise.resolve(null)}txState[i]='loading';
 return txP[i]=(async()=>{try{const s=await dbApi.doc('book/tx'+TXC[i].id).get();const b=s.exists?cleanTx(s.data()):null;txState[i]=b?'ok':'none';if(b)txDocs[i]=b;return b}catch(e){txState[i]='none';return null}})()
  .then(b=>{if(S.view==='book'&&S.bookTab==='read'&&txIdx()===i&&!$('#tx'))render();if(b&&!pre&&i+1<TXC.length)loadTx(i+1,true);return b})}
const getTx=i=>loadTx(i);
function txMode(has){const st=txState[txIdx()];if(S.readMode==='pages'&&has)return'pages';if(st==='none')return has?'pages':'none';return'text'}
const modeSw=(has,eff)=>has?`<div class="seg" style="grid-template-columns:repeat(2,minmax(0,1fr));margin:0 0 12px">${[['text','Reader'],['pages','Book pages']].map(([k,l])=>`<button data-rmode="${k}" class="${eff===k?'on':''}">${l}</button>`).join('')}</div>`:'';
function txBlock(t,list){if(!list.length)return esc(t);const cuts=new Set([0,t.length]);list.forEach(h=>{cuts.add(Math.max(0,Math.min(t.length,h.s)));cuts.add(Math.max(0,Math.min(t.length,h.e)))});
 const pts=[...cuts].sort((a,b)=>a-b),ord=list.slice().sort((a,b)=>String(a.at).localeCompare(String(b.at)));let o='';
 for(let k=0;k<pts.length-1;k++){const a=pts[k],e=pts[k+1];if(a===e)continue;const seg=esc(t.slice(a,e)),cov=ord.filter(h=>h.s<=a&&h.e>=e);
  if(!cov.length){o+=seg;continue}const top=cov[cov.length-1];o+=`<mark class="hlm${hlEdit===top.id?' ed':''}" data-hl="${esc(top.id)}" style="background:${hlHex(top.c)}">${seg}</mark>`}
 return o}
const txByBlock=ch=>{const by={};HL.forEach(h=>{if(h.k==='t'&&h.ch===ch&&Number.isInteger(h.p)&&Number.isInteger(h.s)&&Number.isInteger(h.e))(by[h.p]=by[h.p]||[]).push(h)});return by};
function txMarks(){const art=$('#tx');if(!art)return;const i=txIdx(),b=txDocs[i];if(!b)return;const by=txByBlock(TXC[i].id);
 art.querySelectorAll('p[data-bi]').forEach(el=>{const k=+el.dataset.bi,l=by[k]||[],sig=l.map(h=>[h.id,h.c,h.s,h.e,h.at].join(':')).join('|')+(l.some(h=>h.id===hlEdit)?'E'+hlEdit:'');if((el.dataset.sig||'')===sig)return;el.dataset.sig=sig;el.innerHTML=txBlock(b[k],l)})}
function vTx(has){const i=txIdx(),c=TXC[i];loadTx(i);const b=txDocs[i],z=Math.max(0,Math.min(TXS.length-1,+S.txSize||0));
 const tool=`<div class="txtool"><select class="in" id="txSel" aria-label="Chapter">${TXC.map((x,k)=>`<option value="${k}" ${k===i?'selected':''}>${esc(txName(x))}</option>`).join('')}</select><div class="txsz"><button data-txsz="-1" aria-label="Smaller text" style="font-size:13px" ${z<=0?'disabled':''}>A</button><button data-txsz="1" aria-label="Larger text" style="font-size:20px" ${z>=TXS.length-1?'disabled':''}>A</button></div></div>`;
 if(!b)return modeSw(has,'text')+tool+`<div class="bkx" style="--txs:${TXS[z]}px"><p class="mute" style="margin:0;font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-size:15px">Opening the chapter…</p></div>`;
 const by=txByBlock(c.id),heads=b.map((x,k)=>x[0]==='#'?[k,x.slice(1)]:null).filter(Boolean),words=b.reduce((n,x)=>n+x.split(/\s+/).length,0),mins=Math.max(1,Math.round(words/230));
 let body='';b.forEach((x,k)=>{if(x[0]==='#')body+=`<h2 data-bi="${k}">${esc(x.slice(1))}</h2>`;else body+=`<p data-bi="${k}"${i===0&&k>=b.length-2?' class="sig"':''}>${txBlock(x,by[k]||[])}</p>`});
 const art=`${c.kicker?`<p class="kick">${esc(c.kicker)}</p>`:''}<h1>${esc(c.title)}</h1><p class="meta">${mins} min read</p>${heads.length>1?`<details class="txtoc"><summary>In this chapter</summary>${heads.map(([k,t])=>`<a href="#" data-txgo="${k}">${esc(t)}</a>`).join('')}</details>`:''}${body}`;
 return modeSw(has,'text')+tool+`<article class="bkx" id="tx" style="--txs:${TXS[z]}px">${art}</article>
 <div class="txnav">${i>0?`<button class="btn ghost" data-txch="${i-1}">‹ Previous</button>`:'<span></span>'}${i<TXC.length-1?`<button class="btn" data-txch="${i+1}">Next chapter ›</button>`:'<span></span>'}</div>
 ${i>0?`<button class="btn ghost full" data-stgo="${i-1}" style="margin-bottom:12px">Study this chapter</button>`:''}
 <p class="small mute">Select text to highlight it. Tap a highlight to change its colour, add a note or delete it.</p>`}
function txAnchor(){const art=$('#tx');if(!art)return;let cur=0;for(const el of art.querySelectorAll('[data-bi]')){if(el.getBoundingClientRect().bottom>70){cur=+el.dataset.bi;break}}if(cur>2)S.txPos[txIdx()]=cur;else delete S.txPos[txIdx()]}
function txTrack(){clearTimeout(txT);txT=setTimeout(()=>{if(S.view!=='book'||S.bookTab!=='read'||!$('#tx'))return;txAnchor();save()},350)}
addEventListener('scroll',txTrack,{passive:true});
function txAfter(){if(!$('#tx'))return;txMarks();clearTimeout(txRT);txRT=setTimeout(()=>{const a=$('#tx');if(!a)return;const k=+S.txPos[txIdx()]||0;if(k>0)a.querySelector(`[data-bi="${k}"]`)?.scrollIntoView({block:'start'});
  if(txFlash){const m=a.querySelector(`mark[data-hl="${txFlash}"]`);if(m){m.classList.add('flash');setTimeout(()=>m.classList.remove('flash'),2300)}txFlash=''}},40)}
function offIn(el,node,off){const r=document.createRange();r.selectNodeContents(el);r.setEnd(node,off);return r.toString().length}
function txSel(){const sel=getSelection();if(!sel||sel.isCollapsed||!sel.rangeCount)return null;const art=$('#tx');if(!art)return null;const rg=sel.getRangeAt(0);if(!art.contains(rg.commonAncestorContainer))return null;
 const i=txIdx(),b=txDocs[i];if(!b)return null;const parts=[];
 art.querySelectorAll('p[data-bi]').forEach(el=>{if(!rg.intersectsNode(el))return;const k=+el.dataset.bi,t=b[k],len=t.length,r2=document.createRange();r2.selectNodeContents(el);
  let s=rg.compareBoundaryPoints(Range.START_TO_START,r2)<=0?0:offIn(el,rg.startContainer,rg.startOffset),e=rg.compareBoundaryPoints(Range.END_TO_END,r2)>=0?len:offIn(el,rg.endContainer,rg.endOffset);
  while(s<e&&/\s/.test(t[s]))s++;while(e>s&&/\s/.test(t[e-1]))e--;if(e-s>=2)parts.push({p:k,s,e})});
 if(!parts.length||parts.length>25)return null;return{k:'t',ch:TXC[i].id,parts,text:parts.map(x=>b[x.p].slice(x.s,x.e)).join(' ').slice(0,1500)}}
function txNew(info,c){const b=txDocs[txIdx()];if(!b)return;info.parts.forEach((x,n)=>hlPut({id:'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)+n,k:'t',ch:info.ch,p:x.p,s:x.s,e:x.e,c,text:b[x.p].slice(x.s,x.e).slice(0,1500),note:'',at:new Date().toISOString()}));
 hlLast=c;updPenDot();try{localStorage.setItem('tpt-hlc',c)}catch(e){}}
document.addEventListener('click',e=>{if(S.view!=='book')return;
 const rm=e.target.closest('[data-rmode]');if(rm){S.readMode=rm.dataset.rmode;save();hlClear();render();scrollTo(0,0);return}
 const sz=e.target.closest('[data-txsz]');if(sz){txAnchor();S.txSize=Math.max(0,Math.min(TXS.length-1,(+S.txSize||0)+Number(sz.dataset.txsz)));save();render();return}
 const ch=e.target.closest('[data-txch]');if(ch){hlClear();S.txChap=+ch.dataset.txch;delete S.txPos[S.txChap];save();render();scrollTo(0,0);return}
 const tg=e.target.closest('[data-txgo]');if(tg){e.preventDefault();const el=document.querySelector(`#tx [data-bi="${tg.dataset.txgo}"]`);document.querySelector('#tx details')?.removeAttribute('open');el?.scrollIntoView({block:'start',behavior:'smooth'})}});
document.addEventListener('change',e=>{if(e.target.id!=='txSel')return;hlClear();S.txChap=+e.target.value;delete S.txPos[S.txChap];save();render();scrollTo(0,0)});
let txMsg='';
const txAdmin=()=>`<div class="card" style="margin-top:14px"><p style="font-weight:600;margin-bottom:6px">Typed text of the book</p><p class="small mute">Only editors see this. The Reader shows the book as typed text. Pick the typed-text file to add it, or to replace it after the book changes.</p>
  <label class="btn ghost full" style="margin-top:8px">Add or replace the typed text<input type="file" id="txFile" accept="application/json,.json" hidden></label><p class="small" id="txMsg" style="margin:10px 0 0">${esc(txMsg)}</p></div>`;
async function installTx(file){const say=t=>{txMsg=t;const m=$('#txMsg');if(m)m.textContent=t};if(!file||!dbApi){say('Not available here.');return}
 try{const arr=JSON.parse(await file.text());if(!Array.isArray(arr)||!arr.length)throw 0;const ids=new Set(TXC.map(x=>x.id));let n=0;
  for(const c of arr){if(!c||!ids.has(String(c.id))||!Array.isArray(c.b)||c.b.length<3||!c.b.every(x=>typeof x==='string'))throw 0}
  for(const c of arr){say('Saving '+(n+1)+' of '+arr.length+'…');await dbApi.doc('book/tx'+c.id).set({title:String(c.title||'').slice(0,200),kicker:String(c.kicker||'').slice(0,60),b:c.b,v:1,made:new Date().toISOString()});n++}
  txDocs={};txState={};txP={};podText={};say('Done. '+n+' chapters saved. Everyone with access now reads the typed text.');render()}
 catch(e){say(e&&e.code==='not_allowed'?'Only editors can save this.':'That file didn\'t work. Pick the typed-text file again.')}}
document.addEventListener('change',e=>{if(e.target.id==='txFile')installTx(e.target.files[0])});
function vMarks(){if(!HL.length)return`<div class="card"><h3 style="margin-top:0">No highlights yet</h3><p class="mute" style="margin:0">In the Read tab, select any text and tap a colour. Your highlights are saved to your account, and only you can see them.</p></div>`;
 const tIdx=id=>TXC.findIndex(x=>x.id===id),T=HL.filter(h=>h.k==='t'),P=HL.filter(h=>h.k!=='t');
 const card=(h,lbl)=>`<div class="card hlcard" id="hl-${esc(h.id)}" style="box-shadow:inset 5px 0 0 ${hlHex(h.c)},var(--sh)"><p class="hlq">“${esc(h.text)}”</p><p class="small mute" style="margin:0 0 8px">${lbl}</p>
  <textarea class="in hlnote" data-hlnote="${esc(h.id)}" rows="2" placeholder="Add a note…" aria-label="Note for this highlight">${esc(h.note||'')}</textarea>
  <div class="row" style="margin-top:10px"><button class="btn ghost" data-hlgo="${esc(h.id)}">Go to it</button><button class="btn ghost" data-hlask="${esc(h.id)}">Ask about this</button><button class="btn ghost" data-hldel="${esc(h.id)}">Delete</button></div></div>`;
 let o=`<p class="small mute" style="margin:0 0 4px">${HL.length} highlight${HL.length>1?'s':''} · only you can see these</p>`,last='';
 for(const h of T.slice().sort((a,b)=>tIdx(a.ch)-tIdx(b.ch)||a.p-b.p||a.s-b.s)){const k=tIdx(h.ch),n=k<0?'The book':txName(TXC[k]);if(n!==last){o+=`<h3>${esc(n)}</h3>`;last=n}o+=card(h,'In the reader')}
 if(P.length){if(T.length)o+=`<p class="small mute" style="margin:18px 0 0">From the page view</p>`;last='';
  for(const h of P.slice().sort((a,b)=>a.page-b.page||((a.r||[])[1]||0)-((b.r||[])[1]||0))){const c=chapName(chapterAt(h.page));if(c!==last){o+=`<h3>${esc(c)}</h3>`;last=c}o+=card(h,'Page '+printedPg(h.page))}}
 return o}
/* ---------- study aids: recap, takeaways, flashcards, quiz ----------
   Made by AI from the chapter text the first time anyone asks, then saved in
   the shared podcast collection (as podcast/study-c<N>) so everyone gets the
   same set instantly. Progress (known cards, quiz answers) stays on the device. */
let study={},stLoad={},stBusy='',stErr='',stFlip=false,stCard=0;
const clip=(s,n)=>String(s??'').replace(/\s+\n/g,'\n').trim().slice(0,n);
function cleanStudy(r){if(!r||typeof r!=='object')return null;
 const recap=clip(r.recap,3000);
 const takeaways=(Array.isArray(r.takeaways)?r.takeaways:[]).filter(x=>x&&x.title).slice(0,8).map(x=>({title:clip(x.title,140),detail:clip(x.detail,500),action:clip(x.action,320)}));
 const flashcards=(Array.isArray(r.flashcards)?r.flashcards:[]).filter(x=>x&&x.q&&x.a).slice(0,12).map(x=>({q:clip(x.q,260),a:clip(x.a,520)}));
 const quiz=(Array.isArray(r.quiz)?r.quiz:[]).filter(x=>x&&x.q&&Array.isArray(x.options)).map(x=>({q:clip(x.q,320),options:x.options.slice(0,4).map(o=>clip(o,220)).filter(Boolean),answer:Number(x.answer),why:clip(x.why,450)})).filter(x=>x.options.length>=2&&Number.isInteger(x.answer)&&x.answer>=0&&x.answer<x.options.length).slice(0,10);
 if(!recap||takeaways.length<3||flashcards.length<4||quiz.length<3)return null;return{recap,takeaways,flashcards,quiz}}
function softStudy(){if(S.view!=='book'||S.bookTab!=='study')return;const y=scrollY;render();scrollTo(0,y)}
async function loadStudy(ci){if(study[ci]||stLoad[ci])return;stLoad[ci]='loading';
 try{if(dbApi){const s=await dbApi.doc('podcast/study-c'+ci).get();const d=s.exists?s.data():null;if(d&&d.asset===String(BOOK_DOC?.assetId||'')){const c=cleanStudy(d);if(c)study[ci]=c}}}catch(e){}
 stLoad[ci]='done';softStudy()}
async function makeStudy(ci,fresh){if(stBusy)return;if(!sample){stErr='Study aids need AI, which turns on once an Anthropic API key is added to the app.';softStudy();return}
 stErr='';stBusy='Reading the chapter…';softStudy();
 try{const text=await chapterText(ci);if(!text.trim())throw{code:'no_text'};stBusy='Writing the recap, takeaways, flashcards and quiz. This takes about a minute the first time.';softStudy();
  const raw=await sample.json(`Make study aids for one chapter of the book Top Producer = Top Marketer by Krista Mashore. Readers are real estate agents and loan officers. Use only what this chapter says, in your own words; do not copy its sentences (naming its terms is fine).

Reply with only a JSON object with these keys:
- "recap": 150 to 220 words in 2 or 3 short paragraphs separated by a blank line: the chapter's argument and its main ideas, in plain, direct language.
- "takeaways": 5 to 7 objects {"title": a short phrase, "detail": one or two sentences on the idea and why it matters, "action": one concrete thing an agent can do this week}.
- "flashcards": 8 to 10 objects {"q": a question or a term from the chapter, "a": the answer in one or two sentences}.
- "quiz": 6 to 8 multiple-choice questions {"q": the question, "options": exactly 4 strings, "answer": the index 0 to 3 of the right option, "why": one sentence explaining the right answer}. Test understanding and how to apply the ideas, not trivia like page numbers. Make the wrong options plausible, and vary where the right answer sits.

Chapter: ${cName(ci)}

Chapter text:
${text}`,fresh?{cache:false}:{cache:{gcTime:86400000}});
  const d=cleanStudy(raw);if(!d)throw{code:'invalid_json'};
  study[ci]=d;delete S.studyQuiz[ci];delete S.studyKnown[ci];stCard=0;stFlip=false;save();
  if(dbApi)dbApi.doc('podcast/study-c'+ci).set(Object.assign({},d,{asset:String(BOOK_DOC?.assetId||''),chapter:cName(ci),made:new Date().toISOString()})).catch(()=>{})}
 catch(e){const c=e?.code;stErr=c==='cancelled'?'':c==='no_text'?'This chapter\'s text couldn\'t be read from the book.':c==='invalid_json'?'The study aids came back incomplete. Try again.':errCopy(c)}
 stBusy='';softStudy()}
const paras=t=>String(t).split(/\n\s*\n|\n/).map(s=>s.trim()).filter(Boolean).map(s=>`<p>${esc(s)}</p>`).join('');
function stRecap(ci,d){const nx=CHAPTERS[ci][0];return`<div class="card stc"><p class="eyb">Chapter recap</p>${paras(d.recap)}</div>
 <div class="row strow"><button class="btn" data-stmode="takeaways">Key takeaways ›</button><button class="btn ghost" data-jump="${nx}">Read the chapter</button></div>`}
function stTake(d){return`<div class="card"><p class="eyb">${d.takeaways.length} key takeaways</p>${d.takeaways.map((t,i)=>`<div class="tk"><span class="tkn">${i+1}</span><div><b>${esc(t.title)}</b><p>${esc(t.detail)}</p>${t.action?`<p class="tka"><b>Try this:</b> ${esc(t.action)}</p>`:''}</div></div>`).join('')}</div>
 <div class="row strow"><button class="btn" data-stmode="cards">Flashcards ›</button></div>`}
function stCards(ci,d){const n=d.flashcards.length;if(stCard>=n)stCard=0;const k=S.studyKnown[ci]||{},kn=Object.keys(k).filter(i=>i<n).length,c=d.flashcards[stCard];
 const done=kn>=n?`<div class="card" style="text-align:center"><p class="qbig">All ${n} known</p><p class="mute" style="margin:8px 0 12px">Nice work. Test yourself with the quiz, or go again.</p><div class="row" style="justify-content:center"><button class="btn" data-stmode="quiz">Take the quiz</button><button class="btn ghost" data-stresetfc>Start over</button></div></div>`:'';
 return done+`<p class="fcinfo"><span>Card ${stCard+1} of ${n}</span><span class="mute">${kn} known</span></p>
 <div class="fcw"><button class="fc${stFlip?' flip':''}" data-stflip aria-label="Flip card"><span class="ff"><small>Question</small><span class="fq">${esc(c.q)}</span><small style="opacity:.4;letter-spacing:.04em;text-transform:none;font-weight:500">Tap to see the answer</small></span><span class="fb" aria-hidden="${!stFlip}"><small>Answer</small><span class="fa">${esc(c.a)}</span></span></button></div>
 <div class="fcbar"><button class="btn ghost" data-stnav="-1" aria-label="Previous card">‹</button><button class="btn ghost" data-stknow="0">Study again</button><button class="btn" data-stknow="1">Got it</button><button class="btn ghost" data-stnav="1" aria-label="Next card">›</button></div>
 <div class="fcdots" aria-hidden="true">${d.flashcards.map((_,i)=>`<i class="${k[i]?'k':''}${i===stCard?' c':''}"></i>`).join('')}</div>`}
function stQuiz(ci,d){const a=S.studyQuiz[ci]||[],n=d.quiz.length,ans=d.quiz.filter((_,i)=>a[i]!=null).length,right=d.quiz.filter((q,i)=>a[i]===q.answer).length;
 const head=ans<n?`<p class="fcinfo"><span>${n} questions</span><span class="mute">${ans} answered · ${right} right</span></p>`:
  `<div class="card"><div class="qsum"><div><p class="eyb" style="margin-bottom:6px">Your score</p><p class="qbig">${right} / ${n}</p></div><button class="btn ghost" data-stretake>Retake</button></div><p class="mute" style="margin:10px 0 0">${right===n?'Perfect. You\'ve got this chapter.':right>=n*.7?'Solid. Look over the ones you missed below.':'Worth another pass. Read the recap, then try again.'}</p></div>`;
 return head+d.quiz.map((q,i)=>{const p=a[i];return`<div class="card"><p class="small mute" style="margin:0 0 4px">Question ${i+1}</p><p class="qq">${esc(q.q)}</p>
  ${q.options.map((o,j)=>`<button class="qo${p!=null&&j===q.answer?' ok':''}${p===j&&j!==q.answer?' bad':''}" data-stq="${i}:${j}" ${p!=null?'disabled':''}><span class="ql">${'ABCD'[j]}</span><span>${esc(o)}</span></button>`).join('')}
  ${p!=null?`<p class="qwhy">${p===q.answer?'<b>Right.</b>':'<b class="x">Not quite.</b>'} ${esc(q.why)}</p>`:''}</div>`}).join('')}
function vStudy(has){
 if(!has)return`<div class="card"><h3 style="margin-top:0">Study aids need the book</h3><p class="mute" style="margin:0">Once Krista's team uploads the book, every chapter gets a recap, key takeaways, flashcards and a quiz.</p></div>`;
 const ci=Math.max(0,Math.min(CHAPTERS.length-1,+S.studyChap||0));if(!study[ci]&&!stLoad[ci])loadStudy(ci);const d=study[ci];
 const sel=`<label class="f"><span>Chapter</span><select class="in" id="stSel">${CHAPTERS.map((c,i)=>`<option value="${i}" ${i===ci?'selected':''}>${esc(chapName(c))}</option>`).join('')}</select></label>`;
 const modes=`<div class="seg" style="grid-template-columns:repeat(4,minmax(0,1fr));margin:2px 0 14px">${[['recap','Recap'],['takeaways','Takeaways'],['cards','Flashcards'],['quiz','Quiz']].map(([k,l])=>`<button data-stmode="${k}" class="${S.studyMode===k?'on':''}" ${d?'':'disabled'} style="font-size:12.5px;padding:0 2px">${l}</button>`).join('')}</div>`;
 let inner;
 if(stBusy)inner=`<div class="card"><div class="stbusy"><i></i><p style="margin:0">${esc(stBusy)}</p></div></div>`;
 else if(!d&&stLoad[ci]!=='done')inner='<p class="mute">Checking for study aids…</p>';
 else if(!d)inner=`<div class="card"><h3 style="margin-top:0">Study aids for this chapter</h3><p class="mute">A short recap, the key takeaways with something to try this week, flashcards and a quiz. They're made once from the chapter, then ready for everyone.</p><button class="btn full" data-stmake>Make study aids</button>${stErr?`<p class="note" style="margin:12px 0 0">${esc(stErr)}</p>`:''}</div>`;
 else inner=S.studyMode==='takeaways'?stTake(d):S.studyMode==='cards'?stCards(ci,d):S.studyMode==='quiz'?stQuiz(ci,d):stRecap(ci,d);
 if(d&&!stBusy&&canEditBook)inner+=`<div class="card" style="margin-top:14px"><p style="font-weight:600;margin-bottom:6px">For Krista's team</p><p class="small mute">Only editors see this. Not happy with this chapter's study aids? Make a new set for everyone.</p><button class="btn ghost" data-stremake>Remake study aids</button>${stErr?`<p class="note" style="margin:12px 0 0">${esc(stErr)}</p>`:''}</div>`;
 return sel+modes+inner}
document.addEventListener('change',e=>{if(e.target.id!=='stSel')return;S.studyChap=+e.target.value;stCard=0;stFlip=false;stErr='';save();softStudy()});
document.addEventListener('click',e=>{if(S.view!=='book')return;
 const sm=e.target.closest('[data-stmode]');if(sm){S.studyMode=sm.dataset.stmode;stFlip=false;save();render();scrollTo(0,0);return}
 if(e.target.closest('[data-stmake]')){makeStudy(+S.studyChap||0,false);return}
 const rm=e.target.closest('[data-stremake]');if(rm){if(rm.dataset.sure){const ci=+S.studyChap||0;delete study[ci];makeStudy(ci,true)}else{rm.dataset.sure=1;rm.textContent='Tap again to remake it for everyone'}return}
 if(e.target.closest('[data-stflip]')){stFlip=!stFlip;const f=document.querySelector('.fc');if(f){f.classList.toggle('flip',stFlip);f.querySelector('.fb')?.setAttribute('aria-hidden',String(!stFlip))}return}
 const ci=+S.studyChap||0,d=study[ci];
 const sn=e.target.closest('[data-stnav]');if(sn&&d){const n=d.flashcards.length;stCard=(stCard+Number(sn.dataset.stnav)+n)%n;stFlip=false;softStudy();return}
 const sk=e.target.closest('[data-stknow]');if(sk&&d){const k=S.studyKnown[ci]=S.studyKnown[ci]||{};if(sk.dataset.stknow==='1')k[stCard]=1;else delete k[stCard];save();const n=d.flashcards.length;let nx=(stCard+1)%n;for(let s=0;s<n&&k[nx]&&Object.keys(k).length<n;s++)nx=(nx+1)%n;stCard=nx;stFlip=false;softStudy();return}
 if(e.target.closest('[data-stresetfc]')){delete S.studyKnown[ci];stCard=0;stFlip=false;save();softStudy();return}
 const sq=e.target.closest('[data-stq]');if(sq){const[qi,oi]=sq.dataset.stq.split(':').map(Number);const a=S.studyQuiz[ci]=S.studyQuiz[ci]||[];if(a[qi]==null){a[qi]=oi;save();softStudy()}return}
 if(e.target.closest('[data-stretake]')){delete S.studyQuiz[ci];save();render();scrollTo(0,0);return}
 const sg=e.target.closest('[data-stgo]');if(sg){S.studyChap=+sg.dataset.stgo;S.bookTab='study';S.studyMode='recap';stCard=0;stFlip=false;stErr='';save();render();scrollTo(0,0);return}});
function vBook(){const tabs=`<div class="seg bktabs" style="grid-template-columns:repeat(5,minmax(0,1fr));margin-bottom:14px">${[['read','Read'],['listen','Podcast'],['study','Study'],['chapters','Chapters'],['marks','Highlights']].map(([k,l])=>`<button data-btab="${k}" class="${S.bookTab===k?'on':''}">${l}</button>`).join('')}</div>`;
 let b='';const has=!!BOOK_DOC?.assetId;
 if(S.bookTab==='marks')b=vMarks();else if(S.bookTab==='study')b=vStudy(has);else if(S.bookTab==='listen')b=vPod(has);else if(S.bookTab==='chapters')b=CHAPTERS.map((c,ci)=>{const t=c[4]==='quiz'?{id:'quiz',name:'Readiness Scorecard'}:c[4]&&tool(c[4]);return`<div class="chap"><span class="pn">${cover(ci,ci===0?'In':ci)}<em>p. ${c[0]}</em></span><div><div class="ti">${esc(c[2])}</div><div class="au">${esc(c[1])}</div><p class="su">${esc(c[3])}</p><div class="row">${has?`<button class="btn" data-jump="${c[0]}">Read</button><button class="btn ghost" data-stgo="${ci}">Study</button>`:''}${t?`<button class="btn ghost" data-go="${t.id==='quiz'?'quiz':'tool:'+t.id}">${esc(t.name)}</button>`:''}</div></div></div>`}).join('');
 else if(!bookReady)b='<p class="mute">Checking for the book…</p>';
 else if(txMode(has)==='text')b=vTx(has);else if(has)b=`${modeSw(has,'pages')}<p class="small mute" style="margin:0 0 4px" id="rdChap">${esc(chapName(chapterAt(S.bookPage)))}</p><div class="zoom"><button id="penBtn" class="${hlMode?'on':''}" aria-pressed="${hlMode}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M15 4l5 5-9 9H6v-5z"/><path d="M4 21h8"/></svg>Highlighter</button><button id="penCol" style="background:${hlHex(hlLast)}" aria-label="Highlighter colour"></button>${[[1,'Fit'],[1.5,'150%'],[2,'200%']].map(([z,l])=>`<button data-zoom="${z}" class="${S.zoom===z?'on':''}">${l}</button>`).join('')}</div>
  <div class="reader" id="reader"><p class="mute small" id="rdMsg" style="padding:20px">Loading the book…</p></div>
  <div class="rbar"><button class="btn ghost" data-turn="-1" aria-label="Previous page">‹</button><span class="pg">Page <input class="in" id="pgIn" type="number" inputmode="numeric" min="1" value="${S.bookPage}"> <span id="pgTot"></span></span><button class="btn" data-turn="1" aria-label="Next page">›</button></div>
  <p class="small mute">Swipe or use the arrows to turn pages. Select text to highlight it, or tap Highlighter and drag across a line.</p>`;
 else b=`<div class="card"><h3 style="margin-top:0">The book isn't here yet</h3><p class="mute" style="margin:0">Krista's team adds the book once, and then everyone with access can read it here, page by page, with the chapters linked to the tools.</p></div>`;
 if(canEditBook&&S.bookTab==='read')b+=`<div class="card" style="margin-top:14px"><p style="font-weight:600;margin-bottom:6px">For Krista's team</p><p class="small mute">Only editors see this. ${has?'Replace the PDF or line up the chapter links.':'Upload the book PDF to make it readable in the app.'}</p>
  <label class="btn ${has?'ghost':''} full" style="margin-top:8px">${has?'Replace PDF':'Upload the book PDF'}<input type="file" id="bookFile" accept="application/pdf" hidden></label>
  ${has?`<label class="f" style="margin-top:14px"><span>PDF page where printed page 1 is</span><input class="in" type="number" id="bookOff" min="1" value="${offset()+1}"></label><p class="small mute" style="margin:0">Used so “Read” on each chapter opens the right page.</p>`:''}
  <p class="small" id="upMsg" style="margin:10px 0 0">${esc(upMsg)}</p></div>`;
 if(canEditBook&&S.bookTab==='read')b+=txAdmin();
 return top('The Book','Top Producer = Top Marketer · Krista Mashore')+`<div class="wrap">${tabs}${b}</div>`}
async function uploadBook(file){if(!assetsApi||!dbApi||!file)return;if(file.type!=='application/pdf'){upMsg='Pick a PDF file.';render();return}
 upMsg='Uploading '+(file.size/1048576).toFixed(1)+' MB…';render();
 try{const r=await assetsApi.upload(file);const old=BOOK_DOC?.assetId;await dbApi.doc('book/current').set({assetId:r.id,offset:offset(),name:file.name.slice(0,120),sizeBytes:r.sizeBytes,uploadedAt:new Date().toISOString()});
  upMsg='Uploaded. Everyone with access can now read it.';S.bookPage=1;pdfDoc=null;pdfUrl=null;
  if(old&&old!==r.id){try{await assetsApi.delete(old)}catch(e){}}render()}
 catch(e){upMsg=e?.code==='too_large'?'That file is over the 20 MB limit. Export a compressed PDF and try again.':'Upload didn\'t work ('+(e?.code||'error')+'). Try again.';render()}}

/* ---------- podcast ---------- */
const HOSTS={Maya:'airy',Dev:'rounded'};
const PLAY='<svg width="28" height="28" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',PAUSE='<svg width="26" height="26" viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
const MIC='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>';
let ttsApi=null,dictApi=null,podLines={},podText={},podLoad={},podBusy='',podErr='',PL=null,PLc=-1,podCur=-1,podState='idle',dictBase='';
(async()=>{if(!window.claude)return;try{[ttsApi,dictApi]=await Promise.all([claude.use('tts'),claude.use('dictation')]);
 if(ttsApi){ttsApi.onLine(({id})=>{if(!id||id[0]!=='p')return;podCur=+id.slice(1);markCur();const l=PL&&PL[podCur];if(l&&l.b!=null){S.podPos[PLc]=l.b;save()}});
  ttsApi.onState(({state,reason})=>{podState=state;$('#podBox')?.classList.toggle('playing',state==='speaking');updPlayBtn();
   if(state==='idle'&&reason==='completed'&&PL&&podCur>=PL.length-1){S.podPos[PLc]=0;save();setSt('Episode finished. Pick the next chapter above.')}})}
 if(dictApi){dictApi.onPartial(({text})=>{const i=$('#askIn');if(i)i.value=(dictBase+' '+text).trim()});dictApi.onFinal(({text})=>{dictBase=(dictBase+' '+text).trim();const i=$('#askIn');if(i)i.value=dictBase});
  dictApi.onState(({state})=>{const m=$('#micBtn');if(m){const on=state==='listening'||state==='starting';m.classList.toggle('on',on);m.setAttribute('aria-pressed',String(on))}})}
 if(S.view==='book'&&S.bookTab==='listen')softRenderBook()}catch(e){}})();
function softRenderBook(){if(S.view!=='book'||S.bookTab!=='listen')return;const a=document.activeElement;if(a&&a.id==='askIn'&&a.value)return;const y=scrollY;render();scrollTo(0,y)}
const setSt=t=>{const s=$('#podSt');if(s)s.textContent=t};
function updPlayBtn(){const b=$('#playBtn');if(!b)return;const on=podState==='speaking'&&PLc===S.podChap;b.innerHTML=on?PAUSE:PLAY;{const q=$('#podEq');if(q)q.classList.toggle('on',on)}b.setAttribute('aria-label',on?'Pause':'Play');setSt(on?'Playing':podState==='paused'&&PLc===S.podChap?'Paused':'')}
function ensurePL(ci){if(PLc!==ci&&podLines[ci]){PL=podLines[ci].map((l,i)=>Object.assign({},l,{b:i}));PLc=ci;podCur=-1}}
function markCur(){document.querySelectorAll('.tl').forEach(el=>el.classList.toggle('cur',+el.dataset.k===podCur&&PLc===S.podChap));document.querySelector('.tl.cur')?.scrollIntoView({block:'nearest',behavior:'smooth'})}
function tlHTML(){return(PL||[]).map((l,k)=>`<div class="tl${l.you?' you':''}${l.qa?' qa':''}${k===podCur?' cur':''}" data-k="${k}"><span class="sp" style="color:${l.you?'var(--mute)':l.s==='Dev'?'var(--p2)':'var(--accst)'}">${l.you?'You':esc(l.s)}</span><span class="tx">${esc(l.t)}</span></div>`).join('')}
async function chapterText(ci){if(podText[ci])return podText[ci];const tb=await getTx(ci+1);if(tb)return podText[ci]=tb.map(x=>x[0]==='#'?'\n'+x.slice(1)+'\n':x).join('\n').slice(0,60000);const doc=await getPdf();if(!doc)return'';const s=pdfFor(CHAPTERS[ci][0]),e=ci+1<CHAPTERS.length?pdfFor(CHAPTERS[ci+1][0])-1:doc.numPages;let out='';
 for(let p=s;p<=Math.min(e,doc.numPages);p++){const tc=await(await doc.getPage(p)).getTextContent();out+=tc.items.map(x=>x.str).join(' ')+'\n';if(out.length>60000)break}return podText[ci]=out.slice(0,60000)}
async function loadEpisode(ci){if(podLines[ci]||podLoad[ci])return;podLoad[ci]='loading';
 try{if(dbApi){const s=await dbApi.doc('podcast/c'+ci).get();const d=s.exists?s.data():null;if(d&&Array.isArray(d.lines)&&d.lines.length&&d.asset===String(BOOK_DOC?.assetId||''))podLines[ci]=d.lines.filter(l=>l&&typeof l.t==='string').map(l=>({s:l.s==='Dev'?'Dev':'Maya',t:l.t}))}}catch(e){}
 podLoad[ci]='done';softRenderBook()}
const cName=ci=>chapName(CHAPTERS[ci]);
const asLines=raw=>(Array.isArray(raw)?raw:raw&&Array.isArray(raw.lines)?raw.lines:[]).filter(l=>l&&typeof l.text==='string'&&l.text.trim()).map(l=>({s:l.speaker==='Dev'?'Dev':'Maya',t:String(l.text).trim().slice(0,600)}));
async function makeEpisode(ci,fresh){if(!sample){podErr='The podcast needs AI, which turns on once an Anthropic API key is added to the app.';softRenderBook();return}
 podErr='';podBusy='Reading the chapter…';softRenderBook();
 try{const text=await chapterText(ci);podBusy='Writing the episode. This takes about a minute the first time.';setSt(podBusy);
  const raw=await sample.json(`Write a podcast episode called "Book Talk" about one chapter of the book Top Producer = Top Marketer by Krista Mashore. Listeners are real estate agents and loan officers. Two hosts: Maya, the host, curious and practical, who asks what listeners are thinking; and Dev, a seasoned coach who has put these ideas to work. Talk through the chapter's main ideas in your own words, explain why they work, give one or two concrete local examples, push back on one objection a skeptical agent would raise, and end with three things to do this week. Do not read the chapter aloud or copy its sentences; only name its terms. Early on, say this is a discussion of the chapter and the full chapter is in the Book tab. 18 to 24 turns, each one to three spoken sentences, warm and natural, no stage directions or sound effects. Reply with only a JSON array of {"speaker": "Maya" or "Dev", "text": string}.\n\nChapter: ${cName(ci)}\n\nChapter text:\n${text}`,fresh?{cache:false}:{cache:{gcTime:86400000}});
  const lines=asLines(raw).slice(0,40);if(lines.length<4)throw{code:'invalid_json'};
  podLines[ci]=lines;PLc=-1;S.podPos[ci]=0;save();
  if(dbApi)dbApi.doc('podcast/c'+ci).set({lines,asset:String(BOOK_DOC?.assetId||''),chapter:cName(ci),made:new Date().toISOString()}).catch(()=>{})}
 catch(e){podErr=e?.code==='not_granted'||e?.code==='sampling_disabled'?'AI is turned off for this page.':e?.code==='rate_limited'?'Too many requests right now. Try again in a minute.':'The episode couldn\'t be made. Try again.'}
 podBusy='';softRenderBook()}
function speakFrom(i){if(!ttsApi||!PL)return;i=Math.max(0,Math.min(i,PL.length-1));const arr=PL.map((l,k)=>({l,k})).slice(i).filter(x=>!x.l.you).map(x=>({text:x.l.t,voice:HOSTS[x.l.s]||'airy',id:'p'+x.k}));if(!arr.length)return;
 podCur=+arr[0].id.slice(1);markCur();
 ttsApi.speak(arr,{rate:S.podRate}).catch(e=>{const c=e?.code;if(c==='stopped')return;setSt(c==='no_gesture'?'Tap play to start.':c==='not_granted'?'Voice is off for this page. You can still read along below.':c==='rate_limited'?'Voice is busy. Try again in a minute.':c==='busy'?'Finish dictating first, then press play.':c==='stopped'?'':'Playback stopped.')})}
function togglePlay(){const ci=S.podChap;ensurePL(ci);if(!PL)return;
 if(PLc===ci&&podState==='speaking'){ttsApi.pause().catch(()=>{});return}
 if(PLc===ci&&podState==='paused'){ttsApi.resume().catch(()=>{});return}
 let start=podCur>=0?podCur:PL.findIndex(l=>l.b===(S.podPos[ci]||0));speakFrom(start<0?0:start)}
async function askPod(q){q=q.trim().slice(0,500);const ci=S.podChap;if(!q||!PL)return;
 if(!sample){setSt('Questions need AI, which turns on once an Anthropic API key is added to the app.');return}
 if(ttsApi&&podState==='speaking')await ttsApi.pause().catch(()=>{});
 const at=podCur>=0?podCur+1:0;PL.splice(at,0,{s:'You',t:q,you:true});if(podCur>=at)podCur++;const tl=$('#tlist');if(tl)tl.innerHTML=tlHTML();setSt('Maya and Dev are thinking about your question…');
 let text='';try{text=await chapterText(ci)}catch(e){}
 const ctx=PL.slice(Math.max(0,at-8),at).filter(l=>!l.you).map(l=>l.s+': '+l.t).join('\n'),P=S.profile;
 try{const raw=await sample.json(`You are Maya and Dev, the two hosts of "Book Talk", a podcast discussing ${cName(ci)} of the book Top Producer = Top Marketer by Krista Mashore. A listener named ${P.name.split(' ')[0]} (${P.exp}, focused on ${P.farm}, ${P.market}) just asked a question live. Answer it on air: Maya reads the question back briefly by name, Dev answers with the chapter's ideas in your own words and makes it specific to their situation, and Maya bridges back to where the conversation left off. If the book doesn't cover it, say so and give a short practical answer. 2 to 4 turns, each one to three spoken sentences. Don't copy sentences from the chapter. Reply with only a JSON array of {"speaker": "Maya" or "Dev", "text": string}.\n\nWhere the conversation was:\n${ctx}\n\nQuestion: ${q}\n\nChapter text:\n${text.slice(0,40000)}`,{cache:false});
  const qa=asLines(raw).slice(0,6).map(l=>Object.assign(l,{qa:true}));if(!qa.length)throw{code:'invalid_json'};
  PL.splice(at+1,0,...qa);const t2=$('#tlist');if(t2)t2.innerHTML=tlHTML();
  if(ttsApi&&PLc===S.podChap)speakFrom(at+1);else{podCur=at+1;markCur();setSt('Answer added to the transcript.')}}
 catch(e){setSt(e?.code==='not_granted'?'AI is turned off for this page.':'Your question couldn\'t be answered. Try again.')}}
function vPod(has){
 if(!has)return`<div class="card"><h3 style="margin-top:0">The podcast needs the book</h3><p class="mute" style="margin:0">Once Krista's team uploads the book, every chapter becomes an episode you can listen to and ask questions about.</p></div>`;
 const ci=S.podChap;if(!podLines[ci]&&!podLoad[ci])loadEpisode(ci);ensurePL(ci);const ep=!!podLines[ci],mine=PLc===ci;
 const sel=`<label class="f"><span>Episode</span><select class="in" id="podSel">${CHAPTERS.map((c,i)=>`<option value="${i}" ${i===ci?'selected':''}>${esc(chapName(c))}</option>`).join('')}</select></label>`;
 let inner;
 if(ep)inner=`<div class="pcv">${cover(ci,ci===0?'In':ci,1)}<div class="eq" id="podEq"><i></i><i></i><i></i><i></i><i></i></div></div><div class="ctl"><button data-podskip="-1" aria-label="Previous line"><svg width="18" height="18" viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z" fill="currentColor"/></svg></button><button class="play" id="playBtn" aria-label="Play">${PLAY}</button><button data-podskip="1" aria-label="Next line"><svg width="18" height="18" viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l11-7z" fill="currentColor"/></svg></button></div>
  <div class="st" id="podSt">${ttsApi?(S.podPos[ci]?'Picks up where you left off':''):'Voice isn\'t available here. Read along below.'}</div>
  <div class="rates">${[0.9,1,1.25,1.5].map(r=>`<button data-rate="${r}" class="${S.podRate===r?'on':''}">${r}×</button>`).join('')}</div>`;
 else if(podBusy)inner=`<div class="st" id="podSt" style="margin-top:14px">${esc(podBusy)}</div>`;
 else if(podLoad[ci]!=='done')inner=`<div class="st" id="podSt" style="margin-top:14px">Looking for this episode…</div>`;
 else inner=`<div style="margin-top:14px"><button class="btn full" id="podMake">Make this episode</button><div class="st" id="podSt" style="margin-top:8px">${esc(podErr)||'The first listener creates it in about a minute. After that it\'s saved for everyone.'}</div></div>`;
 return sel+`<div class="pod${mine&&podState==='speaking'?' playing':''}" id="podBox"><div class="small" style="opacity:.75">Book Talk · ${esc(CHAPTERS[ci][1])}</div><div class="ep">${esc(CHAPTERS[ci][2])}</div><div class="hosts">Maya and Dev, two AI hosts, talk it through</div><div class="waves" aria-hidden="true">${'<i></i>'.repeat(26)}</div>${inner}</div>
 ${ep?`<form class="askbar" id="askForm"><input class="in" id="askIn" placeholder="Ask Maya and Dev a question…" autocomplete="off" maxlength="500">${dictApi?`<button type="button" class="mic" id="micBtn" aria-label="Ask by voice" aria-pressed="false">${MIC}</button>`:''}<button class="btn" type="submit">Ask</button></form>
 <p class="small mute" style="margin:-4px 0 12px">The episode pauses, the hosts answer you on air, then carry on.</p>
 <h3>Transcript</h3><div class="card" id="tlist" style="padding:6px">${tlHTML()}</div>
 ${canEditBook?`<button class="btn ghost full" data-podregen="1">Remake this episode</button>`:''}`:''}
 <p class="small mute" style="margin-top:12px">The hosts are AI voices discussing the chapter in their own words. For Krista's exact words, read the chapter in the Read tab.</p>`}
document.addEventListener('click',e=>{
 if(e.target.closest('#playBtn')){togglePlay();return}
 const sk=e.target.closest('[data-podskip]');if(sk){ensurePL(S.podChap);let i=(podCur<0?0:podCur)+(+sk.dataset.podskip);while(PL&&PL[i]&&PL[i].you)i+=+sk.dataset.podskip;speakFrom(i);return}
 const rt=e.target.closest('[data-rate]');if(rt){S.podRate=+rt.dataset.rate;save();ttsApi?.setRate(S.podRate).catch(()=>{});document.querySelectorAll('[data-rate]').forEach(b=>b.classList.toggle('on',b===rt));return}
 const tl=e.target.closest('.tl[data-k]');if(tl&&!tl.classList.contains('you')){if(ttsApi)speakFrom(+tl.dataset.k);return}
 if(e.target.closest('#podMake')){makeEpisode(S.podChap,false);return}
 const rg=e.target.closest('[data-podregen]');if(rg){if(rg.dataset.sure){ttsApi?.stop().catch(()=>{});delete podLines[S.podChap];PLc=-1;makeEpisode(S.podChap,true)}else{rg.dataset.sure=1;rg.textContent='Tap again to remake it for everyone'}return}
 const mb=e.target.closest('#micBtn');if(mb&&dictApi){if(dictApi.active()){dictApi.stop().catch(()=>{})}else{if(podState==='speaking')ttsApi?.pause().catch(()=>{});dictBase=$('#askIn')?.value||'';dictApi.start().catch(err=>{if(err?.code==='not_granted')mb.hidden=true})}}});
document.addEventListener('change',e=>{if(e.target.id!=='podSel')return;if(PLc!==-1&&podState!=='idle')ttsApi?.stop().catch(()=>{});S.podChap=+e.target.value;PLc=-1;podCur=-1;podErr='';save();softRenderBook()});
document.addEventListener('submit',e=>{if(e.target.id!=='askForm')return;e.preventDefault();const i=$('#askIn');const q=i.value;i.value='';dictBase='';if(dictApi?.active())dictApi.stop().catch(()=>{});askPod(q)});

function vAsk(){return top('Ask the book','AI coach for the book\'s ideas')+`<div class="wrap">${chatView('ask')}</div>`}
function vMe(){const P=S.profile;return top('Your profile','Fills in every tool for you')+`<div class="wrap"><form id="meForm" class="card">
 ${[['name','Your name'],['market','City or market'],['farm','Farm or neighborhood'],['niche','Niche or ideal client']].map(([k,l])=>`<label class="f"><span>${l}</span><input class="in" id="p-${k}" name="${k}" value="${esc(P.sample?'':P[k])}" placeholder="${esc(SAMPLE_P[k])}"></label>`).join('')}
 <label class="f"><span>Experience</span><select class="in" id="p-exp" name="exp">${['New agent','1–3 years','4–10 years','10+ years'].map(o=>`<option ${P.exp===o?'selected':''}>${o}</option>`).join('')}</select></label>
 <button class="btn full" type="submit">Save profile</button><p class="small mute" id="meMsg" style="margin:10px 0 0"></p></form>
 <div class="card"><p style="font-weight:500;margin-bottom:10px">Appearance</p><div class="seg">${[['auto','Auto'],['light','Day'],['dark','Night']].map(([k,l])=>`<button data-theme-set="${k}" class="${S.theme===k?'on':''}" aria-pressed="${S.theme===k}">${l}</button>`).join('')}</div><p class="small mute" style="margin:10px 0 0">Auto follows your phone's setting.</p></div>
 <button class="btn ghost full" data-go="quiz">Retake the scorecard</button>
 <button class="btn ghost full" style="margin-top:10px" id="wipe">Clear everything and start over</button>
 <button class="btn full" style="margin-top:10px" id="installBtn" ${window.tmInstall&&tmInstall.available()?'':'hidden'}>Install the app on this device</button>
 <p class="small mute" style="margin-top:16px">Your profile and progress are saved on this device. Reminders are saved to your account.</p>
 <form method="post" action="/api/logout" style="margin-top:12px"><button class="btn ghost full" type="submit">Sign out</button></form></div>`}

function render(){const v=S.view;let h='';
 if(v==='home')h=vHome();else if(v==='tools')h=vTools();else if(v==='quiz')h=vQuiz();else if(v==='ask')h=vAsk();else if(v==='book')h=vBook();else if(v==='reminders')h=vRem();else if(v==='me')h=vMe();else if(v.startsWith('tool:'))h=vTool(v.slice(5));
 $('#app').innerHTML=h;renderNav();fxKick(v);if(v==='book'&&S.bookTab==='read'&&BOOK_DOC?.assetId)drawPage();if(v==='book'&&S.bookTab==='read')txAfter();const c=$('#chat');if(c&&chats[S.view==='ask'?'ask':'coach'].length)c.lastElementChild.scrollIntoView({block:'end'})}

/* ---------- AI ---------- */
function md(t){const L=esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').split('\n');let o='',ul=false;
 for(const l of L){const s=l.trim();if(/^[-*] /.test(s)){if(!ul){o+='<ul>';ul=true}o+='<li>'+s.slice(2)+'</li>';continue}if(ul){o+='</ul>';ul=false}
  if(/^#{1,4} /.test(s))o+='<h4>'+s.replace(/^#+ /,'')+'</h4>';else if(s)o+='<p>'+s+'</p>'}
 return o+(ul?'</ul>':'')}
const BOOK=`Top Producer = Top Marketer: Own Your Zip Code, by Krista Mashore (2026), foreword by Alisha Collins. For experienced real estate agents and loan officers who feel stuck. Its one argument: to become a top producer you must become a top marketer; the winners are the best known, not the best at the job. It separates tactics, which change, from strategy, which lasts: be known before you are needed, win before you arrive, become the obvious authority. Chapters (printed page) and topics:
- Introduction (1): Krista's story; who it's for; the one argument; how to read it.
- 1 The Commodity Trap (7): why most agents are interchangeable.
- 2 Win Before You Arrive (23): buyers aren't ready on day one; build the first impression on purpose; the 7-11-4 rule; compounding touch points; the Premier Listing System.
- 3 The Monetization Multiplier (41): one-to-one (the grind), one-to-few (the referral trap), one-to-many (a whole market at once).
- 4 Video: Your Secret Weapon (55): fastest path to trust; first videos will be rough, make them anyway; 4 steps of video attraction; short form gets you found, long form gets you known.
- 5 The Authority Funnel Stack (71): attention without a system leaks; position instead of chasing; build it once.
- 6 You Become Impossible to Compare (85): writing your own book for positioning, not royalties.
- 7 The Machine That Turns Authority into Clients at Scale (99): a room of the right people, one ask (the ILCO), two kinds of buyer in every room.
- 8 The Sale Before the Sale (VSL) (113): a video sales letter built on a unique mechanism and data against the old way.
- 9 The Meeting Nobody Else Is Running (129): seminars, a ten-step seminar funnel, smaller and more specific beats bigger.
- 10 Everyone Is Fighting Over the Same 3% (147): boosting isn't a campaign; ads distribute authority; cold, warm, hot; the pixel; retargeting; cost.
- 11 Open Houses Done Right (163): start before the day, invite neighbors, capture every guest, talk about the person, follow up; lenders host the table.
- 12 Claim the Zip Code (179): location domination; pick the place and who lives there; the CMA drop-off as a sequence; the EPIC listing appointment; don't discount to win.
- 13 Who Is Being Recommended, You or Your Competition (193): AEO and GEO; AI rewards different signals than Google; 3 AEO content pillars; 12 AI authority videos.
- 14 Stop Using AI for Content, Start Using AI for Clients (209): AI across the business: listings, buyer matching, ads, getting found.
- 15 Be the Ritz (225): service where nothing slips; the three R's: refer, retain, resell.
- 16 Work Smarter, Not Harder (239): systems, CRM, a daily sheet, knowing your numbers, support, boundaries.
- 17 Set the Goal, Burn the Boats (253): vision before goals, ten traits, the decision to commit.
Tools in this app: ${TOOLS.map(t=>t.name).join(', ')}.`;
const who=()=>{const P=S.profile;return`The agent: ${P.name}, ${P.exp}, market ${P.market}, farm ${P.farm}, niche ${P.niche}.`};
const errCopy=c=>c==='not_granted'||c==='sampling_disabled'?'AI is turned off for this page.':c==='rate_limited'?'Too many requests right now. Try again in a minute.':c==='refused'?'That request couldn\'t be answered. Try rewording it.':c==='ai_not_set_up'?'AI isn\'t set up yet. Add an Anthropic API key to the app\'s .env.local file, then restart it.':c==='daily_limit'?'You\'ve reached today\'s AI limit. It resets tomorrow.':c==='network'?'You seem to be offline. Check your connection and try again.':'Something went wrong. Try again.';
let ctl=null;
async function runAI(t,f){const out=$('#aiOut'),tx=$('#aiText'),go=$('#aiGo'),stop=$('#aiStop');out.hidden=false;
 if(!sample){const lines=t.fallback(f,S.profile);tx.innerHTML=t.id==='video'?lines.map(l=>/^Week/.test(l)?`<h4>${esc(l)}</h4>`:`<p>• ${esc(l)}</p>`).join(''):'<h4>Video script</h4>'+lines.map(l=>`<p>${esc(l)}</p>`).join('');return}
 go.disabled=true;stop.hidden=false;tx.innerHTML='<p class="mute">Thinking…</p>';ctl=new AbortController();
 try{await sample(`You are a real estate marketing coach applying ideas from the book Top Producer = Top Marketer by Krista Mashore. ${who()}\n\n${t.prompt(f)}\n\nKeep it specific to their market. Plain text, "## " headings and "- " bullets only, no tables.`,{signal:ctl.signal,onText:({text})=>{tx.innerHTML=md(text)}})}
 catch(e){tx.innerHTML=(e.text?md(e.text):'')+(e.code==='cancelled'?'':`<p class="note">${errCopy(e.code)}</p>`)}
 finally{go.disabled=false;stop.hidden=true}}
async function sendChat(k,text){if(!sample||!text.trim())return;chats[k].push({role:'user',content:text});render();
 const rules=k==='coach'?`You are role-playing a homeowner in ${S.profile.farm}, ${S.profile.market}, talking to a real estate agent who wants your listing. Stay in character, be realistic, raise natural objections (price, commission, timing, other agents), reply in 1-3 sentences. If the agent types "feedback", step out of character and coach them using ideas from Top Producer = Top Marketer (win before you arrive, be impossible to compare, don't compete on price, show don't tell): 3 "- " bullets on what worked and what to try. ${who()}`:`You are a friendly coach who answers questions about the book Top Producer = Top Marketer. Use only these ideas; say so when something isn't covered. Name the chapter and the tool in this app that helps. Keep answers under 150 words, "- " bullets welcome.\n\n${BOOK}\n\n${who()}`;
 const chat=$('#chat');const bub=document.createElement('div');bub.className='msg a';bub.textContent='Thinking…';chat.appendChild(bub);bub.scrollIntoView({block:'end'});
 const turns=chats[k].slice(-12);
 try{const {text:a}=await sample([{role:'user',content:rules},...turns],{cache:false,modelTier:k==='coach'?'quick':'default',onText:({text})=>{bub.innerHTML=md(text)}});chats[k].push({role:'assistant',content:a})}
 catch(e){bub.innerHTML=(e.text?md(e.text):'')+`<p class="small mute">${errCopy(e.code)}</p>`;if(e.text)chats[k].push({role:'assistant',content:e.text})}
 bub.scrollIntoView({block:'end'})}

/* ---------- events ---------- */
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();go(g.dataset.go);return}
 const a=e.target.closest('[data-ans]');if(a){const[i,v]=a.dataset.ans.split(':').map(Number);S.answers[i]=v;save();a.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===a));return}
 const r=e.target.closest('[data-reset]');if(r){delete S.checks[r.dataset.reset];save();render();return}
 const ev=e.target.closest('[data-ev]');if(ev){S.event=ev.dataset.ev;save();render();return}
 const st=e.target.closest('[data-starter]');if(st){sendChat(S.view==='ask'?'ask':'coach',st.dataset.starter);return}
 if(e.target.closest('#themeBtn')){const y=scrollY;S.theme=isDark()?'light':'dark';applyTheme();save();render();scrollTo(0,y);return}
 const bt=e.target.closest('[data-btab]');if(bt){S.bookTab=bt.dataset.btab;save();render();return}
 const tu=e.target.closest('[data-turn]');if(tu){turn(+tu.dataset.turn);return}
 const zm=e.target.closest('[data-zoom]');if(zm){S.zoom=+zm.dataset.zoom;save();render();return}
 const jp=e.target.closest('[data-jump]');if(jp){const cj=CHAPTERS.findIndex(c=>c[0]===+jp.dataset.jump);if(cj>=0){S.txChap=cj+1;delete S.txPos[S.txChap];S.readMode='text'}S.bookPage=pdfFor(+jp.dataset.jump);S.bookTab='read';save();go('book');return}
 const ts=e.target.closest('[data-theme-set]');if(ts){S.theme=ts.dataset.themeSet;applyTheme();save();render();return}
 if(e.target.id==='aiStop'){ctl?.abort();return}
 if(e.target.id==='aiCopy'){const t=$('#aiText').innerText;navigator.clipboard?.writeText(t).then(()=>{e.target.textContent='Copied'},()=>{e.target.textContent='Select and copy'});return}
 if(e.target.id==='wipe'){if(e.target.dataset.sure){try{localStorage.removeItem('tpt-v1')}catch(x){}S.profile=Object.assign({},SAMPLE_P);S.answers=SAMPLE_A.slice();S.checks={};S.fields={};go('home')}else{e.target.dataset.sure=1;e.target.textContent='Tap again to confirm'}}});
document.addEventListener('change',e=>{const c=e.target.closest('[data-chk]');if(c){const i=c.dataset.chk.lastIndexOf(':');const id=c.dataset.chk.slice(0,i),n=c.dataset.chk.slice(i+1);S.checks[id]=S.checks[id]||{};if(c.checked)S.checks[id][n]=1;else delete S.checks[id][n];save();render();return}
 if(e.target.id==='dropStart'){S.dropStart=e.target.value;save();render();return}
 if(e.target.id==='bookFile'){uploadBook(e.target.files[0]);return}
 if(e.target.id==='pgIn'){S.bookPage=Math.max(1,+e.target.value||1);drawPage();return}
 if(e.target.id==='bookOff'&&dbApi&&BOOK_DOC){const o=Math.max(0,(+e.target.value||1)-1);dbApi.doc('book/current').update({offset:o}).then(()=>{upMsg='Chapter links updated.';render()},()=>{upMsg='Couldn\'t save that. Try again.';render()})}});
let tx0=null,ty0=null;
document.addEventListener('touchstart',e=>{if(e.target.closest('#reader')&&S.zoom===1&&e.touches.length===1){tx0=e.touches[0].clientX;ty0=e.touches[0].clientY}else tx0=null},{passive:true});
document.addEventListener('touchend',e=>{if(tx0==null)return;if(hlMode||pen||String(getSelection()).trim()){tx0=null;return}const dx=e.changedTouches[0].clientX-tx0,dy=e.changedTouches[0].clientY-ty0;tx0=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)turn(dx<0?1:-1)},{passive:true});
document.addEventListener('keydown',e=>{if(S.view!=='book'||S.bookTab!=='read'||e.target.matches('input,textarea'))return;if(e.key==='ArrowRight')turn(1);if(e.key==='ArrowLeft')turn(-1)});
let rzT;new ResizeObserver(()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(S.view==='book'&&S.bookTab==='read'&&BOOK_DOC?.assetId)drawPage()},200)}).observe(document.body);
document.addEventListener('input',e=>{if(e.target.id==='adsB'){S.ads=+e.target.value;save();const y=scrollY;render();scrollTo(0,y);$('#adsB').focus();return}
 const k=e.target.dataset.tb;if(k){S.tb[k]=+e.target.value;save();const y=scrollY;render();scrollTo(0,y);document.querySelector(`[data-tb="${k}"]`).focus()}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
 if(f.id==='aiForm'){const t=tool(f.dataset.tool);const v={};t.fields.forEach(x=>{v[x[0]]=f.elements[x[0]].value||x[2]});S.fields[t.id]=v;save();runAI(t,v)}
 if(f.id==='chatForm'){const i=$('#chatIn');const v=i.value;i.value='';sendChat(f.dataset.chat,v)}
 if(f.id==='meForm'){const P={};['name','market','farm','niche','exp'].forEach(k=>{P[k]=f.elements[k].value.trim()||SAMPLE_P[k]});S.profile=P;save();$('#meMsg').textContent='Saved. Every tool now uses your details.'}});

applyTheme();
render();
}
