export interface InsightSection {
  heading: string;
  body: string[];
  points?: string[];
}

export interface Insight {
  slug: string;
  title: string;
  category: string;
  /** "January 2027". Search engines are told the first of that month. */
  date: string;
  /** set when the text has changed in a way readers would notice */
  updated?: string;
  excerpt: string;
  /** the short answer, shown before the article */
  takeaways: string[];
  intro: string[];
  sections: InsightSection[];
  /** the scene at its head; new articles borrow one from a service */
  film: { of: 'services' | 'insights'; slug: string };
  /** the service page it leads to */
  service: string;
}

/** Newest first. */
export const insights: Insight[] = [
  {
    slug: 'what-is-ais-vessel-tracking',
    title: 'What Is AIS, and How Can It Help a Small Fleet?',
    category: 'Marine',
    date: 'January 2027',
    excerpt:
      'Most ships already broadcast where they are. Here is what AIS is, what it can and cannot tell you, and how a small fleet can put it to work.',
    takeaways: [
      'AIS is a radio signal that ships broadcast with their identity, position, course and speed.',
      'Receivers on land follow ships near the coast. Satellites pick up the signal further out at sea. A good system uses both.',
      'AIS tells you where a vessel is. Reports from the crew tell you why. The office needs the two together.',
    ],
    intro: [
      'If you run a few vessels, you probably know this morning routine. Someone calls or messages each ship to ask where she is, writes the answer in a spreadsheet, and sends it to the people who need it. By lunchtime it is out of date.',
      'Your vessels may already be broadcasting that answer all day long. This guide explains how it works, in plain words, and what you can do with it.',
    ],
    sections: [
      {
        heading: 'What is AIS?',
        body: [
          'AIS stands for Automatic Identification System. A small unit on board sends out a radio message, again and again, without anyone on the bridge having to do anything. It was made for safety, so that ships can see each other and avoid a collision, even at night or in bad weather.',
          'The International Maritime Organization requires it on ships of 300 gross tonnage and above on international voyages, on cargo ships of 500 gross tonnage and above that stay in local waters, and on all passenger ships, whatever their size. Many smaller vessels carry it too. Rules for small vessels differ from country to country, so in Malaysia, ask the Marine Department what applies to yours.',
        ],
      },
      {
        heading: 'What an AIS message tells you',
        body: [
          'The unit on a large ship, called Class A, sends its position every 2 to 10 seconds while the ship is moving, and every 3 minutes while it is at anchor. Smaller boats often use a simpler unit, called Class B, which sends less often.',
        ],
        points: [
          'Who she is: the name, the call sign and the identity number, known as the MMSI.',
          'Where she is: the position, from satellite navigation.',
          'How she is moving: course, speed and heading.',
          'What the crew has entered: the destination, the expected arrival time and the draught.',
        ],
      },
      {
        heading: 'Land stations and satellites',
        body: [
          'AIS travels by radio, and the radio waves it uses go more or less in a straight line. A receiver on land hears ships that are fairly near the coast, and hears them often. Once a vessel sails over the horizon, the land station loses her.',
          'Satellites fill that gap. They listen from above and pick up the same signal in the open sea, although positions may arrive less often. This is why we use both: land stations for detail near port, and satellites for the long stretches in between.',
        ],
      },
      {
        heading: 'What a small fleet can do with it',
        body: ['A dot on a map is interesting for a day. These are the things that save time every week.'],
        points: [
          'Answer customers straight away. "Where is my cargo?" no longer needs a call to the ship.',
          'Plan the port better. The agent, the lorry and the crew change can follow the real position, not last night’s guess.',
          'Look back. A stored track shows the route she took, when she arrived and how long she waited.',
          'Notice a problem sooner. An alert can tell the office when a vessel stops, leaves her route or goes quiet.',
          'Check the reports. The position in a noon report can be compared with where the ship really was.',
        ],
      },
      {
        heading: 'What AIS cannot tell you',
        body: [
          'AIS is useful, but it is not perfect. The destination is typed in by hand, so it can be old or misspelt. A signal can be missed in crowded waters. A unit can be faulty or switched off. And it says nothing about fuel on board, the weather on deck, a broken pump or the reason for a delay.',
          'For that you need the crew. Daily, noon, voyage and fuel reports give the story behind the dot on the map. When the reports and the positions sit in one system, the office can see where the vessel is and what is happening on board, without asking twice.',
          'One more thing: AIS on a screen in the office is for managing the fleet. It does not replace the lookout, the radar or the judgement of the people on the bridge.',
        ],
      },
      {
        heading: 'How to start',
        body: ['You do not need to change everything at once.'],
        points: [
          'List your vessels with their identity numbers, and check that each AIS unit is working and has the right details in it.',
          'Write down the questions your office asks the ships every day. Those are the first things the system should answer.',
          'Choose one report, usually the noon report, and agree on one format for the whole fleet.',
          'Start with one or two vessels, fix what annoys people, and then add the rest.',
        ],
      },
    ],
    film: { of: 'services', slug: 'marine-technology' },
    service: 'marine-technology',
  },
  {
    slug: 'how-much-does-a-website-cost-in-malaysia',
    title: 'How Much Does a Website Cost in Malaysia?',
    category: 'Websites',
    date: 'January 2027',
    excerpt:
      'Quotes for a small business website can be very far apart. Here is what changes the price, what is often left out, and how to compare two offers fairly.',
    takeaways: [
      'With Art Engine My Solutions, a single page website is RM 750, a business website is RM 1,500 and an online store is RM 2,500.',
      'The price depends mostly on the number of pages, how much is designed for you, and whether you sell online.',
      'Ask about yearly costs too: the domain, hosting and maintenance continue after the website is finished.',
    ],
    intro: [
      'Ask five people to quote for a website and you may get five very different prices. Usually nobody is cheating you. They are simply not quoting for the same thing. One is filling in a ready-made template, another is designing from a blank page, and a third is including a year of support.',
      'This guide explains what you are paying for, so that you can compare offers and choose the one that fits your business.',
    ],
    sections: [
      {
        heading: 'What we charge, and what you get',
        body: [
          'We put our own prices on the page because we think you should be able to see them without asking. All of them are one-off prices in ringgit.',
        ],
        points: [
          'Single Page Website, RM 750: one page with your details, a contact form and a WhatsApp button. The domain and hosting are included for the first year.',
          'Business Website, RM 1,500: a multi-page WordPress website in your brand colours, with a contact form, WhatsApp and Google Maps.',
          'E-Commerce Website, RM 2,500: an online store with a product catalogue, a shopping cart and payment gateway setup.',
        ],
      },
      {
        heading: 'What makes a website cost more',
        body: [
          'Four things change the price more than anything else. If a quote is higher than you expected, one of these is usually the reason.',
        ],
        points: [
          'The number of pages. Every page has to be planned, written, designed and checked on a phone.',
          'Custom design. A ready-made theme is quicker. A design made for your brand takes longer and looks like nobody else.',
          'Selling online. A store needs products, delivery rules, payments and testing.',
          'Connections. Linking the website to your booking, stock or accounting system is extra work, but it can save hours every week.',
        ],
      },
      {
        heading: 'The costs that come every year',
        body: [
          'A website is a little like a shop: once it is built, it still has to be kept open. You renew the domain, which is your address, and the hosting, which is the space your website lives in. If you use WordPress, it also needs regular updates and backups.',
          'Some packages include the first year and some do not. Ask what happens in the second year, and how much it will be. A cheap website with an expensive renewal is not a cheap website.',
        ],
      },
      {
        heading: 'Questions to ask before you pay',
        body: ['These work with any web designer, including us.'],
        points: [
          'Which pages and features are included, in writing?',
          'Is the domain registered in my name?',
          'Will I own the website once I have paid?',
          'Can I change text and photos myself?',
          'What will I pay next year?',
          'Who do I call if something stops working?',
        ],
      },
      {
        heading: 'Which one should you choose?',
        body: [
          'If customers only need to know who you are, where you are and how to reach you, one good page is enough. If you offer several services, give each of them its own page, because that is how people search. Choose a store only when you are ready to keep products, stock and delivery up to date.',
          'You can also start small. One clear page this month is worth more than a big website that is still waiting for content next year.',
        ],
      },
    ],
    film: { of: 'services', slug: 'creative-digital-experiences' },
    service: 'creative-digital-experiences',
  },
  {
    slug: 'what-can-ai-do-for-a-small-business',
    title: 'What Can AI Do for a Small Business?',
    category: 'Artificial Intelligence',
    date: 'January 2027',
    excerpt:
      'You do not need a big budget or a technical team to use AI. You need one boring task, a clear rule for it, and someone to check the result.',
    takeaways: [
      'AI is most useful for small, repeated tasks: answering common questions, sorting messages, writing first drafts and copying information.',
      'Keep a person in charge of prices, promises, complaints and anything you cannot take back.',
      'Start with one task, measure the time it saves, and only then add another.',
    ],
    intro: [
      'Most advice about AI is written for large companies. If you run a shop, a clinic or a small team, the useful question is simpler: which part of my week could a careful assistant take over?',
      'AI is good at that kind of work. It reads quickly, writes a decent first draft and never gets bored. It can also be wrong with complete confidence, so the trick is to give it the right jobs.',
    ],
    sections: [
      {
        heading: 'Five good first jobs for AI',
        body: ['These are common, low in risk and easy to check.'],
        points: [
          'Answering the questions you get every day, such as opening hours, prices and delivery areas, from a list you wrote.',
          'Sorting enquiries, so that urgent ones and serious buyers reach you first.',
          'Writing first drafts of replies, product descriptions and social posts, in your tone.',
          'Turning a long chat, call note or form into a clean summary or a row in your sheet.',
          'Reminding you, or your customer, when something has gone quiet.',
        ],
      },
      {
        heading: 'Jobs to keep for a person',
        body: [
          'Do not let AI decide prices, approve refunds, handle an angry customer or give medical, legal or financial advice. It can prepare the facts for you. The decision, and the apology when one is needed, should come from a person.',
        ],
      },
      {
        heading: 'A chatbot, an assistant and an agent',
        body: [
          'These words are often mixed up. A chatbot answers questions. An assistant helps you do a task when you ask. An agent is given a goal and carries out several steps by itself, such as reading an enquiry, checking your price list, preparing a quotation and waiting for your approval.',
          'Most small businesses should start with an assistant, and move to an agent once the task is clear and the results are reliable.',
        ],
      },
      {
        heading: 'How to start in four steps',
        body: ['You can do the first three without paying anyone.'],
        points: [
          'Write down the tasks you repeated this week, and roughly how long each took.',
          'Choose one that follows a rule you could explain to a new staff member in five minutes.',
          'Try it by hand with an AI tool for a week, and check every answer.',
          'If it saves real time, connect it to your WhatsApp, email or spreadsheet so that it happens by itself.',
        ],
      },
      {
        heading: 'Look after your customers’ information',
        body: [
          'Before you paste anything into an AI tool, ask whether your customer would be comfortable with it. Leave out identity card numbers, bank details and health information. If you connect AI to your systems, give it access only to what the task needs, and know which company is handling the data.',
        ],
      },
    ],
    film: { of: 'services', slug: 'agentic-ai-solutions' },
    service: 'agentic-ai-solutions',
  },
  {
    slug: 'what-to-prepare-before-you-build-a-website',
    title: 'What to Prepare Before You Build a Website',
    category: 'Websites',
    date: 'January 2027',
    excerpt:
      'Most website projects wait for content, not for design. Get these few things ready first and yours will move much faster.',
    takeaways: [
      'Prepare five things: the goal, the pages, the text, the photos and your account details.',
      'Decide the one action you want a visitor to take, such as sending a WhatsApp message.',
      'Real photos of your shop, team and work are better than perfect stock pictures.',
    ],
    intro: [
      'When a website takes longer than planned, design is rarely the reason. Somebody is waiting for the text, the photos or a forgotten password.',
      'An afternoon of preparation makes the whole project quicker, whoever builds it. Here is what to have ready.',
    ],
    sections: [
      {
        heading: '1. One clear goal',
        body: [
          'Finish this sentence: “When someone visits my website, I want them to…” It might be to send a message, book a table, buy something or visit the shop. Everything on the page should lead there. If you have three goals, choose the one that brings in money.',
        ],
      },
      {
        heading: '2. A simple list of pages',
        body: [
          'Most small businesses need only a few. Write one line under each to say what it must explain.',
        ],
        points: [
          'Home: who you are, what you do and where you are.',
          'Services or products: one page for each important one.',
          'About: why people should trust you.',
          'Contact: phone, WhatsApp, address, map and opening hours.',
        ],
      },
      {
        heading: '3. The words',
        body: [
          'Write the way you speak to a customer at the counter. Think of the ten questions you are asked most often and answer them, including the one about price. Spelling can be fixed later. Only you can supply the facts.',
        ],
      },
      {
        heading: '4. The pictures',
        body: [
          'Take photos in daylight, near a window, with a clean background. Show your place, your people and your work. Send the original files, because photos sent through a chat app are often made smaller. Include your logo in the best quality you have.',
        ],
      },
      {
        heading: '5. Your accounts and details',
        body: ['Collect these in one place, and keep it private.'],
        points: [
          'Your registered business name and number',
          'Where your domain was bought, if you have one',
          'Access to your current website and hosting',
          'Links to your Facebook, Instagram or TikTok pages',
          'For a store: your product list with prices, and your delivery rates',
        ],
      },
      {
        heading: 'Not ready yet?',
        body: [
          'You do not need all of this to start talking. Send what you have and ask what is missing. A good designer will help you fill the gaps, and a few honest questions at the beginning save weeks at the end.',
        ],
      },
    ],
    film: { of: 'services', slug: 'strategy-consulting' },
    service: 'strategy-consulting',
  },
  {
    slug: 'rise-of-agentic-ai-in-business',
    title: 'The Rise of Agentic AI in Business',
    category: 'Artificial Intelligence',
    date: 'August 2026',
    updated: 'January 2027',
    excerpt:
      'Agentic AI is moving from experiment to infrastructure. Here’s what that shift actually means for how businesses operate.',
    takeaways: [
      'Agentic AI can plan and carry out several steps toward a goal, while a chatbot only replies.',
      'The businesses that gain most are those with clear processes, not those with the newest model.',
      'Good agents have limits, keep a record, and ask a person before anything important.',
    ],
    intro: [
      'For years, "AI in business" meant a chatbot bolted onto a support page. That era is ending. Agentic AI — systems capable of planning, acting and adapting toward a goal with minimal supervision — is beginning to sit inside real operational workflows, not beside them.',
    ],
    sections: [
      {
        heading: 'What makes AI “agentic”?',
        body: [
          'Three things: it has a goal, it can use tools, and it can decide the next step from what it finds. Ask a chatbot about a late order and it explains your delivery policy. Ask an agent, and it looks up the order, checks the courier, drafts a message to the customer and tells your team that the parcel is stuck.',
          'The difference is not that it sounds cleverer. The difference is that the work gets done.',
        ],
      },
      {
        heading: 'Why clear processes matter more than new models',
        body: [
          'The businesses seeing the clearest returns are not the ones chasing the newest model. They are the ones who have mapped their processes clearly enough to hand a well-defined slice of them to an agent, with the right guardrails in place.',
          'An agent is like a new member of staff. Give it a vague instruction and you get a vague result. Give it a clear task, good examples and a limit, and it becomes dependable.',
        ],
      },
      {
        heading: 'What guardrails look like',
        body: ['They are ordinary controls, the same ones you would use with a person.'],
        points: [
          'It can only see the information the task needs.',
          'It can prepare a refund, but a person approves it.',
          'Every action is written down, so that you can see what happened and why.',
          'When it is not sure, it stops and asks.',
        ],
      },
      {
        heading: 'What changes for your team',
        body: [
          'The opportunity is not replacing people. It is removing the friction between intention and execution — so teams spend their time on judgment, creativity and relationships, and let agents handle the rest.',
          'In practice, someone who used to spend the morning copying details now spends it checking a list that is already done. The job becomes more about deciding and less about typing.',
        ],
      },
      {
        heading: 'Is your business ready?',
        body: [
          'You are ready for an agent when you can describe a task step by step, when it happens often enough to matter, and when a mistake would be easy to notice and fix. If you cannot describe it yet, start there. Writing the process down is useful even if you never add AI.',
        ],
      },
    ],
    film: { of: 'insights', slug: 'rise-of-agentic-ai-in-business' },
    service: 'agentic-ai-solutions',
  },
  {
    slug: 'why-digitalization-matters-more-than-ever',
    title: 'Why Digitalization Matters More Than Ever',
    category: 'Digital Transformation',
    date: 'July 2026',
    updated: 'January 2027',
    excerpt:
      'Digitalization is no longer a competitive advantage. It is the baseline cost of staying relevant.',
    takeaways: [
      'Digitalization means moving everyday work from paper, chats and loose spreadsheets into a connected system.',
      'The gain is less waiting, fewer mistakes and knowing where things stand.',
      'Start with one process that hurts every week, then build on it.',
    ],
    intro: [
      'Customers now expect a quick reply, a clear price and an update without having to ask. Businesses that still route core processes through printed forms, lost chats and five versions of the same spreadsheet find that harder every year, however good their product is.',
      'Digitalization is how a small team keeps up without working longer hours.',
    ],
    sections: [
      {
        heading: 'What it looks like in a small business',
        body: [
          'Forget the big words for a moment. Digitalization is an order that is typed once instead of three times. It is a booking that reminds the customer by itself. It is opening your phone on a Sunday and seeing how the week went.',
        ],
      },
      {
        heading: 'What manual work really costs',
        body: [
          'Paper feels free because nobody sends you a bill for it. The cost hides in other places.',
        ],
        points: [
          'Time: the same details are copied again and again.',
          'Mistakes: a wrong size, a missed date, a forgotten deposit.',
          'Lost sales: an enquiry nobody answered until the next day.',
          'Risk: everything stops when the one person who knows is on leave.',
        ],
      },
      {
        heading: 'Where to begin',
        body: [
          'Choose one process that bothers you every week. Write down how it works today, from start to finish. Remove the steps nobody needs. Only then choose a tool.',
          'Buying the software first is the most common mistake. A messy process inside an expensive system is still a messy process.',
        ],
      },
      {
        heading: 'It is a habit, not a project',
        body: [
          'Digitalization is not a single project with an end date. It is an ongoing discipline: continuously replacing friction with flow, and manual steps with connected systems.',
          'Improve one thing, let your team get used to it, then improve the next. After a year of small steps you will have changed more than most businesses manage with one big system.',
        ],
      },
    ],
    film: { of: 'insights', slug: 'why-digitalization-matters-more-than-ever' },
    service: 'business-digitalization',
  },
  {
    slug: 'creating-digital-experiences-that-last',
    title: 'Creating Digital Experiences That Last',
    category: 'Design & Strategy',
    date: 'June 2026',
    updated: 'January 2027',
    excerpt:
      'Trends fade. The digital experiences that endure are built on clarity, craft and a real understanding of the people using them.',
    takeaways: [
      'A website lasts when it is clear first and beautiful second.',
      'Design a small set of rules, not single screens, so that new pages still look like you.',
      'Plan for care after launch: updates, fresh content and small fixes.',
    ],
    intro: [
      'A beautiful interface is not the same as a good digital experience. The experiences that last are the ones designed around a genuine understanding of the person on the other end — their goals, their context, their patience.',
    ],
    sections: [
      {
        heading: 'Start with the person, not the page',
        body: [
          'Picture your customer. They are standing in a queue, holding a phone in one hand, with weak signal and two minutes to spare. They want to know whether you can help, what it costs and how to reach you.',
          'If your website answers those three questions quickly, it is already better than most. Everything else is there to support them.',
        ],
      },
      {
        heading: 'Clarity before decoration',
        body: [
          'Craft matters because it signals care, and care builds trust. But craft without clarity is decoration. The strongest digital products say one thing clearly before they say ten things beautifully.',
          'A simple test: show your homepage to a friend for five seconds, then ask what the business does. If they cannot tell you, change the words before you change the colours.',
        ],
      },
      {
        heading: 'Design a system, not a screen',
        body: [
          'Longevity comes from designing systems, not one-off screens — so the experience can grow with the business instead of being rebuilt every time the business changes.',
          'For a small business, a system can be one page long.',
        ],
        points: [
          'Two or three colours, and when to use each',
          'One typeface for titles and one for reading',
          'How photos should look',
          'How you speak to customers',
        ],
      },
      {
        heading: 'Fast is part of beautiful',
        body: [
          'People leave pages that make them wait. Large photos, heavy effects and old plugins are the usual reasons. Anything that slows the page has to earn its place.',
        ],
      },
      {
        heading: 'Look after it',
        body: [
          'A website begins on launch day. Update the opening hours, add new work, remove old promotions and keep the software current. A little attention every month is cheaper than a rebuild every two years.',
        ],
      },
    ],
    film: { of: 'insights', slug: 'creating-digital-experiences-that-last' },
    service: 'creative-digital-experiences',
  },
];

/** Every word a reader gets through, at an ordinary pace. */
export function wordCount(post: Insight): number {
  return [
    post.excerpt,
    ...post.takeaways,
    ...post.intro,
    ...post.sections.flatMap((s) => [s.heading, ...s.body, ...(s.points ?? [])]),
  ]
    .join(' ')
    .split(/\s+/).length;
}

export const readTime = (post: Insight) => `${Math.max(2, Math.round(wordCount(post) / 200))} min read`;
