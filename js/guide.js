/* Uppy's prepared answers to the questions parents ask most.
   Every fact here is from the page it links to on ascendnow.org. Used by the chat
   window and by api/chat.js, so an answer is changed in one place. */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(); else root.UppyGuide = make();
})(typeof self !== 'undefined' ? self : this, function () {
  const S = 'https://ascendnow.org', T = S + '/private-online-tutoring-services/', C = S + '/college-admission-counseling/';
  const L = {
    sat: ['SAT tuition', T + 'sat-tuition/'], act: ['ACT tuition', T + 'act-tuition/'], ib: ['IB tuition', T + 'ib-tuition/'],
    ap: ['AP tuition', T + 'ap-tuition/'], igcse: ['IGCSE tuition', T + 'igcse-tuition/'], tutoring: ['All tutoring', T],
    admissions: ['College admissions', C], uk: ['UK university admissions', C + 'admission-counselling-uk-universities/'],
    extra: ['Profile building', C + 'extracurricular-activities/'], team: ['Meet the team', S + '/our-online-tutoring-agency/team/'],
    stories: ['SAT success stories', T + 'sat-tuition/sat-success-stories/'], contact: ['Contact Ascend Now', S + '/contact/'],
    faq: ['IB tutoring questions', S + '/ib-tutors-online/'],
  };
  const topics = [
    { id: 'results', at: 'results', ask: 'What results do your students get?', links: ['ib', 'sat', 'igcse'], next: ['sat', 'admissions', 'progress'],
      words: 'results result success successful scores score improvement improve improved proof marks outcomes achievements',
      say: "These are the results Ascend Now shares on its website:\n- **IB:** 87% of students score 36 or more out of 45\n- **SAT:** 80% score over 1350\n- **ACT:** 80% score over 32 out of 36\n- **AP:** students average 4.1 out of 5\n- **IGCSE:** 85% got an A or better in at least 2 subjects" },
    { id: 'sat', at: 'sat', ask: 'How do you help with the SAT?', links: ['sat', 'stories'], next: ['satformat', 'freetest', 'price'],
      words: 'sat', say: "Your child gets one-to-one online SAT lessons with a tutor, full practice tests and a study plan made for them.\n- Most students improve by **150 to 250 points** on average\n- 80% of students score over **1350**\n- A performance coach keeps you updated on progress\n\nIt suits students who are struggling and those aiming for 1450 to 1550 or more." },
    { id: 'satformat', ask: 'What is the SAT exam like?', links: ['sat'], next: ['sat', 'freetest', 'act'],
      words: 'sat format long questions sections duration pattern structure digital adaptive like minutes hours', need: 'sat',
      say: "The digital SAT takes **2 hours 14 minutes** and has 98 questions. Scores run from 400 to 1600.\n- **Reading and Writing:** 54 questions in two parts of 32 minutes\n- **Math:** 44 questions in two parts of 35 minutes\n- There is a 10 minute break in between\n\nThe second part of each section gets easier or harder depending on how your child does in the first." },
    { id: 'freetest', ask: 'Is there a free practice test?', links: ['sat', 'act'], next: ['sat', 'act', 'start'],
      words: 'free practice mock test paper quiz sample', need: 'practice mock quiz sample paper',
      say: "Yes. Ascend Now offers a **free SAT practice test** and a **free ACT practice test**. Ask for one on the SAT or ACT page and it is sent to your email. It shows where your child stands today." },
    { id: 'act', at: 'act', ask: 'How do you help with the ACT?', links: ['act'], next: ['freetest', 'results', 'price'],
      words: 'act', say: "Your child gets one-to-one online ACT lessons, full timed practice exams and a study plan based on a first test.\n- On average students improve by **4 to 6 points** in 2 to 4 months\n- 80% of students score over **32 out of 36**\n\nTutors cover every section, including the optional Writing section." },
    { id: 'ib', at: 'ib', ask: 'Which IB subjects do you teach?', links: ['ib', 'faq'], next: ['results', 'tutors', 'start'],
      words: 'ib ibdp diploma baccalaureate ia ias ee tok',
      say: "Ascend Now supports **30+ IB subjects**, including Math AA and AI, the sciences, English, Economics, Business and History. Tutors include IB examiners.\n- Help with IAs, the Extended Essay and TOK too\n- Most students improve by **1.5 to 2 points per subject**\n- 87% of students score 36 or more out of 45" },
    { id: 'igcse', at: 'igcse', ask: 'How do you help with IGCSE?', links: ['igcse'], next: ['results', 'tutors', 'start'],
      words: 'igcse gcse', say: "Ascend Now teaches **20+ IGCSE subjects** one to one, including Math, Physics, Chemistry, Biology, English, Economics and Computer Science.\n- Most students improve by **at least one full grade**\n- Lessons include mock exams, past papers and help with coursework\n- Many tutors are former examiners" },
    { id: 'ap', at: 'ap', ask: 'How do you help with AP?', links: ['ap'], next: ['results', 'admissions', 'start'],
      words: 'ap', say: "Ascend Now offers one-to-one AP tuition in 20+ subjects, including Calculus, Biology, Chemistry, Physics, English and Psychology.\n- Students average **4.1 out of 5**\n- Most improve by 1 to 2 points\n- Lessons include full mock exams and help with schoolwork" },
    { id: 'choose', at: 'exam', ask: 'Which course is right for my child?', links: ['tutoring', 'admissions', 'extra'], next: ['ib', 'sat', 'admissions'],
      words: 'which course right choose suitable best recommend courses programs program services offer age year years old',
      say: "It depends on your child's age and school. As a quick guide:\n- **Age 11 to 18:** IB (MYP and Diploma)\n- **Age 13 to 16:** IGCSE\n- **Age 15 to 18:** AP\n- **Age 16 to 18:** SAT or ACT, for university entry\n- **Age 13 to 18:** university planning\n\nTell me the age and school course and I can say more. An advisor can also recommend a plan in a free consultation." },
    { id: 'subjects', at: 'exam', ask: 'Can you help with one subject?', links: ['tutoring', 'igcse', 'ib'], next: ['choose', 'tutors', 'start'],
      words: 'math maths mathematics physics chemistry biology science sciences english economics history geography business computer psychology subject subjects one weak struggling behind poor failing marks grades grade',
      say: "Yes. Ascend Now teaches single subjects one to one, such as Math, Physics, Chemistry, Biology, English, Economics and History. Lessons follow your child's school course: **IB, IGCSE or AP**.\n\nWhich course does your child follow? I can find the right page for you." },
    { id: 'price', ask: 'How much does it cost?', links: ['contact'], next: ['start', 'choose', 'freetest'],
      words: 'cost price prices pricing fee fees charge charges expensive afford pay payment rate rates', not: 'acceptance registration scholarship fafsa',
      say: "Ascend Now doesn't list prices on its website, because each plan is made for the student. An advisor will confirm the price in a **free consultation**, before you decide anything." },
    { id: 'start', ask: 'How do we get started?', links: ['contact'], next: ['price', 'choose', 'tutors'],
      words: 'start started begin join enrol enroll sign register book consultation contact call email speak talk advisor',
      say: "Book a **free consultation**. An advisor will ask about your child's level and goals, then suggest a plan and a matching tutor. You can use the form on this page or the contact page." },
    { id: 'admissions', at: 'uni', ask: 'Can you help with university applications?', links: ['admissions', 'uk'], next: ['extra', 'sat', 'start'],
      words: 'university universities college colleges admission admissions application applications ivy counselling counseling essay',
      say: "Yes. Counselors work with students aged 13 to 18, from early planning to the final application.\n- A personal plan of projects and activities\n- Help with application essays (age 17 to 18)\n- SAT and ACT lessons\n- Help with internships, research papers and passion projects\n\nThere is separate support for UK universities." },
    { id: 'uk', at: 'uk', ask: 'Do you help with UK universities?', links: ['uk', 'admissions'], next: ['admissions', 'extra', 'start'],
      words: 'uk ucas oxford cambridge oxbridge london england britain university universities admission admissions apply applying application', need: 'uk ucas oxford cambridge oxbridge london england britain',
      say: "Yes. Counselors help with choosing a course, the personal statement, references, entrance tests and interviews for UK universities, including Oxford and Cambridge.\n\nFor most UK courses your child needs A-levels, the IB or an equal qualification, and predicted grades from school." },
    { id: 'extra', at: 'profile', ask: 'What is profile building?', links: ['extra'], next: ['admissions', 'start'],
      words: 'profile extracurricular activities activity business entrepreneurship podcast app coding book publish publishing internship passion project finance investing',
      say: "Profile building turns what your child enjoys into something universities notice. Children can:\n- Start a business or charity (age 11 to 18)\n- Write and publish a book (age 8 to 18)\n- Make a podcast, app or game (age 11 to 18)\n- Learn investing and personal finance (age 13 to 18)\n\nThere are 20+ programs in all." },
    { id: 'tutors', ask: 'Who are the tutors?', links: ['team', 'tutoring'], next: ['progress', 'start'],
      words: 'tutor tutors teacher teachers examiner examiners qualified qualification experience team staff who', need: 'tutor tutors teacher teachers examiner examiners staff team coaches',
      say: "Ascend Now has **150+ senior tutors, examiners and coaches**. Many are IB and IGCSE examiners or experienced school teachers. Your child is matched with a tutor by subject, needs and goals." },
    { id: 'online', ask: 'Are lessons online?', links: ['faq', 'tutoring'], next: ['tutors', 'progress', 'start'],
      words: 'online person flexible schedule timing timings timezone zoom', need: 'online person flexible schedule timing timings timezone zoom',
      say: "Yes. All lessons and counseling sessions are **online and one to one**, and times are arranged around your child's schedule." },
    { id: 'progress', ask: 'How will I know my child is improving?', links: ['tutoring'], next: ['results', 'start'],
      words: 'progress track tracking updates update report reports improving informed', need: 'progress track tracking updates update report reports improving informed',
      say: "Every student has a **performance coach** who sets goals, follows their scores and works with the tutor. You get an update after lessons and regular progress reports." },
    { id: 'hello', at: 'home', words: 'hi hello hey morning afternoon evening namaste', only: true, next: ['choose', 'sat', 'results'], links: [],
      say: "Hello! I'm Uppy. Ask me about a course, an exam, results or university applications, and I'll find it for you." },
    { id: 'thanks', words: 'thanks thank thankyou great ok okay bye', only: true, next: ['start', 'results'], links: [],
      say: "You're welcome! Ask me anything else, any time." },
    { id: 'you', words: 'uppy robot bot human real', only: true, next: ['choose', 'results', 'start'], links: [],
      say: "I'm Uppy, Ascend Now's helper. I'm a computer program, not a person. I look through Ascend Now's website so you don't have to. For personal advice, an advisor can help." },
  ];
  topics.forEach(t => { t.set = new Set(t.words.split(' ')); t.needs = t.need && t.need.split(' '); t.nots = (t.not || '').split(' ').filter(Boolean); });
  const byId = Object.fromEntries(topics.map(t => [t.id, t]));
  const SMALL = new Set("see look find today really good best a an and are as at be by can could d did do does for from get give go had has have he her his how i if in into is it its ll m me more much my of on or our please re s she should show so some t tell than that the their them there these they this to us ve was we what when where which who why will with would you your about want know need child kid kids children son daughter student students help".split(' '));
  const COURSE = new Set(['ib', 'igcse', 'ap']);
  const SUBJECT = /^(maths?|mathematics|calculus|physics|chemistry|biology|english|economics|history|geography|business|psychology|computer|science|literature|language)$/;
  const words = s => String(s).toLowerCase().replace(/[’']/g, '').match(/[a-z0-9]+/g) || [];

  /* The topics a question is about, best first. `sure` means the prepared answer covers
     the whole question, so "SAT" is sure and "SAT score needed for NYU" is not. */
  function match(q) {
    const all = words(q), key = all.filter(w => !SMALL.has(w));
    const exact = topics.find(t => t.ask && words(t.ask).join() === all.join());
    if (exact) return [{ t: exact, score: 99, sure: true }];
    const pool = key.length ? key : all;
    return topics.map(t => {
      if (t.only) return { t, score: pool.length <= 3 && pool.length && pool.every(w => t.set.has(w)) ? 9 : 0, sure: true };
      if (t.needs && !t.needs.some(w => all.includes(w)) || t.nots.some(w => all.includes(w))) return { t, score: 0 };
      const n = new Set(key.filter(w => t.set.has(w))).size + (key.includes(t.id) ? 1 : 0);
      const extra = key.filter(w => !t.set.has(w) && !/^(\d+|ascend|now|tuition|tutoring|lessons?|class|classes|course|courses|coaching|prep|preparation|exams?|examinations?|test|tests|information|info|details|weak|struggling|learn|support|work|works|any|all)$/.test(w));
      const rest = COURSE.has(t.id) ? extra.filter(w => !SUBJECT.test(w)) : extra;
      return { t, score: n + (rest.length < extra.length ? 1 : 0), sure: n > 0 && !rest.length, part: rest.length < extra.length };
    }).filter(m => m.score > 0).sort((a, b) => !!b.sure - !!a.sure || b.score - a.score);
  }

  /* The guide: what a parent can tap through in the chat window. `go` opens another card,
     `groups` are links to pages (`small` ones sit side by side), `asks` are questions Uppy
     answers in the chat, `also` are related cards. */
  const X = C + 'extracurricular-activities/', E = S + '/college-counseling/', B = S + '/online-tutoring/', W = S + '/showcase/', Y = S + '/case-studies/';
  const US = S + '/college-admission-counselling/us-universities/', UK = S + '/college-admissions-counselling/uk-universities/';
  const small = (title, base, list) => ({ title, small: true, links: list.map(([n, u]) => [n, base + u + '/']) });
  const STORIES = { ib: [["Darren's IB story", Y + 'ib-dp-tutoring/'], ["Thylane's IB story", Y + 'thylane-ib-dp-tutoring/']], test: ['SAT and ACT success stories', T + 'sat-tuition/sat-success-stories/'],
    igcse: ['IGCSE success stories', T + 'igcse-tuition/igcse-program-success-stories/'], ap: ['AP success stories', T + 'ap-tuition/ap-program-success-stories/'] };
  const VERSUS = ['US or UK: which suits your child?', S + '/guides/us-universities-vs-uk-universities/'];
  const map = {
    home: { title: 'What are you looking for?', go: ['exam', 'uni', 'profile', 'results'], asks: ['choose', 'price'] },

    exam: { up: 'home', name: 'Exams', title: 'Prepare for an exam', hint: 'IB, IGCSE, AP, SAT and ACT', go: ['ib', 'igcse', 'ap', 'sat', 'act'], asks: ['choose', 'subjects'],
      groups: [{ title: 'Compare', links: [['IB, IGCSE, GCSE and A-levels', S + '/guides/gcse-vs-igcse-vs-a-level-vs-ib/'], ['SAT or ACT', B + 'sat-act/sat-vs-act/']] }] },
    ib: { up: 'exam', title: 'IB', hint: 'Middle Years and Diploma, age 11 to 18', fact: '**87%** of students score 36 or more out of 45.', asks: ['ib'], also: ['results', 'sat', 'uni'],
      groups: [{ title: 'Lessons', links: [L.ib] },
        small('By subject', T + 'ib-tuition/', [['Math', 'ib-math-tuition'], ['Math AA', 'ib-math-aa-tuition'], ['Biology', 'ib-biology-tuition'], ['Chemistry', 'chemistry'], ['English', 'ib-english-tuition'], ['History', 'ib-history-tuition'], ['Psychology', 'psycology-sl-hl-syllabus-study-guide'], ['Language A', 'ib-language-a-tuition'], ['Sports science', 'ib-sports-and-health-science-tuition'], ['World religions', 'world-religions-sl-syllabus-study-guide']]),
        { title: 'Results', links: STORIES.ib },
        { title: 'Good to know', links: [['Choosing IB subjects', B + 'ib-dp-tutoring/ib-subject-choices/'], ['Math AI or Math AA', B + 'ib-dp-tutoring/math-ai-vs-aa-which-is-for-me/'], ['How IB grades work', B + 'ib-dp-tutoring/ib-grading-system-explained/'], ['The Extended Essay', B + 'ib-dp-tutoring/ib-extended-essay/']] }] },
    igcse: { up: 'exam', title: 'IGCSE', hint: 'Age 13 to 16', fact: 'Most students improve by **at least one full grade**.', asks: ['igcse'], also: ['ib', 'results', 'profile'],
      groups: [{ title: 'Lessons', links: [L.igcse] },
        small('By subject', T + 'igcse-tuition/igcse-', [['Math', 'math-tuition'], ['Biology', 'biology-tuition'], ['Chemistry', 'chemistry-tuition'], ['Physics', 'physics-tuition'], ['English', 'english-tuition'], ['Computer science', 'computer-science-tuition'], ['History', 'history-tuition'], ['Geography', 'geography-tuition']]),
        { title: 'Results', links: [STORIES.igcse] },
        { title: 'Good to know', links: [['Choosing IGCSE subjects', B + 'igcse-tutoring/igcse-subjects/'], ['How to study for IGCSE', B + 'igcse-tutoring/igcse-exams-guide/']] }] },
    ap: { up: 'exam', title: 'AP', hint: 'Age 15 to 18', fact: 'Students average **4.1 out of 5**.', asks: ['ap'], also: ['sat', 'us', 'results'],
      groups: [{ title: 'Lessons', links: [L.ap] },
        small('By subject', T + 'ap-tuition/ap-', [['Calculus AB', 'calculus-ab-tuition'], ['Calculus BC', 'calculus-bc-tuition'], ['Biology', 'biology-tuition'], ['Chemistry', 'chemistry-tuition'], ['Physics', 'physics-tuition'], ['English', 'english-tuition'], ['Psychology', 'psychology-tuition'], ['World history', 'world-history-tuition']]),
        { title: 'Results', links: [STORIES.ap] },
        { title: 'Good to know', links: [['What to expect in the exam', B + 'ap-tutoring/what-to-expect-in-ap-exam/'], ['Digital or paper exam', B + 'ap-tutoring/digital-vs-paper-ap-exams-whats-changing-and-what-it-means-for-students/']] }] },
    sat: { up: 'exam', title: 'SAT', hint: 'For university entry, age 16 to 18', fact: '**80%** of students score over 1350.', asks: ['satformat', 'freetest'], also: ['act', 'us', 'results'],
      groups: [{ title: 'Lessons', links: [L.sat] }, { title: 'Results', links: [STORIES.test] },
        { title: 'Good to know', links: [['SAT or ACT', B + 'sat-act/sat-vs-act/'], ['Exam fees and registration', B + 'sat-act/sat-fees-and-registration/'], ['SAT tips', B + 'sat-act/sat-hacks-tip-and-tricks/']] }] },
    act: { up: 'exam', title: 'ACT', hint: 'For university entry, age 16 to 18', fact: '**80%** of students score over 32 out of 36.', asks: ['act', 'freetest'], also: ['sat', 'us', 'results'],
      groups: [{ title: 'Lessons', links: [L.act] }, { title: 'Results', links: [["Kate's ACT story", Y + 'kate-sat-act-tutoring-success/']] },
        { title: 'Good to know', links: [['SAT or ACT', B + 'sat-act/sat-vs-act/'], ['ACT test dates, 2026 to 2027', B + 'sat-act/act-test-date2026-2027-and-beyond/'], ['Digital or paper ACT', B + 'sat-act/digital-act-vs-paper-act/']] }] },

    uni: { up: 'home', name: 'University', title: 'Get into university', hint: 'US, UK, essays and planning', go: ['us', 'uk', 'essays', 'offers'], asks: ['admissions'],
      groups: [{ title: 'Plan ahead', links: [['College counseling', C], ['University planning', C + 'university-prep/'], VERSUS] }] },
    us: { up: 'uni', title: 'US universities', hint: 'How to apply, and each university', also: ['essays', 'sat', 'uk'], asks: ['admissions'],
      groups: [{ title: 'Applying', links: [['US admissions guide', C + 'us-colleges/'], ['Top US universities', C + 'top-us-universities/']] },
        small('Entry requirements', US, [['Berkeley', 'university-of-california-berkeley'], ['Boston', 'boston-university'], ['Brown', 'brown-university'], ['Caltech', 'caltech'], ['Carnegie Mellon', 'carnegie-mellon-university'], ['Chicago', 'university-of-chicago'], ['Columbia', 'columbia-university'], ['Cornell', 'cornell'], ['Dartmouth', 'dartmouth-college'], ['Duke', 'duke-university'], ['Emory', 'emory-university'], ['Georgia Tech', 'georgia-institute-of-technology'], ['Harvard', 'harvard-university'], ['Johns Hopkins', 'johns-hopkins-university'], ['Michigan', 'university-of-michigan'], ['Michigan State', 'michigan-state-university-msu'], ['MIT', 'massachusetts-institute-of-technology-mit'], ['New York', 'new-york-university'], ['Northwestern', 'northwestern-university'], ['Ohio State', 'ohio-state-university'], ['Pennsylvania', 'university-of-pennsylvania'], ['Princeton', 'princeton-university'], ['Stanford', 'stanford-university'], ['Yale', 'yale-university']])] },
    uk: { up: 'uni', title: 'UK universities', hint: 'How to apply, and each university', also: ['ib', 'us', 'offers'], asks: ['uk'],
      groups: [{ title: 'Applying', links: [['UK admissions guide', C + 'admission-counselling-uk-universities/'], ['Entrance exams', S + '/guides/your-guide-to-uk-universities-entrance-exams/'], ['Top UK universities', C + 'top-uk-universities/']] },
        small('Entry requirements', UK, [['Cambridge', 'university-of-cambridge'], ['Imperial College', 'imperial-college-london-icl'], ["King's College", 'kings-college-london-kcl'], ['Oxford', 'university-of-oxford'], ['St Andrews', 'university-of-st-andrews']])] },
    essays: { up: 'uni', title: 'Application essays', hint: 'Common App, supplemental and samples', also: ['us', 'uk', 'research'],
      groups: [{ title: 'Help with writing', links: [['Essay guidance', E + 'essay-writing-guidance-from-the-best-in-the-world/'], ['Common App essay', E + 'common-app-essay/'], ['Supplemental essays', E + 'nail-the-supplemental-essays-for-your-dream-college/']] }, { title: 'Examples', links: [['Sample essays', C + 'university-prep/sample-essays/']] }] },
    offers: { up: 'uni', title: 'University success stories', hint: 'Students and where they got in', also: ['scores', 'us', 'profile'],
      groups: [{ title: 'Read how they did it', links: [['Boston College', Y + 'boston-college/'], ['Babson College', Y + 'babson/'], ['Brown University', Y + 'brown-university/'], ['New York University', Y + 'new-york-university/'], ['Northwestern University', Y + 'norhtwestern/']] }] },

    profile: { up: 'home', name: 'Profile', title: 'Build a student profile', hint: 'Business, books, apps, research', go: ['business', 'book', 'podcast', 'app', 'money', 'research', 'internship', 'passion'], asks: ['extra'] },
    business: { up: 'profile', title: 'Start a business', hint: 'Age 11 to 18', also: ['money', 'passion'], groups: [{ title: 'The program', links: [['Student entrepreneurship', X + 'entrepreneurship/']] }, { title: 'Results', links: [['Success stories', X + 'entrepreneurship/entrepreneurship-success-stories/'], ['Businesses students built', W + 'entrepreneurship/']] }] },
    book: { up: 'profile', title: 'Publish a book', hint: 'Age 8 to 18', also: ['podcast', 'research'], groups: [{ title: 'The program', links: [['Writing and publishing', X + 'book-publishing-for-kids/']] }, { title: 'Results', links: [['Success stories', X + 'book-publishing-for-kids/book-publishing-success-stories/'], ['Books and articles by students', W + 'books-and-articles/']] }] },
    podcast: { up: 'profile', title: 'Make a podcast', hint: 'Age 11 to 18', also: ['book', 'app'], groups: [{ title: 'The program', links: [['Podcast creation', X + 'kids-podcast/']] }, { title: 'Results', links: [['Success stories', X + 'kids-podcast/podcasting-success-stories/']] }] },
    app: { up: 'profile', title: 'Build an app or game', hint: 'Age 11 to 18', also: ['business', 'podcast'], groups: [{ title: 'The program', links: [['Coding with Python', X + 'build-an-app/']] }, { title: 'Results', links: [['Success stories', X + 'build-an-app/app-and-game-development-success-stories/']] }] },
    money: { up: 'profile', title: 'Learn investing', hint: 'Age 13 to 18', also: ['business', 'internship'], groups: [{ title: 'The program', links: [['Investing and finance', X + 'investing-and-finance-program-for-kids/']] }, { title: 'Results', links: [["Kieren's story", Y + 'investing-finance/'], ["Jeremy's story", Y + 'jeremy-investing-finance/']] }] },
    research: { up: 'profile', title: 'Publish research', hint: 'Grades 8 to 12', also: ['essays', 'internship'], groups: [{ title: 'The program', links: [['Research papers', E + 'publish-your-own-research-paper/']] }, { title: 'Results', links: [['Success stories', S + '/research-publishing-success-stories/'], ['Papers by students', W + 'student-research/']] }] },
    internship: { up: 'profile', title: 'Get an internship', hint: 'Grades 10 to 12', also: ['research', 'uni'], groups: [{ title: 'The program', links: [['Internship support', E + 'networking-internship-acquisition-support/']] }, { title: 'Results', links: [['Success stories', S + '/internship-acquisition-success-stories/']] }, { title: 'Good to know', links: [['Guide to internships', S + '/university-prep/ultimate-guide-to-internships-for-high-school-students/']] }] },
    passion: { up: 'profile', title: 'Passion project', hint: 'Grades 8 to 12', also: ['business', 'uni'], groups: [{ title: 'The program', links: [['Passion projects', E + 'passion-project-development/']] }, { title: 'Results', links: [['Success stories', S + '/passion-project-success-stories/'], ['Projects by students', W + 'other-projects/']] }] },

    results: { up: 'home', name: 'Results', title: 'See results', hint: 'Scores, offers and student work', go: ['scores', 'offers', 'work'], asks: ['results', 'progress'] },
    scores: { up: 'results', title: 'Exam results', hint: 'IB, IGCSE, AP, SAT and ACT', also: ['offers', 'exam'], asks: ['results'],
      groups: [{ title: 'Read their stories', links: [...STORIES.ib, STORIES.igcse, STORIES.ap, STORIES.test] }] },
    work: { up: 'results', title: 'Student work', hint: 'Businesses, books, papers, projects', also: ['profile', 'offers'],
      groups: [{ title: 'See what they made', links: [['Businesses', W + 'entrepreneurship/'], ['Books and articles', W + 'books-and-articles/'], ['Research papers', W + 'student-research/'], ['Other projects', W + 'other-projects/']] }] },
  };
  const question = id => byId[id].ask;
  const links = t => t.links.map(k => ({ title: L[k][0], url: L[k][1] }));
  const next = t => t.next.map(id => byId[id].ask);
  const MISS = "I couldn't find that on Ascend Now's website. An advisor can answer it for you, or you can try asking in a different way.";
  return { topics, match, links, next, map, question, MISS, advisor: { title: L.contact[0], url: L.contact[1] } };
});
