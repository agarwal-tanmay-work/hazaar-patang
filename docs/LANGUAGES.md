# Language check

Written by `npm run languages`. Prism read every line of every language file and answered two questions about each:
would a native speaker say it this way, and does it do the same job as the English? This is a second opinion from a model.
It is not a native speaker, and it judges puns and slang harshly.

| Language | Lines | Sounds natural | Same sense | Doubtful |
| --- | --- | --- | --- | --- |
| हिन्दी | 339 | 97% | 81% | 20 |
| मराठी | 346 | 88% | 82% | 36 |
| ગુજરાતી | 343 | 85% | 85% | 37 |
| বাংলা | 344 | 86% | 85% | 30 |
| தமிழ் | 341 | 78% | 83% | 46 |
| తెలుగు | 343 | 83% | 86% | 36 |
| ಕನ್ನಡ | 345 | 84% | 87% | 27 |
| മലയാളം | 341 | 85% | 83% | 30 |
| ਪੰਜਾਬੀ | 341 | 88% | 84% | 29 |
| ଓଡ଼ିଆ | 345 | 82% | 81% | 36 |

A line is doubtful when Prism gives either answer less than 0.35.

## हिन्दी

| Line | Text | English | Natural | Same sense |
| --- | --- | --- | --- | --- |
| ui.howBody.3 | किसी दिन की योजना उसकी संभावना उतनी ही बदलती है जितनी “अगर यह हुआ, तो यह करना है” वाली योजनाओं के 94 परीक्षणों में मिली। | A plan for a day shifts its odds by the size researchers found across 94 tests of “if this happens, I will do that” plans. | 0.34 | 0.13 |
| days.trip.caller | मौसी | Mausi | 0.84 | 0.13 |
| quick.rounds.1.0 | बाद में मिलते हैं। मेरे लिए बचाकर रखना। | I’ll come after. Keep some for me. | 0.92 | 0.15 |
| ui.restart | शुरू से | Start again | 0.84 | 0.17 |
| ui.typeOff | सर्वम की चाबी के बिना आपकी अपनी कहानी सिर्फ़ अंग्रेज़ी या हिन्दी में पढ़ी जा सकती है। | Without a Sarvam key, your own story can only be read in English or Hindi. Riya’s kites fly in every language. | 0.49 | 0.18 |
| ui.mute | आवाज़ बंद | Sound off | 0.73 | 0.19 |
| ui.demo | नमूना। इस कॉपी में सर्वम की चाबी नहीं है, इसलिए आवाज़ें बंद हैं और जवाब सीधे नियमों से परखे जाते हैं। | Sample mode. This copy has no Sarvam key, so voices are silent and answers are judged by simple rules. | 0.58 | 0.21 |
| ui.card | अपनी तस्वीर रखिए | Save my picture | 0.47 | 0.22 |
| ui.title | हज़ार पतंग | Hazaar Patang | 0.64 | 0.23 |
| ui.ringing | फ़ोन आ रहा है | Calling from | 0.80 | 0.24 |
| ui.listening | हम सुन रहे हैं। बात पूरी हो जाए तो छोड़ दीजिए। | Listening. Let go when you are done. | 0.82 | 0.24 |
| days.fever.weak | मुझे पता था। रिमोट इधर ही रखता हूँ। | I knew it. I’ll keep the remote on this side. | 0.92 | 0.26 |
| ui.close | बंद कीजिए | Close | 0.88 | 0.26 |
| ui.brand | हज़ार पतंग | Hazaar Patang | 0.64 | 0.28 |
| ui.months.3 | अप्रै | Apr | 0.29 | 0.35 |
| ui.ownVoiceKept | आपकी रिकॉर्डिंग एक बार इस्तेमाल हुई, रखी नहीं गई। | Your clip was used once and not saved. | 0.72 | 0.29 |
| ui.keptYear | पूरा साल देखिए | See the whole year | 0.83 | 0.30 |
| ui.windTitle | हवा का रुख़ | Check the wind | 0.65 | 0.30 |
| ui.why | बाक़ी कैसे कटीं, देखिए | See what cut the rest | 0.72 | 0.34 |
| ui.ownVoiceAsk | बटन दबाकर यह पढ़िए। इसी से आपकी आवाज़ और आपकी हाँ मिलेगी, सिर्फ़ इस एक संदेश के लिए। | Hold the button and read this aloud. It gives us your voice and your yes, for this one note. | 0.60 | 0.34 |

## मराठी

| Line | Text | English | Natural | Same sense |
| --- | --- | --- | --- | --- |
| ui.mute | आवाज बंद | Sound off | 0.78 | 0.13 |
| ui.title | हज़ार पतंग | Hazaar Patang | 0.62 | 0.14 |
| days.latework.caller | अनिता, तुमची मॅनेजर | Anita, your manager | 0.32 | 0.18 |
| ui.demo | नमुना. या प्रतीत सर्वमची की नाही, म्हणून आवाज बंद आहेत आणि उत्तरं साध्या नियमांनी तपासली जातात. | Sample mode. This copy has no Sarvam key, so voices are silent and answers are judged by simple rules. | 0.18 | 0.20 |
| days.fever.weak | मला माहीत होतं. रिमोट या बाजूला ठेवतो. | I knew it. I’ll keep the remote on this side. | 0.76 | 0.19 |
| quick.rounds.1.0 | नंतर भेटू. माझ्यासाठी थोडं ठेव. | I’ll come after. Keep some for me. | 0.88 | 0.19 |
| ui.brand | हज़ार पतंग | Hazaar Patang | 0.71 | 0.19 |
| ui.keptCall | त्या फोनचा सराव | Practise that call | 0.34 | 0.20 |
| ui.unmute | आवाज चालू | Sound on | 0.80 | 0.21 |
| ui.done | हेच माझं 2027 | That’s my 2027 | 0.61 | 0.22 |
| ui.back | मागे | Back | 0.76 | 0.22 |
| ui.ringing | फोन येत आहे | Calling from | 0.55 | 0.23 |
| days.yearend.caller | तुमचा लॅपटॉप | Your laptop | 0.82 | 0.24 |
| ui.preview | झलक. {date} ला ॲप उघडल्यावर हे दिसेल. | Preview. This is what you see if you open the app on {date}. | 0.81 | 0.24 |
| ui.readIn | या भाषेत वाचा | Read this in | 0.77 | 0.24 |
| days.diwali.weak | अजून एक. आम्ही किती हलक्या असतो. आमची मोजणीच होत नाही. | One more. We’re very thin. We don’t even count. | 0.25 | 0.60 |
| ui.howBody.3 | “असं झालं, तर मी हे करेन” अशा योजनांच्या 94 चाचण्यांमध्ये जेवढा फरक दिसला, तेवढाच फरक इथे एक योजना करते. | A plan for a day shifts its odds by the size researchers found across 94 tests of “if this happens, I will do that” plans. | 0.25 | 0.36 |
| days.holi.lastWeak | मग रंगपंचमीपर्यंत सुट्टीच. पाचच तर दिवस. | The whole weekend, then. Monday is also a little bit Holi. | 0.83 | 0.26 |
| days.wedding2.caller | रोहित, तुमचा भाऊ | Rohit, your cousin | 0.43 | 0.26 |
| ui.skip | थेट डिसेंबर | Skip to December | 0.63 | 0.27 |
| ui.evidenceMonth | तुमच्या नोंदी {month} नंतर थांबतात. आम्ही तेच वापरलं. | Your records go quiet after {month}. We used that. | 0.34 | 0.28 |
| days.wedding.caller | रोहित, तुमचा भाऊ | Rohit, your cousin | 0.28 | 0.42 |
| ui.thinking | विचार चालू आहे: {who} | {who} is thinking | 0.29 | 0.39 |
| days.cricket.lastFirm | उद्या परक्यासारखा नुसता स्कोअर वाचणार? | You’ll read the score tomorrow like a stranger? | 0.29 | 0.75 |
| ui.months.8 | सप्टें | Sep | 0.29 | 0.82 |
| ui.listening | ऐकत आहोत. बोलून झालं की सोडा. | Listening. Let go when you are done. | 0.75 | 0.30 |
| days.rain.caller | पाऊस | The rain | 0.56 | 0.31 |
| ui.noMic | मायक्रोफोन बंद आहे. तुम्ही लिहू शकता. | The microphone is blocked. You can type instead. | 0.78 | 0.31 |
| ui.months.9 | ऑक्टो | Oct | 0.31 | 0.84 |
| ui.savedNone | या वेळी नवा पतंग वाचला नाही. जास्त कापणारा दिवस निवडून पाहा. | No extra kites this time. Try a day that cuts more. | 0.31 | 0.32 |
| days.fever.firm | फक्त हळू चालणार? हळू चालणं म्हणजेसुद्धा सोडून जाणंच. | Only a slow walk? Even a slow walk is a kind of leaving. | 0.31 | 0.61 |
| ui.windFound | नवे झोत: {n}. | New gusts: {n}. | 0.47 | 0.32 |
| days.cricket.caller | तुमचा टीव्ही | Your TV | 0.60 | 0.32 |
| ui.keptForget | माझं वर्ष विसरा | Forget my year | 0.55 | 0.33 |
| ui.card | माझं चित्र जतन करा | Save my picture | 0.77 | 0.33 |
| ui.ownVoiceKept | तुमचं रेकॉर्डिंग एकदाच वापरलं, जतन केलं नाही. | Your clip was used once and not saved. | 0.74 | 0.34 |

## ગુજરાતી

| Line | Text | English | Natural | Same sense |
| --- | --- | --- | --- | --- |
| days.fever.weak | મને ખબર જ હતી. રિમોટ આ બાજુ રાખું છું. | I knew it. I’ll keep the remote on this side. | 0.72 | 0.14 |
| days.wedding.caller | રોહિત, તમારો ભાઈ | Rohit, your cousin | 0.31 | 0.15 |
| ui.evidenceRead | તમારું પાનું વંચાઈ રહ્યું છે | Reading your page | 0.41 | 0.19 |
| ui.card | મારું ચિત્ર સાચવો | Save my picture | 0.77 | 0.19 |
| days.wedding2.caller | રોહિત, તમારો ભાઈ | Rohit, your cousin | 0.35 | 0.19 |
| days.cricket.lastFirm | કાલે અજાણ્યાની જેમ ખાલી સ્કોર વાંચવો છે? | You’ll read the score tomorrow like a stranger? | 0.19 | 0.69 |
| ui.howBody.3 | “આવું થાય, તો હું આ કરીશ” એવી યોજનાઓની 94 કસોટીઓમાં જેટલો ફેર દેખાયો, એટલો જ ફેર અહીં એક યોજના કરે છે. | A plan for a day shifts its odds by the size researchers found across 94 tests of “if this happens, I will do that” plans. | 0.20 | 0.40 |
| ui.ringing | ફોન આવે છે | Calling from | 0.40 | 0.22 |
| ui.back | પાછા | Back | 0.63 | 0.23 |
| ui.micOff | બોલવા માટે આ સર્વર પર સર્વમની કી જોઈએ. લખવાનું ચાલશે. | Speaking needs a Sarvam key on this server. Typing works. | 0.35 | 0.23 |
| ui.title | Hazaar Patang | Hazaar Patang | 0.45 | 0.23 |
| ui.liveWait | સીધી લાઇન જોડાઈ રહી છે | Opening a live line | 0.54 | 0.24 |
| ui.brand | Hazaar Patang | Hazaar Patang | 0.46 | 0.24 |
| days.trip.title | ઉનાળામાં ઘરે | The summer trip home | 0.48 | 0.26 |
| ui.keptForget | મારું વર્ષ ભૂલી જાઓ | Forget my year | 0.26 | 0.29 |
| ui.windCost | આ અઠવાડિયાનો પવન બીજી {n} કાપે છે. એક દિવસ પસંદ કરો અને તૈયારી કરો. | This week’s wind cuts {n} more. Pick a day and plan for it. | 0.26 | 0.74 |
| ui.demo | નમૂનો. આ નકલમાં સર્વમની કી નથી, એટલે અવાજ બંધ છે અને જવાબ સાદા નિયમોથી પારખાય છે. | Sample mode. This copy has no Sarvam key, so voices are silent and answers are judged by simple rules. | 0.26 | 0.28 |
| days.festive.title | તહેવારો શરૂ | The festivals begin | 0.27 | 0.54 |
| ui.readIn | આ ભાષામાં વાંચો | Read this in | 0.63 | 0.27 |
| ui.howBody.4 | દિવસો લખવાનું, ફોન પર બોલવાનું અને તમારા જવાબ પારખવાનું કામ સર્વમના મોડેલ કરે છે. પતંગોની ગણતરી તમારા જ ફોન પર સાદું ગણિત છે, એટલે એક વાતનું આકાશ હંમેશાં સરખું જ રહે છે. | Sarvam’s models write the days, speak the calls and judge your answers. The kites are plain arithmetic on your own phone, so the same story always gives the same sky. | 0.28 | 0.53 |
| ui.ownVoiceAsk | બટન દબાવીને આ મોટેથી વાંચો. એનાથી તમારો અવાજ અને તમારી હા મળે છે, ફક્ત આ એક સંદેશા માટે. | Hold the button and read this aloud. It gives us your voice and your yes, for this one note. | 0.61 | 0.28 |
| days.festive.caller | માસી | Mausi | 0.66 | 0.29 |
| ui.preview | ઝલક. {date} એ ઍપ ખોલો ત્યારે આ દેખાશે. | Preview. This is what you see if you open the app on {date}. | 0.80 | 0.29 |
| ui.keptCall | એ ફોનની પ્રેક્ટિસ | Practise that call | 0.29 | 0.41 |
| ui.typeOff | સર્વમની કી વગર તમારી પોતાની વાત ફક્ત અંગ્રેજી કે હિન્દીમાં વાંચી શકાય છે. રિયાની પતંગો તો ઊડશે જ. | Without a Sarvam key, your own story can only be read in English or Hindi. Riya’s kites fly in every language. | 0.30 | 0.37 |
| ui.months.8 | સપ્ટે | Sep | 0.30 | 0.78 |
| ui.close | બંધ કરો | Close | 0.87 | 0.30 |
| ui.keptGo | બસ, હમણાં જ નીકળવું છે | I’m going now | 0.77 | 0.30 |
| ui.evidenceMonth | તમારી નોંધો {month} પછી અટકે છે. અમે એ જ વાપર્યું. | Your records go quiet after {month}. We used that. | 0.31 | 0.30 |
| ui.liveAsk | વધારે અઘરું: સીધો ફોન, વારા વગર | Harder: a live call, no turns | 0.44 | 0.31 |
| ui.seeAfter | બીજી સવાર જુઓ | See the morning after | 0.76 | 0.31 |
| ui.speakShort | દબાવી રાખો અને બોલો | Hold to speak | 0.74 | 0.32 |
| ui.crisis | આ વાત કસરત કરતાં મોટી લાગે છે. મહેરબાની કરીને હમણાં જ કોઈની સાથે વાત કરો. ટેલી-માનસ મફત છે, દિવસ-રાત: 14416. | This sounds bigger than a workout. Please talk to someone now. Tele-MANAS is free, day and night: 14416. | 0.79 | 0.33 |
| days.cold.weak | જો? હજી અંદર જ છે ને. આપણું કેટલું બને છે. | See? You’re lying down already. We agree on everything. | 0.33 | 0.42 |
| ui.restart | ફરી શરૂઆત | Start again | 0.87 | 0.33 |
| ui.noMic | માઇક બંધ છે. તમે લખી શકો છો. | The microphone is blocked. You can type instead. | 0.78 | 0.34 |
| ui.planBack | જો ચૂકાઈ જાય | If I miss it | 0.57 | 0.34 |

## বাংলা

| Line | Text | English | Natural | Same sense |
| --- | --- | --- | --- | --- |
| ui.demo | নমুনা। এই কপিতে সর্বমের কি নেই, তাই গলার আওয়াজ বন্ধ আর উত্তর বিচার হয় সহজ নিয়মে। | Sample mode. This copy has no Sarvam key, so voices are silent and answers are judged by simple rules. | 0.29 | 0.10 |
| ui.months.0 | জানু | Jan | 0.12 | 0.73 |
| ui.mute | আওয়াজ বন্ধ | Sound off | 0.81 | 0.13 |
| ui.brand | Hazaar Patang | Hazaar Patang | 0.43 | 0.17 |
| ui.liveAsk | আরও কঠিন: সরাসরি ফোন, পালা নেই | Harder: a live call, no turns | 0.38 | 0.20 |
| days.festive.title | পুজো পুজো গন্ধ | The festivals begin | 0.47 | 0.22 |
| ui.typeOff | সর্বমের কি ছাড়া আপনার নিজের গল্প শুধু ইংরেজি বা হিন্দিতে পড়া যায়। রিয়ার ঘুড়ি অবশ্য উড়বে। | Without a Sarvam key, your own story can only be read in English or Hindi. Riya’s kites fly in every language. | 0.25 | 0.63 |
| ui.answer | ধরুন | Answer | 0.26 | 0.41 |
| ui.evidenceMonth | আপনার হিসেব {month}-এর পর চুপ। আমরা সেটাই ধরেছি। | Your records go quiet after {month}. We used that. | 0.26 | 0.52 |
| ui.micOff | বলার জন্য এই সার্ভারে সর্বমের কি লাগবে। লিখলে চলবে। | Speaking needs a Sarvam key on this server. Typing works. | 0.28 | 0.27 |
| ui.liveWait | সরাসরি লাইন জুড়ছে | Opening a live line | 0.58 | 0.28 |
| days.wedding2.lose | ইয়েস! রবিবার অবধি বাইরে। সব রবিবার। | Yes! We are out till Sunday. All the Sundays. | 0.29 | 0.64 |
| days.latework.title | অফিসের লম্বা সপ্তাহ | The late week at work | 0.29 | 0.67 |
| days.diwali.weak | আর একটা। আমরা তো এইটুকু। আমাদের কেউ গোনেও না। | One more. We’re very thin. We don’t even count. | 0.30 | 0.56 |
| ui.ringing | ফোন আসছে | Calling from | 0.52 | 0.30 |
| days.wedding.caller | রোহিত, আপনার দাদা | Rohit, your cousin | 0.30 | 0.47 |
| days.latework.caller | অনিতা, আপনার ম্যানেজার | Anita, your manager | 0.31 | 0.50 |
| ui.evidenceNone | পড়া হল, কিন্তু কাজের কোনো তারিখ পাওয়া গেল না। | Read it, but found no dates we could use. | 0.70 | 0.31 |
| days.fever.open | এই সপ্তাহে কী ভালো সঙ্গ দিলে। আর একটা সপ্তাহ, সাবধানের মার নেই? তোমার জায়গাটা আমি ওভাবেই রেখেছি। | You’ve been so good to me this week. One more week, just to be safe? I’ve kept your shape. | 0.32 | 0.40 |
| ui.lead | এখানকার প্রতিটা ঘুড়ি আপনি, একটা আলাদা 2027-এ। | Every kite up here is you, in a different 2027. | 0.33 | 0.71 |
| ui.card | আমার ছবিটা রাখুন | Save my picture | 0.54 | 0.33 |
| ui.friend | আপনার চেনা একজনের {n}টা ঘুড়ি 2027 পেরিয়ে গেছে। আপনার কটা পারবে? | Someone you know ended 2027 with {n} kites. How many will you keep? | 0.33 | 0.64 |
| ui.cutNow | {n}টা কাটা | {n} cut | 0.33 | 0.67 |
| ui.keptGo | এখনই বেরোচ্ছি | I’m going now | 0.89 | 0.33 |
| days.fever.weak | জানতাম। রিমোটটা এদিকে রাখছি। | I knew it. I’ll keep the remote on this side. | 0.83 | 0.33 |
| ui.ownVoiceYes | এটা আমার নিজের গলা। হ্যাঁ, যেদিন আমার সবচেয়ে বেশি দরকার হবে, সেদিনের জন্য আমারই একটা বার্তায় এটা ব্যবহার করুন। | This is my own voice. Yes, use it for one note to myself, for the day I will need it most. | 0.52 | 0.34 |
| ui.keptForget | আমার বছর ভুলে যান | Forget my year | 0.34 | 0.46 |
| ui.howBody.3 | “এটা হলে, আমি ওটা করব” ধরনের প্ল্যান নিয়ে 94টা পরীক্ষায় যতটা তফাত দেখা গেছে, এখানেও একটা প্ল্যান ঠিক ততটাই তফাত করে। | A plan for a day shifts its odds by the size researchers found across 94 tests of “if this happens, I will do that” plans. | 0.37 | 0.34 |
| ui.quick | চটজলদি উত্তর | Quick answers | 0.71 | 0.34 |
| ui.windCost | এই সপ্তাহের হাওয়া আরও {n}টা কাটে। একটা দিন বেছে তৈরি হন। | This week’s wind cuts {n} more. Pick a day and plan for it. | 0.35 | 0.47 |

## தமிழ்

| Line | Text | English | Natural | Same sense |
| --- | --- | --- | --- | --- |
| ui.thinking | யோசனையில்: {who} | {who} is thinking | 0.14 | 0.30 |
| ui.title | Hazaar Patang | Hazaar Patang | 0.22 | 0.15 |
| ui.keptGo | இப்பவே கிளம்பறேன் | I’m going now | 0.79 | 0.15 |
| ui.micOff | பேச இந்த சர்வரில் சர்வம் கீ வேண்டும். எழுதினால் வேலை செய்யும். | Speaking needs a Sarvam key on this server. Typing works. | 0.20 | 0.17 |
| ui.demo | மாதிரி. இந்தப் பிரதியில் சர்வம் கீ இல்லை, அதனால் குரல்கள் இல்லை, பதில்கள் எளிய விதிகளால் எடைபோடப்படுகின்றன. | Sample mode. This copy has no Sarvam key, so voices are silent and answers are judged by simple rules. | 0.36 | 0.19 |
| ui.cardLine | என் 1,000 பட்டங்களில் இத்தனை 2027-ஐத் தாண்டின | of my 1,000 kites survived 2027 | 0.21 | 0.62 |
| ui.howBody.3 | “இப்படி நடந்தால், நான் அதைச் செய்வேன்” என்ற திட்டங்களை வைத்து நடந்த 94 சோதனைகளில் எவ்வளவு வித்தியாசம் தெரிந்ததோ, இங்கேயும் ஒரு திட்டம் அவ்வளவே மாற்றுகிறது. | A plan for a day shifts its odds by the size researchers found across 94 tests of “if this happens, I will do that” plans. | 0.21 | 0.41 |
| days.heat.weak | நல்லது. என் முன்னாடி படுத்துக்கோ. இன்னும் கிட்ட. | Good. Lie down in front of me. Closer. | 0.61 | 0.21 |
| days.diwali.weak | இன்னும் ஒண்ணு. நாங்க வாயில வெச்சதும் கரைஞ்சிடுவோம். எங்களை யாரும் எண்ணறதே இல்ல. | One more. We’re very thin. We don’t even count. | 0.22 | 0.46 |
| days.diwali.open | ஷ்ஷ். இங்கே. சமையலறைல யாரும் இல்ல. ஷூவை விடு, மூடியை மட்டும் திறந்து பாரு. | Pssst. Over here. The kitchen is empty. Forget the shoes, just open the lid and look. | 0.22 | 0.33 |
| ui.ringing | அழைப்பு வருகிறது | Calling from | 0.44 | 0.22 |
| days.wedding2.caller | ரோஹித், உங்கள் கசின் | Rohit, your cousin | 0.22 | 0.71 |
| days.cricket.lastFirm | நாளைக்கு யாரோ மாதிரி வெறும் ஸ்கோரைப் படிப்பியா? | You’ll read the score tomorrow like a stranger? | 0.23 | 0.47 |
| days.fever.firm | மெதுவா ஒரு நடைதானா? மெதுவா நடக்கறதும் விட்டுட்டுப் போறதுதான். | Only a slow walk? Even a slow walk is a kind of leaving. | 0.25 | 0.54 |
| ui.unmute | ஒலியை இயக்கு | Sound on | 0.77 | 0.26 |
| ui.brand | Hazaar Patang | Hazaar Patang | 0.26 | 0.38 |
| ui.evidenceRead | உங்கள் பக்கம் படிக்கப்படுகிறது | Reading your page | 0.28 | 0.27 |
| days.yearend.lastFirm | என்னை மூடப் போறியா? இவ்வளவு டேப் திறந்திருக்கும்போதா? | You’re closing me? With all these tabs open? | 0.27 | 0.79 |
| days.diwali.lastFirm | மூடியை திரும்ப வெக்கிறியா? மூடியை யாரும் திரும்ப வெக்க மாட்டாங்க. | You’re putting the lid back? Nobody puts the lid back. | 0.27 | 0.69 |
| ui.ownVoiceYes | இது என் சொந்தக் குரல். ஆமாம், எனக்கு மிகவும் தேவைப்படும் நாளுக்காக, எனக்கே அனுப்பும் ஒரு செய்திக்கு இதைப் பயன்படுத்துங்கள். | This is my own voice. Yes, use it for one note to myself, for the day I will need it most. | 0.28 | 0.50 |
| days.wedding2.weak | தெரியும். பேண்ட்காரங்ககிட்ட உன் பேரைச் சொல்லிட்டேன். | Knew it. I already told the band your name. | 0.68 | 0.28 |
| days.latework.title | ஆபீஸில் நீண்ட வாரம் | The late week at work | 0.28 | 0.57 |
| ui.keptNone | இதுவரை ஒரு நாளும் தவறவில்லை. ஒன்று தவறும். டிசம்பரை அடையும் பட்டங்களுக்குச் சுமார் {m} நாள் தவறும். | No missed days so far. One will come. The kites that reach December miss about {m}. | 0.28 | 0.45 |
| ui.howBody.4 | நாட்களை எழுதுவது, போனில் பேசுவது, உங்கள் பதிலை எடைபோடுவது எல்லாம் சர்வம் மாடல்கள். பட்டங்களின் கணக்கு உங்கள் போனிலேயே நடக்கும் எளிய கணிதம், அதனால் ஒரே கதைக்கு எப்போதும் ஒரே வானம். | Sarvam’s models write the days, speak the calls and judge your answers. The kites are plain arithmetic on your own phone, so the same story always gives the same sky. | 0.29 | 0.72 |
| ui.back | பின்னால் | Back | 0.49 | 0.29 |
| ui.savedLine | ஒரே ஒரு போன் பேச்சால் இன்னும் {n} பட்டங்கள் தப்பின. | {n} more made it, because of one phone call. | 0.30 | 0.59 |
| days.diwali.firm | அப்புறமா? அப்புறம் நான் இருப்பேனோ என்னமோ. | After? You’ll have me after? I may not be here after. | 0.30 | 0.52 |
| ui.friendCalBody | நேற்று: {title}. தவறியிருந்தால், சொன்ன வார்த்தைகள் இவை: {back} | Yesterday was: {title}. If it was missed, these were the words: {back} | 0.30 | 0.59 |
| ui.friendTitle | நூல்கண்டு உங்கள் கையில். பட்டம்: {name}. | You are holding the string for {name}. | 0.30 | 0.46 |
| ui.readIn | இந்த மொழியில் படிக்க | Read this in | 0.31 | 0.37 |
| ui.ownVoiceAsk | பட்டனை அழுத்திக்கொண்டு இதைச் சத்தமாகப் படியுங்கள். இந்த ஒரு செய்திக்கு மட்டும், உங்கள் குரலும் உங்கள் சம்மதமும் இதிலிருந்து கிடைக்கும். | Hold the button and read this aloud. It gives us your voice and your yes, for this one note. | 0.40 | 0.31 |
| days.heat.open | தெரியுதா? அது நான்தான். வெளியே நாற்பத்தொண்ணு. தெரு முனைக்குள்ள உருகிடுவே. | Feel that? That’s me. Outside it’s forty-three. You’d melt before the corner. | 0.31 | 0.78 |
| ui.seeAfter | மறுநாள் காலையைப் பார் | See the morning after | 0.70 | 0.32 |
| ui.myName | உங்கள் பெயர், நூல் யாருடையது என்று அவர்களுக்குத் தெரிய | Your first name, so they know whose string it is | 0.32 | 0.74 |
| ui.evidenceMonth | உங்கள் பதிவுகள் {month}-க்குப் பிறகு நின்றுவிடுகின்றன. அதையே எடுத்துக்கொண்டோம். | Your records go quiet after {month}. We used that. | 0.32 | 0.44 |
| ui.friendHold | அந்த நேரம் வரும்போது ({who}), பதில்: “{hold}” | When it happens ({who}), the answer is: “{hold}” | 0.32 | 0.80 |
| days.wedding.weak | அப்படி வா வழிக்கு! உக்காரு. பந்தியில் பிரியாணி வருது. முதல் டான்ஸ் உன்னோடதுன்னு எல்லார்கிட்டயும் சொல்லிடறேன். | That’s it! Sit. The paneer tikka is coming. I’ll tell everyone you’re dancing. | 0.68 | 0.33 |
| ui.card | என் படத்தைச் சேமி | Save my picture | 0.79 | 0.33 |
| ui.odds | ஒவ்வொரு கடினமான நாளுக்கும் காற்று பார்க்கப்படுகிறது | Checking the wind for every risky day | 0.34 | 0.58 |
| days.fever.open | இந்த வாரம் எவ்வளவு நல்லா கூட இருந்தே. இன்னும் ஒரு வாரம், சும்மா ஒரு பாதுகாப்புக்கு? உன் இடத்தை அப்படியே வெச்சிருக்கேன். | You’ve been so good to me this week. One more week, just to be safe? I’ve kept your shape. | 0.34 | 0.40 |
| days.fever.weak | எனக்குத் தெரியும். ரிமோட்டை இந்தப் பக்கம் வெக்கிறேன். | I knew it. I’ll keep the remote on this side. | 0.85 | 0.34 |
| ui.savedNone | இந்த முறை புதிதாக எதுவும் தப்பவில்லை. அதிகம் அறுக்கும் நாளைத் தேர்ந்தெடுத்துப் பாருங்கள். | No extra kites this time. Try a day that cuts more. | 0.34 | 0.48 |
| days.cricket.lastWeak | காலை நேரம், ராத்திரி மேட்ச் இல்லாத டீமோட ரசிகர்களுக்கு. | Mornings are for people whose team doesn’t play at night. | 0.34 | 0.91 |
| days.heat.lose | ஆஹா. இரு. டேங்க் ஃபுல்லா இருக்கு. | Mmm. Stay. I’ve got a full tank. | 0.60 | 0.34 |
| days.cricket.lose | அருமை. சூப்பர் ஓவர்! ஒரு மணி வரைக்கும் நாம இங்கேதான். | Good. Super over! We’ll be here till one. | 0.35 | 0.54 |
| days.latework.caller | அனிதா, உங்கள் மேனேஜர் | Anita, your manager | 0.35 | 0.56 |

## తెలుగు

| Line | Text | English | Natural | Same sense |
| --- | --- | --- | --- | --- |
| ui.card | నా చిత్రం సేవ్ చేయండి | Save my picture | 0.72 | 0.08 |
| ui.title | Hazaar Patang | Hazaar Patang | 0.17 | 0.11 |
| ui.brand | Hazaar Patang | Hazaar Patang | 0.16 | 0.24 |
| ui.keptMisses | ఇప్పటిదాకా తప్పిన రోజులు: {n}. డిసెంబర్ చేరే గాలిపటాలు సుమారు {m} రోజులు తప్పుతాయి. | Days missed so far: {n}. The kites that reach December miss about {m}. | 0.16 | 0.60 |
| ui.ringing | కాల్ వస్తోంది | Calling from | 0.62 | 0.18 |
| ui.howBody.3 | “ఇలా జరిగితే, నేను అది చేస్తాను” అనే ప్లాన్‌ల మీద జరిగిన 94 పరీక్షల్లో ఎంత తేడా కనిపించిందో, ఇక్కడ ఒక ప్లాన్ అంతే తేడా చూపిస్తుంది. | A plan for a day shifts its odds by the size researchers found across 94 tests of “if this happens, I will do that” plans. | 0.19 | 0.30 |
| ui.myName | మీ పేరు, దారం ఎవరిదో వాళ్లకు తెలియడానికి | Your first name, so they know whose string it is | 0.19 | 0.68 |
| days.latework.title | ఆఫీసులో ఆలస్యమయ్యే వారం | The late week at work | 0.22 | 0.65 |
| ui.demo | నమూనా. ఈ కాపీలో సర్వం కీ లేదు, అందుకే గొంతులు లేవు, జవాబులను మామూలు నియమాలతో చూస్తున్నాం. | Sample mode. This copy has no Sarvam key, so voices are silent and answers are judged by simple rules. | 0.22 | 0.25 |
| days.diwali.open | ష్‌ష్. ఇటు చూడు. వంటింట్లో ఎవరూ లేరు. షూస్ వదిలేయ్, మూత తెరిచి ఒక్కసారి చూడు చాలు. | Pssst. Over here. The kitchen is empty. Forget the shoes, just open the lid and look. | 0.46 | 0.23 |
| ui.back | వెనక్కి | Back | 0.80 | 0.25 |
| ui.writing | మీ 2027 రాస్తున్నాం | Writing your 2027 | 0.26 | 0.54 |
| ui.micOff | మాట్లాడాలంటే ఈ సర్వర్‌లో సర్వం కీ కావాలి. టైప్ చేయవచ్చు. | Speaking needs a Sarvam key on this server. Typing works. | 0.30 | 0.26 |
| days.fever.firm | మెల్లగా నడకేనా? మెల్లని నడక కూడా వదిలి వెళ్లడమే. | Only a slow walk? Even a slow walk is a kind of leaving. | 0.27 | 0.53 |
| ui.ownVoiceKept | మీ క్లిప్‌ను ఒక్కసారే వాడాం, దాచుకోలేదు. | Your clip was used once and not saved. | 0.32 | 0.27 |
| days.wedding2.caller | రోహిత్, మీ కజిన్ | Rohit, your cousin | 0.40 | 0.28 |
| ui.readIn | దీన్ని ఈ భాషలో చదవండి | Read this in | 0.66 | 0.29 |
| ui.kiteCut | {date}న తెగింది. {why}. | Cut on {date}. {why}. | 0.63 | 0.29 |
| ui.restart | మళ్లీ మొదటి నుంచి | Start again | 0.78 | 0.29 |
| ui.evidenceMonth | {month} తర్వాత మీ రికార్డులు ఆగిపోయాయి. దాన్ని వాడుకున్నాం. | Your records go quiet after {month}. We used that. | 0.45 | 0.30 |
| ui.ownVoiceSave | నోట్ సేవ్ చేయండి | Save the note | 0.81 | 0.31 |
| ui.calBody | ఫోన్ వస్తుంది: {who}. ఇలా చెప్పండి: {hold}\nతప్పితే: {back} | {who} will call. Say: {hold}\nIf you miss it: {back} | 0.32 | 0.65 |
| ui.ownVoiceYes | ఇది నా సొంత గొంతు. అవును, నాకు బాగా అవసరమైన రోజు కోసం, నాకు నేనే పంపే ఒక నోట్‌కి దీన్ని వాడండి. | This is my own voice. Yes, use it for one note to myself, for the day I will need it most. | 0.32 | 0.50 |
| ui.howBody.2 | తర్వాత మీ సొంత కథ ప్రతి కష్టమైన రోజు అవకాశాలను మారుస్తుంది. రోజు తప్పి మీరు తిరిగి రానప్పుడు, లేదా ఒక మామూలు వారంలో నిశ్శబ్దంగా ఆగిపోయినప్పుడు మాత్రమే గాలిపటం తెగుతుంది. అదే అధ్యయనంలో నిలిచినవాళ్లు కూడా రెండేళ్లలో సగటున 14 సార్లు తప్పారు. | Then your own story moves the odds on each risky day. A kite is cut only when a day is missed and never picked up again, or in some ordinary week when it quietly stops. In the study, even the people who kept theirs slipped 14 times in two years. | 0.32 | 0.67 |
| days.cold.title | నిజంగా చలేసిన మొదటి ఉదయం | The first really cold morning | 0.42 | 0.32 |
| days.latework.lose | నువ్వు స్టార్. నిద్ర ఫిబ్రవరికి. | You’re a star. Sleep is for February. | 0.32 | 0.62 |
| days.festive.title | పండుగలు మొదలు | The festivals begin | 0.33 | 0.70 |
| ui.howBody.4 | రోజులు రాయడం, ఫోన్‌లో మాట్లాడటం, మీ జవాబులను అంచనా వేయడం సర్వం మోడల్స్ చేస్తాయి. గాలిపటాల లెక్క మీ ఫోన్‌లోనే జరిగే మామూలు లెక్క, అందుకే ఒకే కథకు ఎప్పుడూ ఒకే ఆకాశం. | Sarvam’s models write the days, speak the calls and judge your answers. The kites are plain arithmetic on your own phone, so the same story always gives the same sky. | 0.33 | 0.51 |
| ui.typeOff | సర్వం కీ లేకుండా మీ సొంత కథను ఇంగ్లిష్ లేదా హిందీలో మాత్రమే చదవగలం. రియా గాలిపటాలు అన్ని భాషల్లో ఎగురుతాయి. | Without a Sarvam key, your own story can only be read in English or Hindi. Riya’s kites fly in every language. | 0.33 | 0.50 |
| days.trip.caller | పిన్ని | Mausi | 0.55 | 0.34 |
| days.latework.caller | అనిత, మీ మేనేజర్ | Anita, your manager | 0.40 | 0.34 |
| ui.liveAsk | ఇంకా కష్టం: లైవ్ కాల్, వంతులు లేవు | Harder: a live call, no turns | 0.34 | 0.41 |
| ui.keptLine | {resolution}. మీ 1,000 గాలిపటాల్లో {left} డిసెంబర్ చేరతాయి. | {resolution}. {left} of your 1,000 kites reach December. | 0.34 | 0.50 |
| days.holi.lastWeak | అయితే వీకెండ్ మొత్తం. సోమవారం కూడా కొంచెం హోలీనే. | The whole weekend, then. Monday is also a little bit Holi. | 0.35 | 0.69 |
| days.fever.weak | నాకు తెలుసు. రిమోట్ ఈ పక్కనే పెడతా. | I knew it. I’ll keep the remote on this side. | 0.81 | 0.35 |
| days.cricket.title | రాత్రి క్రికెట్ సీజన్ | Late-night cricket season | 0.35 | 0.80 |

## ಕನ್ನಡ

| Line | Text | English | Natural | Same sense |
| --- | --- | --- | --- | --- |
| days.latework.caller | ಅನಿತಾ, ನಿಮ್ಮ ಮ್ಯಾನೇಜರ್ | Anita, your manager | 0.26 | 0.11 |
| days.latework.title | ಆಫೀಸಲ್ಲಿ ತಡವಾಗೋ ವಾರ | The late week at work | 0.17 | 0.14 |
| days.cricket.lose | ಒಳ್ಳೇದು. ಸೂಪರ್ ಓವರ್! ಈ ಸಲ ಕಪ್ ನಮ್ದೇ. | Good. Super over! We’ll be here till one. | 0.74 | 0.15 |
| ui.readIn | ಇದನ್ನು ಈ ಭಾಷೆಯಲ್ಲಿ ಓದಿ | Read this in | 0.53 | 0.21 |
| days.trip.firm | ಈ ದೋಸೆ ಆದ್ರೂ ಮುಗಿಸು. ನೋಡು, ಎಷ್ಟು ತೆಳ್ಳಗಿದೆ. | At least finish the lassi. Look how thin the glass is. | 0.55 | 0.22 |
| ui.windCost | ಈ ವಾರದ ಗಾಳಿ ಇನ್ನೂ {n} ತುಂಡು ಮಾಡಿತು. ಒಂದು ದಿನ ಆರಿಸಿ ಪ್ಲಾನ್ ಮಾಡಿ. | This week’s wind cuts {n} more. Pick a day and plan for it. | 0.22 | 0.35 |
| ui.ringing | ಕರೆ ಬರುತ್ತಿದೆ | Calling from | 0.58 | 0.24 |
| days.fever.weak | ನನಗೆ ಗೊತ್ತಿತ್ತು. ರಿಮೋಟ್ ಈ ಕಡೆ ಇಡ್ತೀನಿ. | I knew it. I’ll keep the remote on this side. | 0.86 | 0.24 |
| days.fever.firm | ನಿಧಾನವಾದ ವಾಕ್ ಅಷ್ಟೇನಾ? ನಿಧಾನವಾಗಿ ಹೋದ್ರೂ ಅದು ಬಿಟ್ಟು ಹೋದ ಹಾಗೇ. | Only a slow walk? Even a slow walk is a kind of leaving. | 0.25 | 0.79 |
| ui.card | ನನ್ನ ಚಿತ್ರ ಸೇವ್ ಮಾಡಿ | Save my picture | 0.73 | 0.25 |
| ui.howBody.3 | “ಹೀಗಾದರೆ, ನಾನು ಅದನ್ನು ಮಾಡ್ತೀನಿ” ಅನ್ನುವ ಪ್ಲಾನ್‌ಗಳ 94 ಪರೀಕ್ಷೆಗಳಲ್ಲಿ ಎಷ್ಟು ವ್ಯತ್ಯಾಸ ಕಂಡಿತೋ, ಇಲ್ಲಿ ಒಂದು ಪ್ಲಾನ್ ಅಷ್ಟೇ ವ್ಯತ್ಯಾಸ ಮಾಡುತ್ತದೆ. | A plan for a day shifts its odds by the size researchers found across 94 tests of “if this happens, I will do that” plans. | 0.30 | 0.25 |
| ui.brand | Hazaar Patang | Hazaar Patang | 0.26 | 0.73 |
| days.heat.lose | ಇರು. ನಾನು ಐದನೇ ಸ್ಪೀಡಲ್ಲಿದ್ದೀನಿ. | Mmm. Stay. I’ve got a full tank. | 0.26 | 0.44 |
| ui.title | Hazaar Patang | Hazaar Patang | 0.27 | 0.38 |
| ui.savedNone | ಈ ಸಲ ಹೆಚ್ಚುವರಿ ಯಾವುದೂ ಉಳಿಯಲಿಲ್ಲ. ಹೆಚ್ಚು ತುಂಡು ಮಾಡುವ ದಿನವನ್ನು ಪ್ರಯತ್ನಿಸಿ. | No extra kites this time. Try a day that cuts more. | 0.28 | 0.37 |
| days.festive.title | ಹಬ್ಬಗಳ ಶುರು | The festivals begin | 0.28 | 0.71 |
| ui.windLine | ಮುಂದಿನ ಎರಡು ವಾರ ನಿಮ್ಮ ಊರಿಗೆ ಏನು ತರುತ್ತದೆ ಅಂತ ಒಂದು ಏಜೆಂಟ್ ವೆಬ್‌ನಲ್ಲಿ ಹುಡುಕುತ್ತದೆ: ಹವಾಮಾನ, ಹಬ್ಬಗಳು, ಮ್ಯಾಚ್‌ಗಳು, ಪರೀಕ್ಷೆಗಳು. | An agent searches the web for what the next two weeks will bring to your city: weather, festivals, matches, exams. | 0.29 | 0.49 |
| days.wedding.caller | ರೋಹಿತ್, ನಿಮ್ಮ ಕಸಿನ್ | Rohit, your cousin | 0.29 | 0.37 |
| ui.demo | ಮಾದರಿ. ಈ ಪ್ರತಿಯಲ್ಲಿ ಸರ್ವಂ ಕೀ ಇಲ್ಲ, ಹಾಗಾಗಿ ಧ್ವನಿಗಳು ಇಲ್ಲ, ಉತ್ತರಗಳನ್ನು ಸರಳ ನಿಯಮಗಳಿಂದ ನೋಡುತ್ತೇವೆ. | Sample mode. This copy has no Sarvam key, so voices are silent and answers are judged by simple rules. | 0.30 | 0.34 |
| days.cricket.caller | ನಿಮ್ಮ ಟಿವಿ | Your TV | 0.56 | 0.30 |
| ui.micOff | ಮಾತಾಡಲು ಈ ಸರ್ವರ್‌ನಲ್ಲಿ ಸರ್ವಂ ಕೀ ಬೇಕು. ಟೈಪ್ ಮಾಡಬಹುದು. | Speaking needs a Sarvam key on this server. Typing works. | 0.32 | 0.31 |
| days.latework.lose | ನೀನು ಸ್ಟಾರ್. ನಿದ್ದೆ ಫೆಬ್ರವರಿಗೆ. | You’re a star. Sleep is for February. | 0.32 | 0.58 |
| days.cricket.lastFirm | ನಾಳೆ ಸ್ಕೋರ್ ಯಾರೋ ಅಪರಿಚಿತರ ಥರ ಓದ್ತೀಯಾ? | You’ll read the score tomorrow like a stranger? | 0.32 | 0.53 |
| ui.friendCalBody | ನಿನ್ನೆ: {title}. ತಪ್ಪಿದ್ದರೆ, ಅಂದುಕೊಂಡ ಮಾತು ಇದು: {back} | Yesterday was: {title}. If it was missed, these were the words: {back} | 0.33 | 0.75 |
| ui.howBody.4 | ದಿನಗಳನ್ನು ಬರೆಯುವುದು, ಫೋನಲ್ಲಿ ಮಾತಾಡುವುದು, ನಿಮ್ಮ ಉತ್ತರ ಅಳೆಯುವುದು ಸರ್ವಂ ಮಾಡೆಲ್‌ಗಳ ಕೆಲಸ. ಗಾಳಿಪಟದ ಲೆಕ್ಕ ನಿಮ್ಮ ಫೋನಲ್ಲೇ ನಡೆಯುವ ಸರಳ ಗಣಿತ, ಹಾಗಾಗಿ ಒಂದೇ ಕಥೆಗೆ ಯಾವಾಗಲೂ ಒಂದೇ ಆಕಾಶ. | Sarvam’s models write the days, speak the calls and judge your answers. The kites are plain arithmetic on your own phone, so the same story always gives the same sky. | 0.33 | 0.64 |
| ui.friendBack | ಅಕಸ್ಮಾತ್ ತಪ್ಪಿದರೆ: “{back}” | If it was missed: “{back}” | 0.33 | 0.82 |
| ui.mute | ಸದ್ದು ನಿಲ್ಲಿಸಿ | Sound off | 0.60 | 0.34 |

## മലയാളം

| Line | Text | English | Natural | Same sense |
| --- | --- | --- | --- | --- |
| ui.demo | സാമ്പിൾ. ഈ കോപ്പിയിൽ സർവം കീ ഇല്ല, അതുകൊണ്ട് ശബ്ദങ്ങളില്ല, മറുപടികൾ ലളിതമായ നിയമങ്ങൾ വെച്ചാണ് നോക്കുന്നത്. | Sample mode. This copy has no Sarvam key, so voices are silent and answers are judged by simple rules. | 0.39 | 0.06 |
| days.cricket.lastFirm | നാളെ ആരോ ഒരാളെപ്പോലെ സ്കോർ വായിക്കുമോ? | You’ll read the score tomorrow like a stranger? | 0.13 | 0.42 |
| ui.cardLine | എന്റെ 1,000 പട്ടങ്ങളിൽ ഇത്രയും 2027 കടന്നു | of my 1,000 kites survived 2027 | 0.17 | 0.71 |
| ui.brand | Hazaar Patang | Hazaar Patang | 0.19 | 0.19 |
| ui.readIn | ഇത് ഈ ഭാഷയിൽ വായിക്കൂ | Read this in | 0.55 | 0.19 |
| ui.title | Hazaar Patang | Hazaar Patang | 0.37 | 0.19 |
| ui.evidenceMonth | {month} കഴിഞ്ഞ് നിങ്ങളുടെ രേഖകൾ നിലച്ചു. അത് ഉപയോഗിച്ചു. | Your records go quiet after {month}. We used that. | 0.20 | 0.33 |
| days.heat.lose | ഇവിടെ കിടന്നോ. ഞാൻ അഞ്ചാം സ്പീഡിലാ. | Mmm. Stay. I’ve got a full tank. | 0.59 | 0.21 |
| ui.back | പിന്നോട്ട് | Back | 0.69 | 0.22 |
| days.latework.title | ഓഫീസിൽ വൈകുന്ന ആഴ്ച | The late week at work | 0.22 | 0.37 |
| ui.micOff | സംസാരിക്കാൻ ഈ സെർവറിൽ സർവം കീ വേണം. ടൈപ്പ് ചെയ്യാം. | Speaking needs a Sarvam key on this server. Typing works. | 0.28 | 0.24 |
| ui.speakShort | അമർത്തിപ്പിടിച്ച് സംസാരിക്കൂ | Hold to speak | 0.70 | 0.27 |
| days.fever.weak | എനിക്കറിയാമായിരുന്നു. റിമോട്ട് ഈ സൈഡിൽ വെക്കാം. | I knew it. I’ll keep the remote on this side. | 0.76 | 0.28 |
| ui.listening | കേൾക്കുന്നുണ്ട്. പറഞ്ഞു കഴിഞ്ഞാൽ വിട്ടോളൂ. | Listening. Let go when you are done. | 0.80 | 0.28 |
| ui.ringing | വിളി വരുന്നു | Calling from | 0.37 | 0.29 |
| ui.howBody.3 | “ഇങ്ങനെ സംഭവിച്ചാൽ ഞാൻ അതു ചെയ്യും” എന്ന തരം പ്ലാനുകളുടെ 94 പരീക്ഷണങ്ങളിൽ എത്ര വ്യത്യാസം കണ്ടോ, ഇവിടെ ഒരു പ്ലാൻ അത്രതന്നെ വ്യത്യാസം വരുത്തുന്നു. | A plan for a day shifts its odds by the size researchers found across 94 tests of “if this happens, I will do that” plans. | 0.29 | 0.37 |
| days.latework.caller | അനിത, നിങ്ങളുടെ മാനേജർ | Anita, your manager | 0.29 | 0.47 |
| ui.evidenceNone | വായിച്ചു, പക്ഷേ ഉപയോഗിക്കാവുന്ന തീയതികൾ കിട്ടിയില്ല. | Read it, but found no dates we could use. | 0.66 | 0.30 |
| ui.howBody.4 | ദിവസങ്ങൾ എഴുതുന്നതും ഫോണിൽ സംസാരിക്കുന്നതും നിങ്ങളുടെ മറുപടി വിലയിരുത്തുന്നതും സർവം മോഡലുകളാണ്. പട്ടങ്ങളുടെ കണക്ക് നിങ്ങളുടെ ഫോണിൽത്തന്നെ നടക്കുന്ന ലളിതമായ ഗണിതമാണ്, അതുകൊണ്ട് ഒരേ കഥയ്ക്ക് എപ്പോഴും ഒരേ ആകാശം. | Sarvam’s models write the days, speak the calls and judge your answers. The kites are plain arithmetic on your own phone, so the same story always gives the same sky. | 0.30 | 0.43 |
| days.holi.lastWeak | എന്നാ വീക്കെൻഡ് മുഴുവൻ. തിങ്കളാഴ്ചയും കുറച്ച് ഹോളിയാ. | The whole weekend, then. Monday is also a little bit Holi. | 0.31 | 0.76 |
| days.trip.title | അവധിക്കു നാട്ടിൽ | The summer trip home | 0.43 | 0.32 |
| ui.liveAsk | കുറച്ചുകൂടി കടുപ്പം: ലൈവ് കോൾ, ഊഴമില്ല | Harder: a live call, no turns | 0.33 | 0.45 |
| ui.windCost | ഈ ആഴ്ചത്തെ കാറ്റ് {n} എണ്ണം കൂടി പൊട്ടിച്ചു. ഒരു ദിവസം തിരഞ്ഞെടുത്ത് പ്ലാൻ ചെയ്യൂ. | This week’s wind cuts {n} more. Pick a day and plan for it. | 0.33 | 0.43 |
| days.cold.title | ആദ്യത്തെ തണുത്ത രാവിലെ | The first really cold morning | 0.33 | 0.65 |
| days.wedding2.caller | രോഹിത്, നിങ്ങളുടെ കസിൻ | Rohit, your cousin | 0.33 | 0.55 |
| ui.ownVoiceKept | നിങ്ങളുടെ ക്ലിപ്പ് ഒരു തവണ മാത്രം ഉപയോഗിച്ചു, സൂക്ഷിച്ചിട്ടില്ല. | Your clip was used once and not saved. | 0.61 | 0.34 |
| ui.ownVoiceYes | ഇത് എന്റെ സ്വന്തം ശബ്ദമാണ്. അതെ, എനിക്ക് ഏറ്റവും ആവശ്യമുള്ള ആ ദിവസത്തേക്ക്, ഞാൻ എനിക്കുതന്നെ അയക്കുന്ന ഒരു കുറിപ്പിന് ഇത് ഉപയോഗിക്കൂ. | This is my own voice. Yes, use it for one note to myself, for the day I will need it most. | 0.44 | 0.34 |
| days.heat.caller | നിങ്ങളുടെ ഫാൻ | Your cooler | 0.34 | 0.38 |
| ui.restart | ആദ്യം മുതൽ | Start again | 0.74 | 0.34 |
| ui.friendBack | അഥവാ മുടങ്ങിയാൽ: “{back}” | If it was missed: “{back}” | 0.35 | 0.79 |

## ਪੰਜਾਬੀ

| Line | Text | English | Natural | Same sense |
| --- | --- | --- | --- | --- |
| ui.windLine | ਇੱਕ ਏਜੰਟ ਵੈੱਬ ’ਤੇ ਲੱਭਦਾ ਏ ਕਿ ਅਗਲੇ ਦੋ ਹਫ਼ਤੇ ਤੁਹਾਡੇ ਸ਼ਹਿਰ ਕੀ ਲੈ ਕੇ ਆਉਣਗੇ: ਮੌਸਮ, ਤਿਉਹਾਰ, ਮੈਚ, ਇਮਤਿਹਾਨ। | An agent searches the web for what the next two weeks will bring to your city: weather, festivals, matches, exams. | 0.57 | 0.15 |
| ui.card | ਮੇਰੀ ਤਸਵੀਰ ਸੇਵ ਕਰੋ | Save my picture | 0.78 | 0.16 |
| ui.demo | ਨਮੂਨਾ। ਇਸ ਕਾਪੀ ਵਿੱਚ ਸਰਵਮ ਦੀ ਕੀ ਨਹੀਂ ਏ, ਇਸ ਲਈ ਆਵਾਜ਼ਾਂ ਬੰਦ ਨੇ ਤੇ ਜਵਾਬ ਸਿੱਧੇ ਨਿਯਮਾਂ ਨਾਲ ਪਰਖੇ ਜਾਂਦੇ ਨੇ। | Sample mode. This copy has no Sarvam key, so voices are silent and answers are judged by simple rules. | 0.38 | 0.17 |
| ui.mute | ਆਵਾਜ਼ ਬੰਦ | Sound off | 0.79 | 0.18 |
| days.fever.weak | ਮੈਨੂੰ ਪਤਾ ਸੀ। ਰਿਮੋਟ ਇਸ ਪਾਸੇ ਰੱਖਦਾ ਆਂ। | I knew it. I’ll keep the remote on this side. | 0.85 | 0.18 |
| ui.evidenceNone | ਪੜ੍ਹ ਲਿਆ, ਪਰ ਵਰਤਣ ਵਾਲੀਆਂ ਤਰੀਕਾਂ ਨਹੀਂ ਮਿਲੀਆਂ। | Read it, but found no dates we could use. | 0.60 | 0.20 |
| days.fever.caller | ਸੋਫ਼ਾ | The sofa | 0.67 | 0.20 |
| ui.liveFail | ਇਸ ਵਾਰ ਲਾਈਵ ਲਾਈਨ ਨਹੀਂ ਜੁੜੀ। ਆਮ ਕਾਲ ਹਾਲੇ ਵੀ ਚੱਲਦੀ ਏ। | The live line did not work this time. The usual call still does. | 0.70 | 0.22 |
| ui.back | ਪਿੱਛੇ | Back | 0.72 | 0.23 |
| ui.readIn | ਇਹ ਇਸ ਭਾਸ਼ਾ ਵਿੱਚ ਪੜ੍ਹੋ | Read this in | 0.57 | 0.24 |
| days.latework.firm | ਸਮਝ ਗਈ। ਪਰ ਕਲਾਇੰਟ ਦੂਜੇ ਟਾਈਮ ਜ਼ੋਨ ਵਿੱਚ ਏ। ਤੁਹਾਨੂੰ ਪਤਾ ਹੀ ਏ। | I understand. But the client is in a different time zone. You know how it is. | 0.81 | 0.25 |
| ui.shout | ਬੋ ਕਾਟਾ! | वो काटा! | 0.28 | 0.26 |
| ui.sample | ਰੀਆ ਦੀਆਂ ਗੁੱਡੀਆਂ ਉਡਾਓ | Fly Riya’s kites | 0.73 | 0.27 |
| ui.ownVoiceAsk | ਬਟਨ ਦਬਾ ਕੇ ਰੱਖੋ ਤੇ ਇਹ ਉੱਚੀ ਪੜ੍ਹੋ। ਇਸ ਨਾਲ ਸਾਨੂੰ ਸਿਰਫ਼ ਇਸ ਇੱਕ ਨੋਟ ਲਈ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਤੇ ਤੁਹਾਡੀ ਹਾਂ ਮਿਲਦੀ ਏ। | Hold the button and read this aloud. It gives us your voice and your yes, for this one note. | 0.41 | 0.27 |
| ui.howBody.4 | ਦਿਨ ਲਿਖਣਾ, ਫ਼ੋਨ ’ਤੇ ਬੋਲਣਾ ਤੇ ਤੁਹਾਡੇ ਜਵਾਬ ਪਰਖਣਾ ਸਰਵਮ ਦੇ ਮਾਡਲ ਕਰਦੇ ਨੇ। ਗੁੱਡੀਆਂ ਦਾ ਹਿਸਾਬ ਤੁਹਾਡੇ ਆਪਣੇ ਫ਼ੋਨ ’ਤੇ ਸਿੱਧਾ ਗਣਿਤ ਏ, ਇਸ ਲਈ ਇੱਕੋ ਕਹਾਣੀ ਦਾ ਆਸਮਾਨ ਹਮੇਸ਼ਾ ਇੱਕੋ ਹੁੰਦਾ ਏ। | Sarvam’s models write the days, speak the calls and judge your answers. The kites are plain arithmetic on your own phone, so the same story always gives the same sky. | 0.28 | 0.31 |
| ui.title | Hazaar Patang | Hazaar Patang | 0.39 | 0.28 |
| ui.restart | ਫਿਰ ਤੋਂ ਸ਼ੁਰੂ | Start again | 0.68 | 0.29 |
| ui.how | ਇਹ ਹਿਸਾਬ ਕਿਵੇਂ ਲੱਗਿਆ? | How is this worked out? | 0.78 | 0.29 |
| ui.friendCalBody | ਕੱਲ੍ਹ ਸੀ: {title}. ਜੇ ਛੁੱਟ ਗਿਆ, ਤਾਂ ਤੈਅ ਕੀਤੇ ਬੋਲ ਇਹ ਸਨ: {back} | Yesterday was: {title}. If it was missed, these were the words: {back} | 0.29 | 0.59 |
| ui.months.3 | ਅਪ੍ਰੈ | Apr | 0.29 | 0.46 |
| ui.ownVoiceKept | ਤੁਹਾਡੀ ਕਲਿੱਪ ਇੱਕ ਵਾਰ ਵਰਤੀ ਗਈ ਤੇ ਰੱਖੀ ਨਹੀਂ ਗਈ। | Your clip was used once and not saved. | 0.50 | 0.30 |
| ui.answer | ਚੁੱਕੋ | Answer | 0.31 | 0.75 |
| ui.cutNow | {n} ਕੱਟੀਆਂ | {n} cut | 0.44 | 0.32 |
| ui.typeOff | ਸਰਵਮ ਦੀ ਕੀ ਤੋਂ ਬਿਨਾਂ ਤੁਹਾਡੀ ਆਪਣੀ ਕਹਾਣੀ ਸਿਰਫ਼ ਅੰਗਰੇਜ਼ੀ ਜਾਂ ਹਿੰਦੀ ਵਿੱਚ ਪੜ੍ਹੀ ਜਾ ਸਕਦੀ ਏ। ਰੀਆ ਦੀਆਂ ਗੁੱਡੀਆਂ ਹਰ ਭਾਸ਼ਾ ਵਿੱਚ ਉੱਡਦੀਆਂ ਨੇ। | Without a Sarvam key, your own story can only be read in English or Hindi. Riya’s kites fly in every language. | 0.32 | 0.40 |
| ui.howBody.3 | “ਜੇ ਇੰਝ ਹੋਵੇ, ਤਾਂ ਇਹ ਕਰਨਾ ਏ” ਵਰਗੇ ਪਲੈਨਾਂ ਦੇ 94 ਟੈਸਟਾਂ ਵਿੱਚ ਜਿੰਨਾ ਫ਼ਰਕ ਦਿਸਿਆ, ਇੱਥੇ ਇੱਕ ਪਲੈਨ ਓਨਾ ਹੀ ਫ਼ਰਕ ਪਾਉਂਦਾ ਏ। | A plan for a day shifts its odds by the size researchers found across 94 tests of “if this happens, I will do that” plans. | 0.33 | 0.40 |
| ui.unmute | ਆਵਾਜ਼ ਚਾਲੂ | Sound on | 0.83 | 0.33 |
| days.cricket.lose | ਵਧੀਆ। ਸੁਪਰ ਓਵਰ! ਇੱਕ ਵਜੇ ਤੱਕ ਇੱਥੇ ਹੀ। | Good. Super over! We’ll be here till one. | 0.33 | 0.55 |
| ui.brand | Hazaar Patang | Hazaar Patang | 0.33 | 0.39 |
| ui.cardLine | ਮੇਰੀਆਂ 1,000 ਵਿੱਚੋਂ ਇੰਨੀਆਂ ਗੁੱਡੀਆਂ 2027 ਪਾਰ ਕਰ ਗਈਆਂ | of my 1,000 kites survived 2027 | 0.35 | 0.53 |

## ଓଡ଼ିଆ

| Line | Text | English | Natural | Same sense |
| --- | --- | --- | --- | --- |
| ui.back | ପଛକୁ | Back | 0.70 | 0.12 |
| ui.card | ମୋ ଛବି ସେଭ୍ କରନ୍ତୁ | Save my picture | 0.76 | 0.13 |
| ui.evidenceMonth | {month} ପରେ ଆପଣଙ୍କ ରେକର୍ଡ ଚୁପ୍। ସେଇଟା ବ୍ୟବହାର କଲୁ। | Your records go quiet after {month}. We used that. | 0.21 | 0.16 |
| ui.mute | ଶବ୍ଦ ବନ୍ଦ | Sound off | 0.69 | 0.17 |
| ui.title | Hazaar Patang | Hazaar Patang | 0.37 | 0.18 |
| ui.sample | ରିୟାର ଗୁଡ଼ି ଉଡ଼ାନ୍ତୁ | Fly Riya’s kites | 0.75 | 0.18 |
| days.latework.title | ଅଫିସରେ ଡେରି ହେବା ସପ୍ତାହ | The late week at work | 0.19 | 0.33 |
| ui.demo | ନମୁନା। ଏ କପିରେ ସର୍ବମ୍ କି ନାହିଁ, ତେଣୁ ସ୍ୱର ବନ୍ଦ ଅଛି ଆଉ ଉତ୍ତର ସରଳ ନିୟମରେ ପରଖା ଯାଏ। | Sample mode. This copy has no Sarvam key, so voices are silent and answers are judged by simple rules. | 0.22 | 0.21 |
| ui.brand | Hazaar Patang | Hazaar Patang | 0.26 | 0.23 |
| ui.ringing | ଫୋନ୍ ଆସୁଛି | Calling from | 0.47 | 0.23 |
| days.yearend.caller | ଆପଣଙ୍କ ଲାପଟପ୍ | Your laptop | 0.68 | 0.24 |
| ui.howBody.3 | “ଏମିତି ହେଲେ, ମୁଁ ସେଇଟା କରିବି” ଭଳି ପ୍ଲାନର 94ଟି ପରୀକ୍ଷାରେ ଯେତିକି ଫରକ ଦେଖାଗଲା, ଏଠି ଗୋଟିଏ ପ୍ଲାନ୍ ସେତିକି ହିଁ ଫରକ କରେ। | A plan for a day shifts its odds by the size researchers found across 94 tests of “if this happens, I will do that” plans. | 0.32 | 0.24 |
| ui.goOn | ତଥାପି ଛାଡ଼ିଗଲେ? | And if you still miss it? | 0.37 | 0.24 |
| ui.evidenceRead | ଆପଣଙ୍କ ପୃଷ୍ଠା ପଢ଼ା ହେଉଛି | Reading your page | 0.46 | 0.26 |
| days.latework.caller | ଅନିତା, ଆପଣଙ୍କ ମ୍ୟାନେଜର | Anita, your manager | 0.39 | 0.26 |
| days.wedding.caller | ରୋହିତ, ଆପଣଙ୍କ କଜିନ୍ | Rohit, your cousin | 0.43 | 0.27 |
| days.fever.open | ଏ ସପ୍ତାହ ମୋତେ କେତେ ଆଦର କଲୁ। ଆଉ ଗୋଟିଏ ସପ୍ତାହ, ଖାଲି ନିଶ୍ଚିନ୍ତ ହେବା ପାଇଁ? ତୋ ଜାଗା ସେମିତି ରଖିଛି। | You’ve been so good to me this week. One more week, just to be safe? I’ve kept your shape. | 0.28 | 0.37 |
| ui.calBody | {who} ଫୋନ୍ କରିବ। କୁହନ୍ତୁ: {hold}\nଛାଡ଼ିଗଲେ: {back} | {who} will call. Say: {hold}\nIf you miss it: {back} | 0.29 | 0.69 |
| ui.micOff | କହିବା ପାଇଁ ଏ ସର୍ଭରରେ ସର୍ବମ୍ କି ଦରକାର। ଲେଖିଲେ କାମ ଚାଲେ। | Speaking needs a Sarvam key on this server. Typing works. | 0.42 | 0.29 |
| ui.cardLine | ମୋର 1,000 ଗୁଡ଼ିରୁ ଏତିକି 2027 ପାର ହେଲା | of my 1,000 kites survived 2027 | 0.29 | 0.70 |
| days.festive.title | ପର୍ବ ଋତୁ ଆରମ୍ଭ | The festivals begin | 0.29 | 0.70 |
| ui.keptMisses | ଏଯାଏଁ ଛାଡ଼ିଥିବା ଦିନ: {n}। ଡିସେମ୍ବରରେ ପହଞ୍ଚୁଥିବା ଗୁଡ଼ିର ପ୍ରାୟ {m} ଦିନ ଛାଡ଼ିଯାଏ। | Days missed so far: {n}. The kites that reach December miss about {m}. | 0.29 | 0.67 |
| days.cricket.lastWeak | ସକାଳ ସେମାନଙ୍କ ପାଇଁ, ଯାହାଙ୍କ ଟିମ୍ ରାତିରେ ଖେଳେନି। | Mornings are for people whose team doesn’t play at night. | 0.30 | 0.84 |
| ui.windCost | ଏ ସପ୍ତାହର ପବନ ଆଉ {n}ଟି କାଟିଲା। ଗୋଟିଏ ଦିନ ବାଛି ପ୍ଲାନ୍ କରନ୍ତୁ। | This week’s wind cuts {n} more. Pick a day and plan for it. | 0.30 | 0.43 |
| ui.typeOff | ସର୍ବମ୍ କି ବିନା ଆପଣଙ୍କ ନିଜ କାହାଣୀ କେବଳ ଇଂରାଜୀ କିମ୍ବା ହିନ୍ଦୀରେ ପଢ଼ାଯାଇପାରିବ। ରିୟାର ଗୁଡ଼ି ସବୁ ଭାଷାରେ ଉଡ଼େ। | Without a Sarvam key, your own story can only be read in English or Hindi. Riya’s kites fly in every language. | 0.30 | 0.30 |
| days.wedding2.caller | ରୋହିତ, ଆପଣଙ୍କ କଜିନ୍ | Rohit, your cousin | 0.31 | 0.33 |
| days.cricket.lastFirm | କାଲି ଅଚିହ୍ନା ଲୋକ ଭଳି ସ୍କୋର ପଢ଼ିବୁ? | You’ll read the score tomorrow like a stranger? | 0.31 | 0.77 |
| ui.liveWait | ଲାଇଭ୍ ଲାଇନ୍ ଯୋଡ଼ା ହେଉଛି | Opening a live line | 0.52 | 0.31 |
| ui.howBody.4 | ଦିନ ଲେଖିବା, ଫୋନରେ କହିବା ଆଉ ଆପଣଙ୍କ ଉତ୍ତର ପରଖିବା ସର୍ବମ୍ ମଡେଲର କାମ। ଗୁଡ଼ିର ହିସାବ ଆପଣଙ୍କ ନିଜ ଫୋନରେ ସିଧା ଗଣିତ, ସେଥିପାଇଁ ଗୋଟିଏ କାହାଣୀର ସବୁବେଳେ ଗୋଟିଏ ହିଁ ଆକାଶ। | Sarvam’s models write the days, speak the calls and judge your answers. The kites are plain arithmetic on your own phone, so the same story always gives the same sky. | 0.33 | 0.50 |
| ui.months.0 | ଜାନୁ | Jan | 0.38 | 0.33 |
| ui.ownVoiceYes | ଏଇଟା ମୋ ନିଜ ସ୍ୱର। ହଁ, ଯେଉଁ ଦିନ ମୋର ସବୁଠୁ ବେଶୀ ଦରକାର ହେବ, ସେଇ ଦିନ ପାଇଁ ନିଜକୁ ପଠାଉଥିବା ଗୋଟିଏ ନୋଟରେ ଏହାକୁ ବ୍ୟବହାର କରନ୍ତୁ। | This is my own voice. Yes, use it for one note to myself, for the day I will need it most. | 0.33 | 0.44 |
| days.fever.weak | ମୁଁ ଜାଣିଥିଲି। ରିମୋଟ୍ ଏପଟେ ରଖୁଛି। | I knew it. I’ll keep the remote on this side. | 0.76 | 0.34 |
| ui.friendCalBody | କାଲି ଥିଲା: {title}। ଛାଡ଼ିଯାଇଥିଲେ, ଠିକ୍ କରିଥିବା କଥା ଏଇଟା: {back} | Yesterday was: {title}. If it was missed, these were the words: {back} | 0.34 | 0.58 |
| ui.evidence | ଗତବର୍ଷର ଲିଷ୍ଟ, ଜିମ୍ କାର୍ଡ କିମ୍ବା ଷ୍ଟେଟମେଣ୍ଟର ଫଟୋ ଦିଅନ୍ତୁ | Add a photo of last year’s list, gym card or statement | 0.63 | 0.34 |
| ui.myName | ଆପଣଙ୍କ ନାଁ, ସୂତା କାହାର ସେମାନେ ଜାଣନ୍ତୁ | Your first name, so they know whose string it is | 0.34 | 0.65 |
| ui.howBody.1 | ଆରମ୍ଭ ଗୋଟିଏ ଅଧ୍ୟୟନରୁ। ନୂଆ ବର୍ଷର ସଂକଳ୍ପ ନେଇଥିବା 200 ଜଣଙ୍କ ମଧ୍ୟରୁ ପ୍ରାୟ 40% ଛଅ ମାସ ପରେ ବି ଜାରି ରଖିଥିଲେ, ଦୁଇ ବର୍ଷ ପରେ 19%। ଏଠି ଜଣେ ସାଧାରଣ ମଣିଷର ବର୍ଷ ଶେଷରେ ପ୍ରାୟ 270ଟି ଗୁଡ଼ି ବଞ୍ଚେ। | We start from a study that followed 200 people with New Year’s resolutions: about 40% were still going at six months and 19% at two years. An average person here ends the year with about 270 kites. | 0.70 | 0.34 |
