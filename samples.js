/* Two fictional sellers, with a call list and a few ready cards, so the page works without a server. */
window.SAMPLES = [
{ name:"Northgate Security Summit", label:"Event organiser", about:"Runs a yearly summit on critical infrastructure security.", ideal_customer:"Security vendors who sell to energy, transport and government.",
  customers:["Kestrel OT","Fennimore Identity","Saltmarsh Endpoint"],
  competitors:[{name:"Harbourline Cyber Forum",why:"Two-day security conference in the same city",url:""},{name:"GridSafe Expo",why:"Energy security exhibition with sponsor packages",url:""}],
  products:[{name:"Gold Sponsorship",what:"Branding, a keynote slot and a stand.",who_for:"Vendors launching or growing in the region"},{name:"Speaking Slot",what:"A 20-minute talk to security heads.",who_for:"Specialists with a story to tell"},{name:"Exhibition Stand",what:"A 3 x 3 m stand for one day.",who_for:"Companies that want meetings and demos"}],
  list:[
   {company:"Kestrel OT",contact:"Dana Whitlock",title:"Regional Sales Director",notes:"Asked for the audience breakdown by sector.",customer:"Gold Sponsor, Oct 2025"},
   {company:"Bluefjord Identity",contact:"Marcus Oyelaran",title:"VP Sales",notes:"Budget review this month. Send the one-page summary.",customer:""},
   {company:"Fennimore Identity",contact:"Priya Raman",title:"Regional Marketing Manager",notes:"",customer:"Silver Sponsor, Oct 2025"},
   {company:"Marlin Endpoint",contact:"Elena Brandt",title:"Head of Channel",notes:"No answer after two attempts, email sent.",customer:""},
   {company:"Saltmarsh Endpoint",contact:"",title:"",notes:"",customer:"Exhibitor, Oct 2025"},
   {company:"Tessera Analytics",contact:"Jonas Vale",title:"Regional Director",notes:"Wants a speaking slot included.",customer:""}],
  cards:{
   "Bluefjord Identity":{what:"Sells identity and access management software to banks, utilities and government.",fit:"Strong",fit_why:"Its buyers are the people who attend.",products:[{name:"Gold Sponsorship",why:"New regional lead needs visibility fast"},{name:"Speaking Slot",why:"Has a fresh product story"}],opener:"I saw you launched passwordless login for field engineers; that is exactly what our utilities audience keeps asking about.",questions:["Which sectors are you focusing on this year?","How do you meet security heads at utilities today?"],news:[{text:"Launched passwordless login for field engineers",date:"Dec 2026",url:""},{text:"Appointed a new regional sales lead",date:"Nov 2026",url:""}],competitors:[{name:"Fennimore Identity",why:"privileged access"}],insights:["Budgets are usually decided in January."]},
   "Marlin Endpoint":{what:"Endpoint protection that blocks ransomware on workstations and servers.",fit:"Medium",fit_why:"Relevant to the audience, but not specific to industrial sites.",products:[{name:"Exhibition Stand",why:"The product is easiest to show in a live demo"}],opener:"Your new agent for older systems caught my eye; plant operators still run many of those.",questions:["Are plant operators a target for you?","What did your last event bring you?"],news:[{text:"Released a lightweight agent for older systems",date:"Oct 2026",url:""}],competitors:[{name:"Saltmarsh Endpoint",why:"endpoint protection"}],insights:[]}}},
{ name:"Brightdesk Software", label:"Software company", about:"Customer support software for small and mid-sized companies.", ideal_customer:"Companies with 5 to 50 support staff.",
  customers:["Rowanside Resorts"],
  competitors:[{name:"HelpHarbor",why:"Help desk software for small teams",url:""},{name:"TicketLoom",why:"Shared inbox and live chat bundle",url:""}],
  products:[{name:"Shared Inbox",what:"One place for email and chat enquiries.",who_for:"Teams sharing one support address"},{name:"Website Chat",what:"Chat widget with saved answers.",who_for:"Online shops and booking businesses"},{name:"Phone Add-on",what:"Call logging and callbacks.",who_for:"Teams that handle many calls"}],
  list:[
   {company:"Pinecove Hotels",contact:"Hana Sorel",title:"Guest Experience Manager",notes:"Uses one shared mailbox for five hotels.",customer:""},
   {company:"Oakmere Outfitters",contact:"Leo Hartwin",title:"Head of E-commerce",notes:"",customer:""},
   {company:"Rowanside Resorts",contact:"",title:"",notes:"",customer:"Shared Inbox, since 2025"}],
  cards:{
   "Pinecove Hotels":{what:"Runs five small seaside hotels with direct online booking.",fit:"Strong",fit_why:"Five hotels answering guests from one mailbox.",products:[{name:"Shared Inbox",why:"Splits enquiries by hotel without losing any"},{name:"Website Chat",why:"Answers booking questions before guests leave"}],opener:"With a fifth hotel opening, how is the team keeping up with guest emails?",questions:["Who answers guest emails at the weekend?","How many enquiries come in each day?"],news:[{text:"Opened a fifth hotel",date:"Nov 2026",url:""}],competitors:[{name:"Rowanside Resorts",why:"seaside hotels"}],insights:["Peak season starts in April, so a decision before March helps."]}}}
];
