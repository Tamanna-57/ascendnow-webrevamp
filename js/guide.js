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
    { id: 'results', ask: 'What results do your students get?', links: ['ib', 'sat', 'igcse'], next: ['sat', 'admissions', 'progress'],
      words: 'results result success successful scores score improvement improve improved proof marks outcomes achievements',
      say: "These are the results Ascend Now shares on its website:\n- **IB:** 87% of students score 36 or more out of 45\n- **SAT:** 80% score over 1350\n- **ACT:** 80% score over 32 out of 36\n- **AP:** students average 4.1 out of 5\n- **IGCSE:** 85% got an A or better in at least 2 subjects" },
    { id: 'sat', ask: 'How do you help with the SAT?', links: ['sat', 'stories'], next: ['satformat', 'freetest', 'price'],
      words: 'sat', say: "Your child gets one-to-one online SAT lessons with a tutor, full practice tests and a study plan made for them.\n- Most students improve by **150 to 250 points** on average\n- 80% of students score over **1350**\n- A performance coach keeps you updated on progress\n\nIt suits students who are struggling and those aiming for 1450 to 1550 or more." },
    { id: 'satformat', ask: 'What is the SAT exam like?', links: ['sat'], next: ['sat', 'freetest', 'act'],
      words: 'sat format long questions sections duration pattern structure digital adaptive like minutes hours', need: 'sat',
      say: "The digital SAT takes **2 hours 14 minutes** and has 98 questions. Scores run from 400 to 1600.\n- **Reading and Writing:** 54 questions in two parts of 32 minutes\n- **Math:** 44 questions in two parts of 35 minutes\n- There is a 10 minute break in between\n\nThe second part of each section gets easier or harder depending on how your child does in the first." },
    { id: 'freetest', ask: 'Is there a free practice test?', links: ['sat', 'act'], next: ['sat', 'act', 'start'],
      words: 'free practice mock test paper quiz sample', need: 'practice mock quiz sample paper',
      say: "Yes. Ascend Now offers a **free SAT practice test** and a **free ACT practice test**. Ask for one on the SAT or ACT page and it is sent to your email. It shows where your child stands today." },
    { id: 'act', ask: 'How do you help with the ACT?', links: ['act'], next: ['freetest', 'results', 'price'],
      words: 'act', say: "Your child gets one-to-one online ACT lessons, full timed practice exams and a study plan based on a first test.\n- On average students improve by **4 to 6 points** in 2 to 4 months\n- 80% of students score over **32 out of 36**\n\nTutors cover every section, including the optional Writing section." },
    { id: 'ib', ask: 'Which IB subjects do you teach?', links: ['ib', 'faq'], next: ['results', 'tutors', 'start'],
      words: 'ib ibdp diploma baccalaureate ia ias ee tok',
      say: "Ascend Now supports **30+ IB subjects**, including Math AA and AI, the sciences, English, Economics, Business and History. Tutors include IB examiners.\n- Help with IAs, the Extended Essay and TOK too\n- Most students improve by **1.5 to 2 points per subject**\n- 87% of students score 36 or more out of 45" },
    { id: 'igcse', ask: 'How do you help with IGCSE?', links: ['igcse'], next: ['results', 'tutors', 'start'],
      words: 'igcse gcse', say: "Ascend Now teaches **20+ IGCSE subjects** one to one, including Math, Physics, Chemistry, Biology, English, Economics and Computer Science.\n- Most students improve by **at least one full grade**\n- Lessons include mock exams, past papers and help with coursework\n- Many tutors are former examiners" },
    { id: 'ap', ask: 'How do you help with AP?', links: ['ap'], next: ['results', 'admissions', 'start'],
      words: 'ap', say: "Ascend Now offers one-to-one AP tuition in 20+ subjects, including Calculus, Biology, Chemistry, Physics, English and Psychology.\n- Students average **4.1 out of 5**\n- Most improve by 1 to 2 points\n- Lessons include full mock exams and help with schoolwork" },
    { id: 'choose', ask: 'Which course is right for my child?', links: ['tutoring', 'admissions', 'extra'], next: ['ib', 'sat', 'admissions'],
      words: 'which course right choose suitable best recommend courses programs program services offer age year years old',
      say: "It depends on your child's age and school. As a quick guide:\n- **Age 11 to 18:** IB (MYP and Diploma)\n- **Age 13 to 16:** IGCSE\n- **Age 15 to 18:** AP\n- **Age 16 to 18:** SAT or ACT, for university entry\n- **Age 13 to 18:** university planning\n\nTell me the age and school course and I can say more. An advisor can also recommend a plan in a free consultation." },
    { id: 'subjects', ask: 'Can you help with one subject?', links: ['tutoring', 'igcse', 'ib'], next: ['choose', 'tutors', 'start'],
      words: 'math maths mathematics physics chemistry biology science sciences english economics history geography business computer psychology subject subjects one weak struggling behind poor failing marks grades grade',
      say: "Yes. Ascend Now teaches single subjects one to one, such as Math, Physics, Chemistry, Biology, English, Economics and History. Lessons follow your child's school course: **IB, IGCSE or AP**.\n\nWhich course does your child follow? I can find the right page for you." },
    { id: 'price', ask: 'How much does it cost?', links: ['contact'], next: ['start', 'choose', 'freetest'],
      words: 'cost price prices pricing fee fees charge charges expensive afford pay payment rate rates', not: 'acceptance registration scholarship fafsa',
      say: "Ascend Now doesn't list prices on its website, because each plan is made for the student. An advisor will confirm the price in a **free consultation**, before you decide anything." },
    { id: 'start', ask: 'How do we get started?', links: ['contact'], next: ['price', 'choose', 'tutors'],
      words: 'start started begin join enrol enroll sign register book consultation contact call email speak talk advisor',
      say: "Book a **free consultation**. An advisor will ask about your child's level and goals, then suggest a plan and a matching tutor. You can use the form on this page or the contact page." },
    { id: 'admissions', ask: 'Can you help with university applications?', links: ['admissions', 'uk'], next: ['extra', 'sat', 'start'],
      words: 'university universities college colleges admission admissions application applications ivy counselling counseling essay',
      say: "Yes. Counselors work with students aged 13 to 18, from early planning to the final application.\n- A personal plan of projects and activities\n- Help with application essays (age 17 to 18)\n- SAT and ACT lessons\n- Help with internships, research papers and passion projects\n\nThere is separate support for UK universities." },
    { id: 'uk', ask: 'Do you help with UK universities?', links: ['uk', 'admissions'], next: ['admissions', 'extra', 'start'],
      words: 'uk ucas oxford cambridge oxbridge london england britain university universities admission admissions apply applying application', need: 'uk ucas oxford cambridge oxbridge london england britain',
      say: "Yes. Counselors help with choosing a course, the personal statement, references, entrance tests and interviews for UK universities, including Oxford and Cambridge.\n\nFor most UK courses your child needs A-levels, the IB or an equal qualification, and predicted grades from school." },
    { id: 'extra', ask: 'What is profile building?', links: ['extra'], next: ['admissions', 'start'],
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
    { id: 'hello', words: 'hi hello hey morning afternoon evening namaste', only: true, next: ['choose', 'sat', 'results'], links: [],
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
  const links = t => t.links.map(k => ({ title: L[k][0], url: L[k][1] }));
  const next = t => t.next.map(id => byId[id].ask);
  const MISS = "I couldn't find that on Ascend Now's website. An advisor can answer it for you, or you can try asking in a different way.";
  const START = ['sat', 'results', 'choose', 'admissions', 'price'].map(id => byId[id].ask);
  return { topics, match, links, next, MISS, START, advisor: { title: L.contact[0], url: L.contact[1] } };
});
