# Data Plan

## Context provenance
- Verbatim request + parent clarification: पहला ChatGPT लिंक (https://chatgpt.com/s/t_6b36eda0012c819184bb90e8443ff5df) मुख्य आधार; browser.open से लिंक का पाठ नहीं मिला (केवल 'Check out this chat'), इसलिए parent द्वारा निकाली गई feature सूची ही स्रोत है — Public Website के 10 हिस्से, चार अलग श्रेणी पेज, Owner Panel, Admission CRM pipeline, AI Coaching Assistant, QR system, packages Starter ₹1,999 / Growth ₹3,999 / Advanced custom, recurring खर्च अलग, Student Portal भविष्य का module, face attendance/RFID/ERP/live class/app/exam engine दायरे से बाहर।
- उपयोगकर्ता: 'apne mn se tum en charo category ke liye ek coaching ka example aur unka pura content taiyar kro jisme unki faculty aur sb kuch ho kewal nam na likha hokar unko photo aur unka vedio jisme vo parichay de' — इसलिए चार उदाहरण कोचिंग का पूरा डेमो content (स्पष्ट 'डेमो' लेबल सहित) seed होगा; असली परिणाम/placement दावे नहीं बनाए जाएँगे।
- उपयोगकर्ता: 'text ke pichhe jo white background hai ese remove kr do... photo hi na lgakar motion bhi lekar aao' और 'koi motion nahi hai bs slide lgi hai' — असली motion अनिवार्य: animated hero, parallax, scroll reveal, counters, marquee, page transitions।
- प्रतियोगी जाँच (parent conversation में दर्ज): Quantumtech Digital, Codelith Lab, Kleap, Justeach — live demo, enquiry, admin panel, WhatsApp, batch/fee/attendance सुविधाएँ; EDURISE का अंतर live demo + AI + QR + CRM एक साथ।

## Tested sources
### Image search (faculty/classroom/lab photos)
**Used by**: build-time assets under client/src/assets, imported by client
**Test command**: `/opt/hatch/bin/image-search "Indian teacher portrait classroom smiling" --max-results 5` (+ students coaching, computer lab queries)
**Sample output**: usable simple media_urls e.g. https://vilms.in/assets/photo-classroom.jpg (UPSC classroom), https://amm-india.org/wp-content/uploads/2021/05/DSC4997-1024x576.jpg (computer training), https://test-shikshagraha.shikshalokam.org/wp-content/themes/twentytwentythree-child/images/1.-Hero-Image.jpg (teacher in classroom); shutterstock results rejected (watermark/stock page, no direct image).
**Processing**: हर चुनी तस्वीर curl preflight (cross-origin referer, content-type + magic check, size check) के बाद ही assets में copy; faculty डेमो व्यक्ति हैं इसलिए तस्वीरें generic teacher portraits होंगी और हर जगह 'डेमो faculty' स्पष्ट लिखा होगा। Faculty intro video = playable animated intro player (photo motion + timed captions + transcript + play/pause/progress), असली व्यक्ति का झूठा video दावा नहीं।

## Long-term data behavior
- **Refresh policy**: कोई बाहरी live data नहीं; content DB से आता है, owner panel से बदलता है।
- **Growth**: enquiries/demo bookings उपयोगकर्ता-जनित rows; courses/faculty/batches/results/notices owner द्वारा संपादन योग्य; डेमो seed केवल खाली DB में एक बार (post-submit action, idempotent, owner edits overwrite नहीं करता)।
- **Ordering**: courses/faculty category + sort order; enquiries newest first; CRM pipeline status क्रम।
- **Time semantics**: enquiry/demo timestamps viewer-local; batch timings text के रूप में (डेमो)।
- **Access**: public — website देखना, enquiry/demo submit, AI assistant; owner-only (ctx.viewer.isOwner server-side check) — CRM data, owner panel mutations, export।

## Rejected approaches
- **Tried**: ChatGPT shared links browser.open से पढ़ना
  **Why rejected**: केवल 'Check out this chat' मिला; parent की निकाली feature सूची उपयोग हुई।
- **Tried**: हर faculty के लिए AI-generated photoreal video
  **Why rejected**: डेमो व्यक्तियों का झूठा असली video दावा होगा; animated intro player + transcript ईमानदार और playable है।

## Update (Admin fix + premium + Batch Finder + voice + language)
- Admin Panel: mobile पर स्पष्ट Admin बटन, safe storage (sandboxed iframe में localStorage throw से crash रोकना), पुराना session अपने-आप साफ़, password दिखाना/छिपाना, Space मालिक के लिए डेमो password एक-टैप भरना। चारों श्रेणियों के login server action से जाँचे गए; गलत password अस्वीकृत।
- Quality photos: image-search से नई hero तस्वीरें — JEE science lab (https://gs.hkbu.edu.hk/f/frontpage_banner/66/3840p1532/landing_banner.jpg, 3840px), Skill computer lab (https://www.teachtoearn.in/wp-content/uploads/2026/08/teachtoearn-inline-cf3d3b3a.jpg), Govt library (https://library.lmu.edu/media/lmulibrary/images/2016-Redesign_VisionMission.jpg); preflight के बाद assets में copy व resize।
- Hero video: इन्हीं quality photos से बना 13.5s, 960x540, ~1.2MB mp4 (crossfade + pan), poster fallback के साथ।
- QR पूरी तरह हटाया; जगह 1-मिनट Batch Finder + animated Digital Demo Pass + Student Digital ID + Achievement Card (बिना QR), source CRM में दर्ज।
- AI assistant voice mic (SpeechRecognition hi-IN/en-IN, waveform, अनुमति/समर्थन न हो तो स्पष्ट संदेश + text विकल्प) और जवाब आवाज़ में (speechSynthesis, बंद/चालू विकल्प)।
- भाषा: हिंदी/English बटन, चुनी भाषा याद रहती है; UI labels दोनों भाषाओं में; DB content translateSite action से चुनी भाषा में (inference, content-hash cache, नाम/संक्षेप अपरिवर्तित), Admin Panel में असली data।
- Text कम व छोटा, आकार बड़ा; premium 3D icons (layered gradient, highlight, shadow, tilt/float)।

## Update (शुद्ध हिंदी / शुद्ध English)
- उपयोगकर्ता निर्देश: "English Hindi rakho agr english me kre to sb english agr hindi me kre to sb hindi" + जाँच में ticker/notices में English शब्द मिले ("Certificate वितरण समारोह" आदि)।
- देर से होने वाला inference अनुवाद (translateSite) हटाया। अब `client/src/i18n.ts` में notices/ticker समेत सारे डेमो डेटा की हिंदी और English जोड़ी अलग-अलग रखी है; भाषा चुनते ही तुरंत उसी भाषा में दिखता है, पेज खुलते ही सही भाषा।
- हिंदी मोड में केवल नाम/संक्षेप (EDURISE, JEE, NEET, SSC, CBSE आदि) Latin में; बाकी सब देवनागरी। English मोड में कोई देवनागरी नहीं। मालिक का लिखा नया पाठ शब्द-कोश + लिप्यंतरण से उसी भाषा में दिखता है।
- डेमो seed शुद्ध हिंदी में; पुराने मिश्रित seed मान भी जोड़ी-तालिका से शुद्ध रूप में दिखते हैं (मालिक के बदलाव नहीं छुए जाते)।
- Admin panel पहली बार: स्पष्ट छोटा निर्देश दोनों भाषाओं में कि पासवर्ड तय न होने से पैनल नहीं खुल रहा, अपना मज़बूत पासवर्ड (≥8 अक्षर) तय करें, हर श्रेणी का अलग पैनल/पासवर्ड।

## Update (डेमो PIN + text और छोटा)
- उपयोगकर्ता निर्देश: "admin panal lock na kro koi pin lga do bs vhi likh do kyuki ye demo hai fainal me sb change krenge" + "Text ko aur decrease kro"।
- डेमो चरण में चारों श्रेणियों के अलग admin panel एक ही PIN 1234 से खुलते हैं; PIN श्रेणी-चयन, lock screen (छूकर भरने सहित) और Settings में दोनों भाषाओं में साफ़ लिखा है, साथ में नोट कि अंतिम संस्करण में असली पासवर्ड लगेगा। अपना password तय करने की रुकावट हटाई; गलत PIN पर छोटा संदेश। Server में DEMO_PIN अलग रखा है और असली password संरचना (hash/session/requireOwner) कायम है, ताकि final में PIN हटाकर प्रति-श्रेणी password लगाया जा सके।
- Text आकार theme scale में और घटाया (body 14px, heading अनुपात कायम), दोनों भाषाओं व सभी हिस्सों में।

## Update (voice fix + functions row में)
- शिकायत: voice नहीं चल रही थी; हर पेज के functions इधर-उधर थे।
- कारण: faculty आवाज़ default बंद थी; assistant आवाज़ बिना सही भाषा-voice चुने async चलती थी (कई फ़ोनों पर हिंदी voice नहीं होती); mic हर अधूरे शब्द पर सवाल भेज देता था।
- Fix: 12 शिक्षकों के परिचय की हिंदी+English recorded आवाज़ (bundled speech tool, `client/src/assets/fac-*-hi/en.mp3`) default चालू, caption audio समय से sync; script owner panel से बदल जाए तो device voice। AI सहायक की नमस्ते भी recorded (`assistant-hi/en.mp3`), हर जवाब पर "सुनें" बटन, जवाब सही भाषा-voice चुनकर वाक्य-वाक्य बोला जाता है, mic केवल पूरा (final) सवाल भेजता है, अनुमति न मिले तो छोटा संदेश।
- Rows: home/category/finder/packages/assistant के बटन, कार्ड, menu बराबर आकार की grid rows में (मोबाइल पर भी), कार्ड बराबर ऊँचाई, बटन नीचे aligned।

## Update (voice/rows/text/theme/real environment/डेमो मूल्य)
- Voice: faculty परिचय + assistant नमस्ते + तैयार सवालों के जवाब recorded audio (bundled speech tool, assets/*.mp3), default चालू; mic केवल final सवाल भेजता है; जवाब सही भाषा-voice से, हर जवाब पर "सुनें" बटन।
- Functions हर पेज पर बराबर grid rows में; sticky menu पतली 2 rows; text minimum छोटा; faculty photo crop चेहरा पूरा।
- चारों श्रेणियों की अलग premium theme (Board हरा उजला, JEE-NEET गहरा नीला, Govt मैरून-सोना, Skill बैंगनी tech) + असली classroom/lab/library photos बड़े।
- Package मूल्य "डेमो मूल्य / Demo Price" लिखकर (Starter ₹1,999, Growth ₹3,999), नोट: final मूल्य बातचीत के बाद; AI assistant भी यही कहता है।
