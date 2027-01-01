/**
 * The long version of each service, for its own page. Written for the owner of
 * a small business: plain words, the answer first. Nothing here promises more
 * than the terms page does, and the examples are marked as examples on the page.
 */

export interface Faq {
  q: string;
  a: string;
}

export interface ServiceDetail {
  /** for the browser tab and search results */
  metaTitle: string;
  metaDescription: string;
  /** the question the page answers first, and its answer in two or three sentences */
  question: string;
  answer: string;
  /** "This is for you if…" */
  forYou: string[];
  /** one per specialism in services.ts, in plain words */
  parts: { title: string; body: string }[];
  /** what it can look like for a small business: examples, not past clients */
  examples: { who: string; what: string }[];
  cost: string;
  faqs: Faq[];
  /** slugs of a related project and article */
  work: string;
  article: string;
}

export const serviceDetails: Record<string, ServiceDetail> = {
  'digital-transformation': {
    metaTitle: 'Digital Transformation for Small Businesses in Malaysia',
    metaDescription:
      'Move your business off paper, spreadsheets and old systems, one step at a time. Digital transformation for small businesses, from a studio in Kuala Lumpur.',
    question: 'What is digital transformation?',
    answer:
      'Digital transformation means changing how your business runs so that information moves by itself instead of being carried by people. For a small business it usually starts small: one shared customer list, orders that are typed in once, and reports you can open on your phone.',
    forYou: [
      'The same details are typed into two or three places',
      'Only one person knows how things really work',
      'You find out how the month went long after it has ended',
      'Your system is old, and everyone is afraid to touch it',
    ],
    parts: [
      {
        title: 'Process mapping & audit',
        body: 'We follow a job from the first enquiry to the final payment and write down every step. You see where time is lost before anything is bought or built.',
      },
      {
        title: 'Systems architecture',
        body: 'We choose which tools you need, which ones you can drop, and how they pass information to each other.',
      },
      {
        title: 'Data migration',
        body: 'We move your customers, products and records into the new place, cleaned up, so you do not start from zero.',
      },
      {
        title: 'Team enablement',
        body: 'We show your team how to use it and leave simple notes behind, so it keeps working when we are not in the room.',
      },
    ],
    examples: [
      {
        who: 'A family-run supplier',
        what: 'Orders arrive by phone, WhatsApp and paper. They all go into one list that the store, the driver and the accounts person can see.',
      },
      {
        who: 'A clinic or salon',
        what: 'Appointments, customer history and reminders sit together, instead of in a book at the front desk.',
      },
      {
        who: 'A contractor',
        what: 'Quotations, site photos and invoices are kept under each job, so nobody has to search old chats.',
      },
    ],
    cost: 'There is no fixed price, because no two businesses start from the same place. We look at how you work first, then give you a written scope and price. You can begin with one process and stop there if you want to.',
    faqs: [
      {
        q: 'Where should a small business start?',
        a: 'Start with the task that wastes the most time every week, not with the biggest system. Fixing one process well pays for itself sooner, and it teaches you what to fix next.',
      },
      {
        q: 'Do we have to replace everything we use now?',
        a: 'No. If a tool does its job, we keep it and connect it to the rest. We only replace what is holding you back.',
      },
      {
        q: 'What is the difference between digitalization and digital transformation?',
        a: 'Digitalization moves one task from paper to a system. Digital transformation looks at the whole business and changes how the tasks fit together. Most small businesses need the first before the second.',
      },
      {
        q: 'Will our work stop while the system changes?',
        a: 'We plan it in steps so that the old way keeps running until the new one is ready. You switch over when your team is comfortable.',
      },
    ],
    work: 'business-automation',
    article: 'why-digitalization-matters-more-than-ever',
  },

  'agentic-ai-solutions': {
    metaTitle: 'AI Agents & Automation for Small Businesses in Malaysia',
    metaDescription:
      'AI agents that answer enquiries, sort messages and prepare documents, with a person still in charge. Built by Art Engine My Solutions in Kuala Lumpur.',
    question: 'What is an AI agent?',
    answer:
      'An AI agent is software that can take a goal, decide the steps and do the work, such as reading an enquiry, checking your price list and preparing a reply. It goes further than a chatbot, which only answers. A good agent works inside limits you set and asks a person when it is not sure.',
    forYou: [
      'You answer the same questions every day',
      'Enquiries wait because nobody is free to reply',
      'Hours go into copying information from one place to another',
      'You want to use AI, but you do not know where it is safe to start',
    ],
    parts: [
      {
        title: 'Autonomous agent design',
        body: 'We decide exactly what the agent may do, what it may read, and where it must stop. Then we build it around that.',
      },
      {
        title: 'Workflow orchestration',
        body: 'We connect the agent to the tools you already use, so its work ends up in your inbox, sheet or system and not in a separate app.',
      },
      {
        title: 'Model selection & evaluation',
        body: 'There are many AI models, and the newest is not always the right one. We test on your real examples and choose by quality and running cost.',
      },
      {
        title: 'Human-in-the-loop guardrails',
        body: 'Anything that matters, such as a price, a refund or a promise, waits for a person to approve it.',
      },
    ],
    examples: [
      {
        who: 'A property or car agent',
        what: 'New enquiries are read, sorted by what the person wants, and given a first reply with the right details attached for your team to confirm.',
      },
      {
        who: 'An online shop',
        what: 'Questions about size, stock and delivery are answered from your own product list. Complaints go straight to a person.',
      },
      {
        who: 'A training centre',
        what: 'Registrations are checked, missing details are chased, and the class list is ready every morning.',
      },
    ],
    cost: 'AI work is priced after we understand the task, because a simple assistant and a full workflow are very different jobs. You get the building cost in writing first, together with an estimate of the monthly running cost of the AI model itself.',
    faqs: [
      {
        q: 'Will AI replace my staff?',
        a: 'That is not what we build it for. Agents take the repetitive part of a job so that your people have time for customers, decisions and work that needs care.',
      },
      {
        q: 'What happens when the AI gets something wrong?',
        a: 'AI can make mistakes, so we plan for it. We limit what the agent can do on its own, keep a record of what it did, and send anything important to a person before it goes out.',
      },
      {
        q: 'Is my business data safe?',
        a: 'We agree with you what the agent can read before we build it, and give it access to that and nothing else. We also tell you which AI provider handles the data, so that you can decide.',
      },
      {
        q: 'Do I need to understand AI to use it?',
        a: 'No. You need to know your own work well, and you already do. We turn that into instructions for the agent and show your team how to check its work.',
      },
    ],
    work: 'business-automation',
    article: 'what-can-ai-do-for-a-small-business',
  },

  'creative-digital-experiences': {
    metaTitle: 'Website Design & Branding in Kuala Lumpur, from RM 750',
    metaDescription:
      'Website design, branding, apps and motion for small businesses in Kuala Lumpur and across Malaysia. Website packages from RM 750, with prices on the page.',
    question: 'What are creative digital experiences?',
    answer:
      'They are the parts of your business that customers see on a screen: your website, your app, your logo and brand, your videos and your campaigns. We design them together, so a customer who meets you on Instagram and then opens your website feels it is the same business.',
    forYou: [
      'You have no website, or one you are shy to share',
      'Your logo, posts and shopfront look like three different businesses',
      'Customers ask for details your website should already answer',
      'You are opening, launching or rebranding',
    ],
    parts: [
      {
        title: 'Brand identity & art direction',
        body: 'Your logo, colours, typefaces and photo style, with simple rules so that everything made later still looks like you.',
      },
      {
        title: 'Web & product design',
        body: 'Websites, online stores and apps that are easy to use on a phone and make the next step clear, whether that is a message, a booking or an order.',
      },
      {
        title: 'Motion & 3D',
        body: 'Short films, animated logos and 3D scenes that explain what you do in less than a minute. The film on our homepage is our own work.',
      },
      {
        title: 'Campaign content',
        body: 'One idea turned into posts, videos and pages for a launch, a festive season or a promotion.',
      },
    ],
    examples: [
      {
        who: 'A new café',
        what: 'A one-page website with the menu, opening hours, map and a WhatsApp button, ready to share from day one.',
      },
      {
        who: 'A service company',
        what: 'A website with a page for each service, so that customers can find exactly what they need and ask for a quote.',
      },
      {
        who: 'A home-grown brand',
        what: 'A logo, packaging style and online store that look right together, on the shelf and on the phone.',
      },
    ],
    cost: 'Website packages have fixed prices: RM 750 for a single page, RM 1,500 for a multi-page business website and RM 2,500 for an online store. Branding, apps, video and larger websites are quoted after a short conversation.',
    faqs: [
      {
        q: 'How much does a website cost?',
        a: 'Our fixed packages are RM 750 for a single page website, RM 1,500 for a multi-page business website and RM 2,500 for an e-commerce website. Anything outside the package is priced and agreed with you before we do it.',
      },
      {
        q: 'Will my website work on a phone?',
        a: 'Yes. Every website we build adapts to phones, tablets and computers. Most people will see it on a phone first, so we design for that.',
      },
      {
        q: 'Can I update the website myself?',
        a: 'Yes. Our business and e-commerce packages are built on WordPress, which lets you change text, photos and products without writing code. If you would rather not, our monthly plans take care of it.',
      },
      {
        q: 'Can you design only a logo or brand?',
        a: 'Yes. You can take branding on its own and add a website later. Tell us what you have today and we will suggest what to do first.',
      },
    ],
    work: 'premium-lifestyle-brand',
    article: 'how-much-does-a-website-cost-in-malaysia',
  },

  'strategy-consulting': {
    metaTitle: 'Digital Strategy & Consulting in Kuala Lumpur',
    metaDescription:
      'Know what to build, what it should cost and what to do first. Digital strategy for small businesses, from Art Engine My Solutions in Kuala Lumpur.',
    question: 'What does a digital consultant do?',
    answer:
      'A digital consultant helps you decide what to spend on before you spend it. We look at your business, your customers and the tools you have, then give you a short plan: what to do first, what can wait, what it should cost, and how you will know that it worked.',
    forYou: [
      'You have many ideas and a limited budget',
      'Different vendors tell you different things',
      'You have paid for software that nobody uses',
      'You want a second opinion before signing something big',
    ],
    parts: [
      {
        title: 'Digital roadmapping',
        body: 'A clear list of what to do now, next and later, in an order that suits your budget and your team.',
      },
      {
        title: 'Market & user research',
        body: 'We look at what your customers search for, what they ask you, and how others in your area present themselves.',
      },
      {
        title: 'Measurement frameworks',
        body: 'We agree on a few numbers that matter, such as enquiries, bookings or repeat orders, and how you will see them.',
      },
      {
        title: 'Operating model design',
        body: 'Who does what, with which tool, and what happens when that person is on leave.',
      },
    ],
    examples: [
      {
        who: 'A business going online',
        what: 'Should you sell through a marketplace, your own store or WhatsApp? We compare the options for your product and your margin.',
      },
      {
        who: 'A growing team',
        what: 'You have five apps that do not talk to each other. We work out which to keep, which to cancel and what to connect.',
      },
      {
        who: 'An owner with a quotation in hand',
        what: 'We read the proposal with you and explain in plain words what you are paying for.',
      },
    ],
    cost: 'Consulting is quoted by scope. Tell us the decision you need to make and we will tell you how we would approach it and what it costs, before any work begins.',
    faqs: [
      {
        q: 'Is consulting worth it for a small business?',
        a: 'It is when the decision is expensive or hard to undo. If your question is small, we will simply answer it, because a short chat on WhatsApp is often enough.',
      },
      {
        q: 'Do I have to build with you afterwards?',
        a: 'No. The plan is yours. You can build it with us, with your own team or with someone else.',
      },
      {
        q: 'What do I receive at the end?',
        a: 'A written plan in plain language: the steps in order, the tools we suggest and why, and the numbers to watch.',
      },
      {
        q: 'Can you promise results?',
        a: 'No one can honestly promise a search ranking or a sales figure. We can promise clear reasons for every suggestion, and a way to check whether it worked.',
      },
    ],
    work: 'digital-campaign',
    article: 'what-to-prepare-before-you-build-a-website',
  },

  'technology-solutions': {
    metaTitle: 'Custom Software & System Integration in Kuala Lumpur',
    metaDescription:
      'Custom tools, dashboards and integrations when ready-made software does not fit. Built around how your business works, by a studio in Kuala Lumpur.',
    question: 'When does a business need custom software?',
    answer:
      'You need custom software when ready-made tools make you work their way instead of yours, or when two systems you depend on cannot talk to each other. If a ready-made tool does the job, we will tell you to use it. Custom work should only fill the gap that is left.',
    forYou: [
      'You export from one system and type it into another',
      'Your most important process lives in one fragile spreadsheet',
      'You pay for big software and use a tenth of it',
      'You need to see sales, stock or jobs in one place',
    ],
    parts: [
      {
        title: 'Custom internal tools',
        body: 'A simple screen for your team to do one job well, such as booking, quoting, checking stock or approving claims.',
      },
      {
        title: 'API & systems integration',
        body: 'We connect your website, payments, accounting, delivery and messaging, so that an order is entered once.',
      },
      {
        title: 'Dashboards & reporting',
        body: 'The numbers you check every day, on one page, updated without anyone preparing a report.',
      },
      {
        title: 'Maintenance & support',
        body: 'Software needs care after launch. We can stay on to fix, update and improve it.',
      },
    ],
    examples: [
      {
        who: 'A wholesaler',
        what: 'A private page where regular customers see their own prices and reorder without calling.',
      },
      {
        who: 'A service team on the road',
        what: 'Jobs, photos and signatures are recorded on a phone, and the office sees them straight away.',
      },
      {
        who: 'An online store',
        what: 'Orders move from the website to the packing list and the accounts without anyone copying them.',
      },
    ],
    cost: 'Custom work is quoted after we agree what it must do. We suggest starting with the smallest version that is useful, so that you pay for what you need and can see it working before adding more.',
    faqs: [
      {
        q: 'Should I buy ready-made software or build my own?',
        a: 'Buy when a ready-made tool covers most of what you need. Build when your process is what makes your business different, or when the tools you have cannot be connected any other way.',
      },
      {
        q: 'Who owns the system you build?',
        a: 'For custom work, ownership is written into the proposal before we start, so that you know exactly what is yours. Your data is always yours.',
      },
      {
        q: 'Can you work with the software we already have?',
        a: 'Usually, yes. Many tools can be connected. We check yours first and tell you honestly if one of them cannot.',
      },
      {
        q: 'What happens if something breaks later?',
        a: 'If something we built is wrong, we put it right. For ongoing updates and support, we can agree a maintenance plan that suits the system.',
      },
    ],
    work: 'e-invitation-platform',
    article: 'why-digitalization-matters-more-than-ever',
  },

  'business-digitalization': {
    metaTitle: 'Business Digitalization & Workflow Automation in Malaysia',
    metaDescription:
      'Turn paper forms, WhatsApp orders and spreadsheets into one simple workflow. Business digitalization for small businesses in Kuala Lumpur and Malaysia.',
    question: 'What is business digitalization?',
    answer:
      'Business digitalization means moving everyday work, such as orders, forms, bookings and follow-ups, from paper and chat messages into a simple system. The work stays the same. The chasing, copying and searching mostly goes away.',
    forYou: [
      'Orders get lost in WhatsApp chats',
      'Forms are filled in by hand and typed again later',
      'Nobody is sure which spreadsheet is the latest',
      'Customers have to remind you to follow up',
    ],
    parts: [
      {
        title: 'Workflow automation',
        body: 'When one thing happens, the next step starts by itself: a form arrives, the right person is told, and the customer gets a reply.',
      },
      {
        title: 'CRM & messaging setup',
        body: 'All your customers and conversations in one place, so that anyone on the team can see what was promised.',
      },
      {
        title: 'Document digitization',
        body: 'Paper forms become forms on a phone, and old files become records you can search.',
      },
      {
        title: 'Ops dashboards',
        body: 'One page that shows what is open, what is late and who is handling it.',
      },
    ],
    examples: [
      {
        who: 'A catering business',
        what: 'A booking form replaces the long chat. The kitchen list, the deposit reminder and the delivery details come from the same entry.',
      },
      {
        who: 'A repair shop',
        what: 'Each item has a record. Customers are told when it is ready, without anyone having to call.',
      },
      {
        who: 'A tuition centre',
        what: 'Attendance and fees are marked on a phone, and parents get reminders automatically.',
      },
    ],
    cost: 'Most small businesses start with one workflow, which keeps the first step affordable. We price it after seeing how you do the task today. Some tools also charge their own monthly fee, and we tell you that amount before you decide.',
    faqs: [
      {
        q: 'Can we keep using WhatsApp?',
        a: 'Yes. Your customers are already there, so we usually keep WhatsApp at the front and organize what happens behind it.',
      },
      {
        q: 'My staff are not technical. Will they manage?',
        a: 'We build around how they work now and keep the screens simple. We also show everyone how to use it, and we stay close in the early days.',
      },
      {
        q: 'Which tools do you use?',
        a: 'It depends on the job. We often use n8n, Zapier, Make, Airtable, SleekFlow and Power Automate. We choose what fits your budget and what you already have.',
      },
      {
        q: 'How is this different from just using Excel?',
        a: 'A spreadsheet holds information. A workflow moves it. You can still have your lists, but reminders, updates and reports no longer depend on someone remembering.',
      },
    ],
    work: 'business-automation',
    article: 'why-digitalization-matters-more-than-ever',
  },

  'marine-technology': {
    metaTitle: 'AIS Vessel Tracking, Reporting & Marine IT Support',
    metaDescription:
      'AIS vessel tracking and reporting systems for the marine industry, with full IT support on board and ashore, from a technology studio in Kuala Lumpur.',
    question: 'What is a vessel tracking and reporting system?',
    answer:
      'It is one place where your office can see where each vessel is, where it has been, and what the crew has reported. Positions come from AIS, the signal ships already broadcast, and appear on a live map. Daily, noon, voyage and fuel reports arrive in the same system, instead of in separate emails and spreadsheets.',
    forYou: [
      'You call or email the ship to find out where it is',
      'Noon and fuel reports arrive in different formats, and someone retypes them',
      'Problems at sea reach the office too late',
      'Nobody is sure who to call when the IT on board stops working',
    ],
    parts: [
      {
        title: 'Live AIS tracking',
        body: 'We work with AIS data to put every vessel on one map, with its position, its route and where it has been. The office can answer "where is she now?" without calling the ship.',
      },
      {
        title: 'Vessel reporting',
        body: 'Daily, noon, voyage and fuel reports sent from ship to office in one clear format, and kept together so they are easy to find and compare.',
      },
      {
        title: 'Alerts & dashboards',
        body: 'An overview of the whole fleet for the office team, with alerts when something needs attention.',
      },
      {
        title: 'Marine IT support',
        body: 'Full support for the office and for the computers, connection and equipment on board. We also look after servers, hosting, backups and security, train crew and staff, and answer their questions.',
      },
    ],
    examples: [
      {
        who: 'A ship owner or manager',
        what: 'The whole fleet on one screen, with the latest position and the latest report of every vessel.',
      },
      {
        who: 'An operations team',
        what: 'Noon and fuel reports arrive in the same format every day, so voyages can be compared without retyping anything.',
      },
      {
        who: 'A small fleet with no IT team',
        what: 'One number to contact for the office computers, the equipment on board and the system itself.',
      },
    ],
    cost: 'Marine work is quoted, because it depends on how many vessels you have, what they should report, and how much support you need on board and ashore. You get the scope and the price in writing before any work begins.',
    faqs: [
      {
        q: 'Have you worked with marine companies before?',
        a: 'Yes. We have built vessel tracking and reporting systems for the marine industry and support the IT around them. We keep the names of those customers private, and we are happy to talk you through the kind of work we have done.',
      },
      {
        q: 'What is AIS?',
        a: 'AIS stands for Automatic Identification System. Ships use it to broadcast who they are, where they are, and their course and speed, so that other ships and stations on shore can see them. We turn that data into a map and a history your office can use.',
      },
      {
        q: 'Does AIS tracking work far from shore?',
        a: 'Receivers on land only hear ships that are fairly near the coast. Further out, the signal is picked up by satellite, and positions may arrive less often. We look at where your vessels sail and tell you which coverage you need.',
      },
      {
        q: 'Do you support the ships as well as the office?',
        a: 'Yes. We look after office computers, email, networks and accounts, and also the computers, internet or satellite connection and equipment on board.',
      },
      {
        q: 'What if the internet at sea is slow?',
        a: 'We ask what connection each vessel has before we design anything, because it decides how the system should work. We will tell you plainly what is possible on your ships and what is not.',
      },
      {
        q: 'Will the crew need training?',
        a: 'A little, and we provide it. We show crew and office staff how to use the system, and there is a helpdesk to ask when something is unclear.',
      },
    ],
    work: 'business-automation',
    article: 'why-digitalization-matters-more-than-ever',
  },
};
