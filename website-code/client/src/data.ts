import heroHome from "./assets/hero-home.jpg";
import heroBoard from "./assets/hero-board.jpg";
import heroJee from "./assets/hero-jee.jpg";
import heroGovt from "./assets/hero-govt.jpg";
import heroSkill from "./assets/hero-skill.jpg";
import galleryCampus from "./assets/gallery-campus.jpg";
import galleryCoding from "./assets/gallery-coding.jpg";
import galleryLibrary from "./assets/gallery-library.jpg";
import galleryMaths from "./assets/gallery-maths.jpg";
import galleryLab from "./assets/gallery-lab.jpg";
import facBoard1 from "./assets/fac-board-1.jpg";
import facBoard2 from "./assets/fac-board-2.jpg";
import facBoard3 from "./assets/fac-board-3.jpg";
import facJee1 from "./assets/fac-jee-1.jpg";
import facJee2 from "./assets/fac-jee-2.jpg";
import facJee3 from "./assets/fac-jee-3.jpg";
import facGovt1 from "./assets/fac-govt-1.jpg";
import facGovt2 from "./assets/fac-govt-2.jpg";
import facGovt3 from "./assets/fac-govt-3.jpg";
import facSkill1 from "./assets/fac-skill-1.jpg";
import facSkill2 from "./assets/fac-skill-2.jpg";
import facSkill3 from "./assets/fac-skill-3.jpg";
import heroVideo from "./assets/hero-video.mp4";
import audFacBoard1Hi from "./assets/fac-board-1-hi.mp3";
import audFacBoard1En from "./assets/fac-board-1-en.mp3";
import audFacBoard2Hi from "./assets/fac-board-2-hi.mp3";
import audFacBoard2En from "./assets/fac-board-2-en.mp3";
import audFacBoard3Hi from "./assets/fac-board-3-hi.mp3";
import audFacBoard3En from "./assets/fac-board-3-en.mp3";
import audFacJee1Hi from "./assets/fac-jee-1-hi.mp3";
import audFacJee1En from "./assets/fac-jee-1-en.mp3";
import audFacJee2Hi from "./assets/fac-jee-2-hi.mp3";
import audFacJee2En from "./assets/fac-jee-2-en.mp3";
import audFacJee3Hi from "./assets/fac-jee-3-hi.mp3";
import audFacJee3En from "./assets/fac-jee-3-en.mp3";
import audFacGovt1Hi from "./assets/fac-govt-1-hi.mp3";
import audFacGovt1En from "./assets/fac-govt-1-en.mp3";
import audFacGovt2Hi from "./assets/fac-govt-2-hi.mp3";
import audFacGovt2En from "./assets/fac-govt-2-en.mp3";
import audFacGovt3Hi from "./assets/fac-govt-3-hi.mp3";
import audFacGovt3En from "./assets/fac-govt-3-en.mp3";
import audFacSkill1Hi from "./assets/fac-skill-1-hi.mp3";
import audFacSkill1En from "./assets/fac-skill-1-en.mp3";
import audFacSkill2Hi from "./assets/fac-skill-2-hi.mp3";
import audFacSkill2En from "./assets/fac-skill-2-en.mp3";
import audFacSkill3Hi from "./assets/fac-skill-3-hi.mp3";
import audFacSkill3En from "./assets/fac-skill-3-en.mp3";
import assistantHi from "./assets/assistant-hi.mp3";
import assistantEn from "./assets/assistant-en.mp3";

import audQaFeeHi from "./assets/qa-fee-hi.mp3";
import audQaFeeEn from "./assets/qa-fee-en.mp3";
import audQaNeetHi from "./assets/qa-neet-hi.mp3";
import audQaNeetEn from "./assets/qa-neet-en.mp3";
import audQaSscHi from "./assets/qa-ssc-hi.mp3";
import audQaSscEn from "./assets/qa-ssc-en.mp3";
import audQaComputerHi from "./assets/qa-computer-hi.mp3";
import audQaComputerEn from "./assets/qa-computer-en.mp3";
import audQaDemoHi from "./assets/qa-demo-hi.mp3";
import audQaDemoEn from "./assets/qa-demo-en.mp3";

/* तैयार सवालों के recorded जवाब — हर फ़ोन पर आवाज़ पक्की */
export const SUGGESTION_QA = [
  { key: "qa-fee", category: "board", courseTitle: "कक्षा 10 बोर्ड फाउंडेशन", answerHi: "कक्षा 10 बोर्ड फाउंडेशन का डेमो शुल्क अठारह हज़ार रुपये है, तीन किस्तों में। इसमें गणित, विज्ञान, अंग्रेज़ी, सामाजिक विज्ञान और हिंदी पढ़ाए जाते हैं। आप डेमो क्लास बुक करके पहले क्लास देख सकते हैं।", answerEn: "The demo fee for the Class 10 Board Foundation is eighteen thousand rupees, in three instalments. It covers Maths, Science, English, Social Science and Hindi. You can book a demo class to see the class first.", audioHi: audQaFeeHi, audioEn: audQaFeeEn },
  { key: "qa-neet", category: "jee-neet", courseTitle: "NEET-UG (कक्षा 12 + ड्रॉपर)", answerHi: "NEET ड्रॉपर रैंक बैच सुबह छह बजे से दोपहर बारह बजे तक चलता है, सोमवार से शनिवार। इसमें भौतिकी, रसायन और जीवविज्ञान पढ़ाए जाते हैं। डेमो क्लास बुक करके आप बैच का माहौल देख सकते हैं।", answerEn: "The NEET Dropper Rank Batch runs from six in the morning to twelve noon, Monday to Saturday. It covers Physics, Chemistry and Biology. Book a demo class to experience the batch.", audioHi: audQaNeetHi, audioEn: audQaNeetEn },
  { key: "qa-ssc", category: "govt", courseTitle: "SSC CGL + CHSL संपूर्ण", answerHi: "SSC की तैयारी के लिए SSC CGL और CHSL संपूर्ण कोर्स है। इसमें गणित, तर्कशक्ति, अंग्रेज़ी और सामान्य ज्ञान पढ़ाए जाते हैं। डेमो शुल्क सोलह हज़ार रुपये है, तीन किस्तों में। सुबह का बैच सात से ग्यारह बजे चलता है।", answerEn: "For SSC preparation there is the SSC CGL plus CHSL Complete course. It covers Maths, Reasoning, English and General Knowledge. The demo fee is sixteen thousand rupees in three instalments. The morning batch runs from seven to eleven.", audioHi: audQaSscHi, audioEn: audQaSscEn },
  { key: "qa-computer", category: "skill", courseTitle: "कंप्यूटर मूलभूत + टैली", answerHi: "कंप्यूटर मूलभूत और टैली कोर्स में कंप्यूटर की बुनियाद, एम एस ऑफ़िस और टैली के साथ जी एस टी सिखाया जाता है। हर छात्र को लैब में अपना सिस्टम मिलता है। डेमो शुल्क बारह हज़ार रुपये है।", answerEn: "In the Computer Basics plus Tally course you learn computer fundamentals, MS Office, and Tally with GST. Every student gets their own system in the lab. The demo fee is twelve thousand rupees.", audioHi: audQaComputerHi, audioEn: audQaComputerEn },
  { key: "qa-demo", category: "board", courseTitle: "", answerHi: "डेमो क्लास बुक करना आसान है। नीचे दिए डेमो बुक करें बटन को दबाइए, अपना नाम, मोबाइल नंबर, कोर्स और पसंद का समय भरकर भेज दीजिए। संस्थान आपसे संपर्क करेगा।", answerEn: "Booking a demo class is easy. Tap the Book Demo button below, fill in your name, mobile number, course and preferred time, and send it. The institute will contact you.", audioHi: audQaDemoHi, audioEn: audQaDemoEn },
];

export const ASSISTANT_AUDIO = { hi: assistantHi, en: assistantEn };

/* शिक्षक परिचय की recorded आवाज़ — script बदल जाए तो player device voice पर जाता है */
export const FACULTY_AUDIO: Record<string, { hi: string; en: string; scriptHi: string; scriptEn: string }> = {
  "fac-board-1": { hi: audFacBoard1Hi, en: audFacBoard1En, scriptHi: "नमस्ते, मैं कविता शर्मा। मैं कक्षा 9 से 12 तक गणित पढ़ाती हूँ। मेरी क्लास में हर अध्याय पहले अवधारणा, फिर बोर्ड पैटर्न के सवाल — ताकि परीक्षा में कोई सवाल नया न लगे। आइए, एक डेमो क्लास में बैठकर खुद देखिए।", scriptEn: "Hello, I am Kavita Sharma. I teach Maths from Class 9 to 12. In my class, every chapter starts with the concept, then board-pattern questions — so no question feels new in the exam. Come, sit in a demo class and see for yourself." },
  "fac-board-2": { hi: audFacBoard2Hi, en: audFacBoard2En, scriptHi: "नमस्ते, मैं राहुल वर्मा। विज्ञान को मैं रटने का विषय नहीं, समझने का विषय बनाता हूँ — छोटे प्रयोग और रोज़ के उदाहरणों के साथ। बोर्ड की तैयारी यहीं से मज़बूत होती है।", scriptEn: "Hello, I am Rahul Verma. I make Science a subject to understand, not to memorise — with small experiments and everyday examples. Board preparation becomes strong from here." },
  "fac-board-3": { hi: audFacBoard3Hi, en: audFacBoard3En, scriptHi: "नमस्ते, मैं मीना गुप्ता। अंग्रेज़ी में अंक व्याकरण से नहीं, प्रस्तुति से आते हैं — मैं आपको वही सिखाती हूँ: कैसे लिखें कि परीक्षक पूरे अंक दे।", scriptEn: "Hello, I am Meena Gupta. In English, marks come not from grammar but from presentation — I teach you exactly that: how to write so the examiner gives full marks." },
  "fac-jee-1": { hi: audFacJee1Hi, en: audFacJee1En, scriptHi: "नमस्ते, मैं अरविंद मिश्रा, भौतिकी शिक्षक। JEE और NEET में भौतिकी का खेल अवधारणा + अभ्यास का है। मेरी क्लास में हर विषय के बाद रोज़ अभ्यास और हर रविवार टेस्ट — यही रैंक का रास्ता है।", scriptEn: "Hello, I am Arvind Mishra, Physics faculty. In JEE and NEET, Physics is a game of concept + practice. In my class, daily practice after every topic and a test every Sunday — that is the road to a rank." },
  "fac-jee-2": { hi: audFacJee2Hi, en: audFacJee2En, scriptHi: "नमस्ते, मैं स्नेहा पाटिल। NEET जीवविज्ञान में NCERT की हर पंक्ति सवाल बनती है। मैं आपको वही पंक्ति-दर-पंक्ति पढ़ना और आरेख से याद करना सिखाती हूँ।", scriptEn: "Hello, I am Sneha Patil. In NEET Biology, every line of NCERT becomes a question. I teach you to read it line by line and remember through diagrams." },
  "fac-jee-3": { hi: audFacJee3Hi, en: audFacJee3En, scriptHi: "नमस्ते, मैं विक्रम सिंह। रसायन के तीनों हिस्से — भौतिक, कार्बनिक, अकार्बनिक — मैं अभिक्रिया की प्रक्रिया समझाकर पढ़ाता हूँ, रटाकर नहीं।", scriptEn: "Hello, I am Vikram Singh. I teach all three parts of Chemistry — Physical, Organic, Inorganic — by explaining the reaction mechanism, not by rote." },
  "fac-govt-1": { hi: audFacGovt1Hi, en: audFacGovt1En, scriptHi: "नमस्ते, मैं हरिशंकर यादव। सरकारी परीक्षा में गणित का मतलब है गति के साथ सटीकता। मेरे शॉर्टकट तरीकों और रोज़ के मॉक टेस्ट से यही दोनों बनते हैं।", scriptEn: "Hello, I am Harishankar Yadav. In government exams, Maths means speed with accuracy. My shortcut methods and daily mock tests build both." },
  "fac-govt-2": { hi: audFacGovt2Hi, en: audFacGovt2En, scriptHi: "नमस्ते, मैं अंजली तिवारी। अंग्रेज़ी और समसामयिकी — दो ऐसे विषय जो हर परीक्षा में अंक दिलाते हैं। मेरी क्लास में रोज़ की खबर, परीक्षा के सवाल में बदलती है।", scriptEn: "Hello, I am Anjali Tiwari. English and current affairs — two subjects that bring marks in every exam. In my class, daily news turns into exam questions." },
  "fac-govt-3": { hi: audFacGovt3Hi, en: audFacGovt3En, scriptHi: "नमस्ते, मैं राजेश कुमार। UPSC और PCS की तैयारी किताबों की संख्या से नहीं, सही दिशा से होती है। मैं आपको वही दिशा और उत्तर लेखन की कला सिखाता हूँ।", scriptEn: "Hello, I am Rajesh Kumar. UPSC and PCS preparation depends not on the number of books, but on the right direction. I teach you that direction and the art of answer writing." },
  "fac-skill-1": { hi: audFacSkill1Hi, en: audFacSkill1En, scriptHi: "नमस्ते, मैं अमित चौहान। हमारे लैब में हर छात्र को अपना सिस्टम मिलता है — कंप्यूटर किताब से नहीं, करके सीखा जाता है। टैली और GST के साथ आप नौकरी-तैयार बनते हैं।", scriptEn: "Hello, I am Amit Chauhan. In our lab every student gets their own system — computer is learned by doing, not from a book. With Tally and GST you become job-ready." },
  "fac-skill-2": { hi: audFacSkill2Hi, en: audFacSkill2En, scriptHi: "नमस्ते, मैं प्रिया नायर। अंग्रेज़ी बोलना व्याकरण रटने से नहीं आता — रोज़ बोलने से आता है। मेरी क्लास में पहले दिन से आप अंग्रेज़ी में बात करेंगे।", scriptEn: "Hello, I am Priya Nair. Speaking English does not come from memorising grammar — it comes from speaking daily. In my class you will speak in English from day one." },
  "fac-skill-3": { hi: audFacSkill3Hi, en: audFacSkill3En, scriptHi: "नमस्ते, मैं संजय मेहता। कोडिंग में सिद्धांत कम, प्रोजेक्ट ज़्यादा। इस कोर्स के अंत में आपकी अपनी लाइव वेबसाइट होगी — यही आपका सबसे बड़ा प्रमाणपत्र है।", scriptEn: "Hello, I am Sanjay Mehta. In coding, less theory, more projects. At the end of this course you will have your own live website — that is your biggest certificate." },
};

export const HERO_VIDEO: string = heroVideo;

export const IMAGES: Record<string, string> = {
  "hero-home": heroHome, "hero-board": heroBoard, "hero-jee": heroJee,
  "hero-govt": heroGovt, "hero-skill": heroSkill,
  "gallery-campus": galleryCampus, "gallery-coding": galleryCoding,
  "gallery-library": galleryLibrary, "gallery-maths": galleryMaths, "gallery-lab": galleryLab,
  "fac-board-1": facBoard1, "fac-board-2": facBoard2, "fac-board-3": facBoard3,
  "fac-jee-1": facJee1, "fac-jee-2": facJee2, "fac-jee-3": facJee3,
  "fac-govt-1": facGovt1, "fac-govt-2": facGovt2, "fac-govt-3": facGovt3,
  "fac-skill-1": facSkill1, "fac-skill-2": facSkill2, "fac-skill-3": facSkill3,
};
export const IMAGE_KEYS = Object.keys(IMAGES);
export const FACULTY_PHOTO_KEYS = IMAGE_KEYS.filter((k) => k.startsWith("fac-"));

export type CategorySlug = "board" | "jee-neet" | "govt" | "skill";
export type Lang = "hi" | "en";

export interface CategoryMeta {
  slug: CategorySlug;
  nameHi: string;
  nameEn: string;
  shortHi: string;
  shortEn: string;
  accent: string;
  hero: string;
  // श्रेणी-अनुसार owner panel options
  groupLabelName: string;
  groupOptions: string[];
  materialKinds: string[];
  noticeKinds: string[];
  courseExtraHint: string;
  facilitiesDefault: string;
  ticker: string[];
  // हर श्रेणी का अपना अलग पेज — अपनी slide, thought, content hub और material पहचान
  materialTitleHi: string;
  materialTitleEn: string;
  focusTitleHi: string;
  focusTitleEn: string;
  focusAreas: { title: string; titleEn: string; text: string; textEn: string; image: string }[];
  pathTitleHi: string;
  pathTitleEn: string;
  pathSteps: string[];
  pathStepsEn: string[];
  slideCaptions: string[];
  slideCaptionsEn: string[];
}

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: "board",
    nameHi: "बोर्ड / स्कूल फाउंडेशन",
    nameEn: "Board / School Foundation",
    shortHi: "कक्षा 1–12 • CBSE/ICSE/UP बोर्ड",
    shortEn: "Class 1–12 • CBSE/ICSE/UP Board",
    accent: "#0e9f6e",
    hero: "hero-board",
    groupLabelName: "कक्षा + बोर्ड",
    groupOptions: ["कक्षा 1–5", "कक्षा 6–8", "कक्षा 9", "कक्षा 10", "कक्षा 11", "कक्षा 12", "CBSE", "ICSE", "UP बोर्ड", "राज्य बोर्ड"],
    materialKinds: ["अध्याय सामग्री", "सैंपल पेपर", "बोर्ड पैटर्न", "नोट्स", "पिछले वर्ष के पेपर", "टेस्ट"],
    noticeKinds: ["प्रवेश", "टेस्ट", "परिणाम", "छुट्टी", "अभिभावक बैठक", "सूचना"],
    courseExtraHint: "कक्षा, बोर्ड, विषय और अध्याय-अनुसार सामग्री के अनुसार लिखें",
    facilitiesDefault: "अध्याय-अनुसार नोट्स, बोर्ड सैंपल पेपर, साप्ताहिक टेस्ट, अभिभावक रिपोर्ट, संदेह क्लास, छोटा बैच",
    ticker: ["कक्षा 10 प्री-बोर्ड टेस्ट सीरीज़", "नया सत्र प्रवेश खुला", "अध्याय-अनुसार नोट्स उपलब्ध", "डेमो क्लास मुफ़्त"],
    materialTitleHi: "बोर्ड सामग्री",
    materialTitleEn: "Board Material",
    focusTitleHi: "बोर्ड वालों के लिए",
    focusTitleEn: "For Board Students",
    focusAreas: [
      { title: "कक्षा अनुसार पढ़ाई", titleEn: "Class-wise Study", text: "कक्षा 1–12, हर कक्षा का अलग बैच।", textEn: "Class 1–12, a separate batch per class.", image: "hero-board" },
      { title: "बोर्ड पैटर्न सामग्री", titleEn: "Board Pattern Material", text: "नोट्स, सैंपल पेपर, उत्तर अभ्यास।", textEn: "Notes, sample papers, answer practice.", image: "gallery-maths" },
      { title: "अभिभावक रिपोर्ट", titleEn: "Parent Report", text: "हर टेस्ट के बाद प्रगति रिपोर्ट।", textEn: "Progress report after every test.", image: "gallery-campus" },
      { title: "CBSE • ICSE • UP बोर्ड", titleEn: "CBSE • ICSE • UP Board", text: "हर बोर्ड के पैटर्न अनुसार तैयारी।", textEn: "Preparation as per each board's pattern.", image: "gallery-library" },
    ],
    pathTitleHi: "बोर्ड में अच्छे अंक का रास्ता",
    pathTitleEn: "The road to good board marks",
    pathSteps: ["अवधारणा समझो", "अध्याय नोट्स से दोहराव", "सैंपल पेपर अभ्यास", "प्री-बोर्ड टेस्ट", "उत्तर प्रस्तुति सुधारो", "बोर्ड परीक्षा"],
    pathStepsEn: ["Understand concepts", "Revise chapter notes", "Sample paper practice", "Pre-board test", "Improve answer presentation", "Board exam"],
    slideCaptions: ["कक्षा में बोर्ड की तैयारी", "गणित संदेह सत्र — हर सवाल का हल", "समूह अध्ययन और दोहराव"],
    slideCaptionsEn: ["Board preparation in class", "Maths doubt session — every question solved", "Group study and revision"],
  },
  {
    slug: "jee-neet",
    nameHi: "JEE–NEET प्रतियोगी",
    nameEn: "JEE–NEET Competitive",
    shortHi: "JEE • NEET • CUET • ओलंपियाड",
    shortEn: "JEE • NEET • CUET • Olympiad",
    accent: "#3b82f6",
    hero: "hero-jee",
    groupLabelName: "परीक्षा + कक्षा",
    groupOptions: ["JEE मुख्य", "JEE उन्नत", "NEET-UG", "CUET", "NDA", "ओलंपियाड", "NTSE", "कक्षा 11", "कक्षा 12", "ड्रॉपर"],
    materialKinds: ["टेस्ट सीरीज़ / रोज़ अभ्यास", "अध्ययन योजना", "मॉड्यूल", "रैंक विश्लेषण", "पिछले वर्ष के पेपर"],
    noticeKinds: ["टेस्ट सीरीज़", "प्रवेश", "छात्रवृत्ति", "परिणाम", "सेमिनार", "सूचना"],
    courseExtraHint: "परीक्षा, विषय, अध्याय, टेस्ट सीरीज़ और किस्त के अनुसार लिखें",
    facilitiesDefault: "अध्ययन मॉड्यूल + रोज़ अभ्यास, अखिल भारतीय टेस्ट सीरीज़, रैंक विश्लेषण, निजी अध्ययन योजना, संदेह कक्ष, पुस्तकालय",
    ticker: ["अखिल भारतीय टेस्ट सीरीज़ हर रविवार", "ड्रॉपर बैच प्रवेश जारी", "छात्रवृत्ति टेस्ट रविवार", "डेमो क्लास बुक करें"],
    materialTitleHi: "टेस्ट सामग्री",
    materialTitleEn: "Test Material",
    focusTitleHi: "JEE–NEET वालों के लिए",
    focusTitleEn: "For JEE–NEET Students",
    focusAreas: [
      { title: "परीक्षा अनुसार ट्रैक", titleEn: "Exam-wise Track", text: "हर परीक्षा का अलग कोर्स व बैच।", textEn: "A separate course and batch per exam.", image: "hero-jee" },
      { title: "रोज़ का अभ्यास", titleEn: "Daily Practice", text: "रोज़ अभ्यास, अवधारणा पक्की।", textEn: "Daily practice, concepts mastered.", image: "gallery-maths" },
      { title: "अखिल भारतीय टेस्ट सीरीज़", titleEn: "All-India Test Series", text: "रविवार ग्रैंड टेस्ट + रैंक विश्लेषण।", textEn: "Sunday grand test + rank analysis.", image: "gallery-library" },
      { title: "निजी अध्ययन योजना", titleEn: "Personal Study Plan", text: "कमज़ोर अध्याय पर ज़्यादा अभ्यास।", textEn: "Extra practice on weak chapters.", image: "gallery-campus" },
    ],
    pathTitleHi: "रैंक बनने का रास्ता",
    pathTitleEn: "How a rank is built",
    pathSteps: ["NCERT + मॉड्यूल", "रोज़ अभ्यास", "अध्याय टेस्ट", "ग्रैंड टेस्ट + विश्लेषण", "कमज़ोर विषय सुधार", "परीक्षा भवन"],
    pathStepsEn: ["NCERT + Module", "Daily practice", "Chapter test", "Grand test + analysis", "Fix weak topics", "Exam hall"],
    slideCaptions: ["विज्ञान लैब में प्रैक्टिकल समझ", "पुस्तकालय में स्व-अध्ययन", "उन्नत समस्या-समाधान सत्र"],
    slideCaptionsEn: ["Practical learning in science lab", "Self-study in library", "Advanced problem solving session"],
  },
  {
    slug: "govt",
    nameHi: "सरकारी नौकरी",
    nameEn: "Government Job",
    shortHi: "SSC • बैंकिंग • रेलवे • UPSC/PCS • पुलिस",
    shortEn: "SSC • Banking • Railway • UPSC/PCS • Police",
    accent: "#f59e0b",
    hero: "hero-govt",
    groupLabelName: "परीक्षा श्रेणी",
    groupOptions: ["SSC", "बैंकिंग", "रेलवे", "UPSC", "राज्य PCS", "पुलिस", "SSC GD", "शिक्षण", "रक्षा"],
    materialKinds: ["समसामयिकी", "मॉक टेस्ट", "अध्ययन सामग्री", "पिछले वर्ष के पेपर", "भर्ती मार्गदर्शिका"],
    noticeKinds: ["भर्ती", "समसामयिकी", "प्रवेश", "मॉक टेस्ट", "परिणाम", "सूचना"],
    courseExtraHint: "परीक्षा श्रेणी, विषय, मॉक टेस्ट और ऑनलाइन/ऑफ़लाइन बैच के अनुसार लिखें",
    facilitiesDefault: "रोज़ समसामयिकी, रोज़ मॉक टेस्ट, पिछले वर्ष के पेपर, भर्ती सूचनाएँ, ऑनलाइन + ऑफ़लाइन, पुस्तकालय",
    ticker: ["SSC + बैंकिंग नया बैच", "रोज़ समसामयिकी क्लास", "पहला मॉक टेस्ट मुफ़्त (डेमो)", "भर्ती सूचनाएँ"],
    materialTitleHi: "मॉक टेस्ट सामग्री",
    materialTitleEn: "Mock Test Material",
    focusTitleHi: "सरकारी नौकरी वालों के लिए",
    focusTitleEn: "For Govt Job Aspirants",
    focusAreas: [
      { title: "परीक्षा अनुसार तैयारी", titleEn: "Exam-wise Preparation", text: "हर परीक्षा का अलग बैच।", textEn: "A separate batch per exam.", image: "hero-govt" },
      { title: "रोज़ समसामयिकी", titleEn: "Daily Current Affairs", text: "रोज़ की खबर, परीक्षा के सवाल में।", textEn: "Daily news, turned into exam questions.", image: "gallery-library" },
      { title: "रोज़ मॉक टेस्ट", titleEn: "Daily Mock Test", text: "रोज़ गति + सटीकता की जाँच।", textEn: "Daily speed + accuracy check.", image: "gallery-campus" },
      { title: "भर्ती सूचना", titleEn: "Vacancy Updates", text: "नई भर्ती की सूचना, समय पर।", textEn: "New vacancy alerts, on time.", image: "gallery-maths" },
    ],
    pathTitleHi: "चयन तक का रास्ता",
    pathTitleEn: "The road to selection",
    pathSteps: ["पाठ्यक्रम समझो", "विषय अनुसार पढ़ाई", "रोज़ मॉक टेस्ट", "समसामयिकी दोहराव", "पुराने पेपर अभ्यास", "परीक्षा + साक्षात्कार"],
    pathStepsEn: ["Understand syllabus", "Subject-wise study", "Daily mock test", "Current affairs revision", "Previous paper practice", "Exam + Interview"],
    slideCaptions: ["मॉक टेस्ट भवन का माहौल", "समसामयिकी अध्ययन कक्ष", "समूह चर्चा से तैयारी"],
    slideCaptionsEn: ["Mock test hall atmosphere", "Current affairs reading room", "Preparation through group discussion"],
  },
  {
    slug: "skill",
    nameHi: "प्रोफेशनल / कौशल",
    nameEn: "Professional / Skill",
    shortHi: "कंप्यूटर • अंग्रेज़ी • कोडिंग • ITI",
    shortEn: "Computer • English • Coding • ITI",
    accent: "#a78bfa",
    hero: "hero-skill",
    groupLabelName: "कौशल कोर्स",
    groupOptions: ["कंप्यूटर", "अंग्रेज़ी बोलचाल", "कोडिंग", "ITI", "डिजिटल कौशल", "टैली/GST", "डिजिटल मार्केटिंग"],
    materialKinds: ["प्रैक्टिकल प्रशिक्षण", "लैब / आधारभूत सुविधा", "प्रमाणपत्र / प्रोजेक्ट", "अध्ययन सामग्री"],
    noticeKinds: ["प्रवेश", "कार्यक्रम", "प्रमाणपत्र", "कार्यशाला", "सूचना"],
    courseExtraHint: "कौशल, प्रैक्टिकल लैब, प्रमाणपत्र, अवधि और शुल्क के अनुसार लिखें",
    facilitiesDefault: "प्रैक्टिकल लैब प्रशिक्षण, 1 छात्र = 1 सिस्टम, प्रमाणपत्र, प्रोजेक्ट कार्य, साक्षात्कार अभ्यास",
    ticker: ["कंप्यूटर लैब नया बैच", "अंग्रेज़ी बोलचाल शाम बैच", "कोडिंग सप्ताहांत लैब", "डेमो क्लास बुक करें"],
    materialTitleHi: "लैब व प्रोजेक्ट",
    materialTitleEn: "Lab & Project",
    focusTitleHi: "कौशल सीखने वालों के लिए",
    focusTitleEn: "For Skill Learners",
    focusAreas: [
      { title: "कंप्यूटर + टैली लैब", titleEn: "Computer + Tally Lab", text: "1 छात्र = 1 सिस्टम, करके सीखो।", textEn: "1 student = 1 system, learn by doing.", image: "hero-skill" },
      { title: "अंग्रेज़ी बोलने का अभ्यास", titleEn: "English Speaking Practice", text: "पहले दिन से बोलना शुरू।", textEn: "Start speaking from day one.", image: "gallery-campus" },
      { title: "कोडिंग व लाइव प्रोजेक्ट", titleEn: "Coding & Live Project", text: "अपनी पहली लाइव वेबसाइट बनाओ।", textEn: "Build your first live website.", image: "gallery-coding" },
      { title: "प्रमाणपत्र व नौकरी तैयारी", titleEn: "Certificate & Job Preparation", text: "प्रमाणपत्र + साक्षात्कार अभ्यास।", textEn: "Certificate + interview practice.", image: "gallery-lab" },
    ],
    pathTitleHi: "कौशल से नौकरी तक का रास्ता",
    pathTitleEn: "From skill to job",
    pathSteps: ["लैब में प्रैक्टिकल", "रोज़ अभ्यास", "प्रोजेक्ट बनाओ", "प्रमाणपत्र लो", "साक्षात्कार अभ्यास", "नौकरी के लिए तैयार"],
    pathStepsEn: ["Practical in lab", "Daily practice", "Build a project", "Get certificate", "Interview practice", "Ready for job"],
    slideCaptions: ["कंप्यूटर लैब में प्रैक्टिकल प्रशिक्षण", "कोडिंग करते हुए सीखना", "लैब में हाथ से काम सीखना"],
    slideCaptionsEn: ["Practical training in computer lab", "Learning by coding", "Hands-on learning in lab"],
  },
];

/* हर श्रेणी की अपनी premium theme — रंग, माहौल, पहचान */
export interface CatTheme {
  bg: string; bg2: string; surface: string; border: string; glow: string;
  moodHi: string; moodEn: string;
}
export const CAT_THEMES: Record<CategorySlug, CatTheme> = {
  // Board: उजला, भरोसेमंद, स्कूल जैसा
  board: { bg: "#053b2e", bg2: "#04231c", surface: "#0a5240", border: "rgba(52,211,153,0.35)", glow: "rgba(16,185,129,0.45)", moodHi: "उजला • भरोसेमंद", moodEn: "Bright • Trusted" },
  // JEE-NEET: गहरा, तेज़, लक्ष्य-केंद्रित
  "jee-neet": { bg: "#050b2e", bg2: "#02041a", surface: "#0d1b5c", border: "rgba(96,165,250,0.4)", glow: "rgba(59,130,246,0.55)", moodHi: "गहरा • लक्ष्य-केंद्रित", moodEn: "Deep • Goal-focused" },
  // Govt: गंभीर, आधिकारिक, सम्मानजनक (मैरून-सोना)
  govt: { bg: "#2e0a12", bg2: "#1a050a", surface: "#4a1220", border: "rgba(245,158,11,0.4)", glow: "rgba(245,158,11,0.45)", moodHi: "गंभीर • आधिकारिक", moodEn: "Formal • Official" },
  // Skill: आधुनिक tech, ऊर्जा भरा (बैंगनी-गुलाबी)
  skill: { bg: "#1d0533", bg2: "#10021f", surface: "#34105e", border: "rgba(192,132,252,0.4)", glow: "rgba(168,85,247,0.55)", moodHi: "आधुनिक • तकनीकी ऊर्जा", moodEn: "Modern • Tech energy" },
};

export const catMeta = (slug: string): CategoryMeta =>
  CATEGORIES.find((c) => c.slug === slug) ?? (CATEGORIES[0] as CategoryMeta);

export const CRM_STATUSES = [
  "New Enquiry", "Contacted", "Counselling Scheduled", "Demo Booked",
  "Follow-up Pending", "Admitted", "Not Interested",
];
export const DEMO_STATUSES = ["Booked", "Confirmed", "Attended", "No Show", "Converted to Admission", "Cancelled"];
export const SOURCES = ["Website", "Batch Finder", "Batch Finder — Digital Demo Pass", "Referral", "Walk-in", "Phone", "AI Assistant", "AI Voice Assistant"];

export const t = {
  hi: {
    home: "होम", categories: "श्रेणियाँ", packages: "पैकेज", finder: "बैच खोजें", owner: "एडमिन",
    courses: "कोर्स", faculty: "शिक्षक", results: "परिणाम",
    batches: "बैच", material: "सामग्री", notices: "सूचनाएँ",
    gallery: "गैलरी", about: "परिचय", contact: "संपर्क",
    bookDemo: "डेमो बुक करें", enquire: "पूछताछ", askAi: "AI सहायक",
    demoLabel: "डेमो", viewPage: "पेज देखें", fee: "शुल्क", duration: "अवधि",
    subjects: "विषय", mode: "तरीका", instalment: "किस्त", introVideo: "परिचय वीडियो",
    facilities: "सुविधाएँ", back: "वापस", send: "भेजें", name: "नाम", phone: "मोबाइल",
    selectCourse: "कोर्स", source: "स्रोत", date: "तारीख़", time: "समय",
  },
  en: {
    home: "Home", categories: "Categories", packages: "Packages", finder: "Batch Finder", owner: "Admin",
    courses: "Courses", faculty: "Faculty", results: "Results",
    batches: "Batches", material: "Material", notices: "Notices",
    gallery: "Gallery", about: "About", contact: "Contact",
    bookDemo: "Book Demo", enquire: "Enquiry", askAi: "AI Assistant",
    demoLabel: "Demo", viewPage: "View Page", fee: "Fee", duration: "Duration",
    subjects: "Subjects", mode: "Mode", instalment: "Instalment", introVideo: "Intro Video",
    facilities: "Facilities", back: "Back", send: "Send", name: "Name", phone: "Mobile",
    selectCourse: "Course", source: "Source", date: "Date", time: "Time",
  },
} as const;

export const catName = (c: CategoryMeta, lang: Lang) => (lang === "hi" ? c.nameHi : c.nameEn);
export const catShort = (c: CategoryMeta, lang: Lang) => (lang === "hi" ? c.shortHi : c.shortEn);
