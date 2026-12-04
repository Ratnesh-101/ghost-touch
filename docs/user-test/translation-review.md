# Native Speaker Translation Review Sheet (Hindi & Gujarati)

Welcome to the translation review for **Ghost Touch**!

---

### Instructions for the Reviewer

Thank you for helping review the translations for Ghost Touch!

1. **Who you are and your role:**
   - You are reviewing the translations as a native speaker of Hindi and/or Gujarati.
   - You only need to judge the wording, grammar, tone, and natural phrasing. **You do not need to edit any code.**
   - Please indicate whether each translation is acceptable in the **Hindi OK?** and **Gujarati OK?** columns (e.g., "Yes" / "No" or checkmarks). If phrasing could be improved, please provide your suggestion in the **Better wording** column.

2. **Crucial Context: Auditory & Spoken Phrasing:**
   - Ghost Touch is an assistive web tool designed for blind and visually impaired students to explore diagrams through touch, vibrations, audio tones, and spoken descriptions.
   - **Many strings are SPOKEN ALOUD** by Text-to-Speech (marked with `(spoken)` next to the key).
   - For spoken strings, **natural spoken phrasing, cadence, and clarity when read aloud matter far more than literal word-for-word accuracy**. Sentences should be concise, conversational, and easy to understand when heard through a speaker or headphones.

3. **Placeholders / Variables (`{...}`):**
   - Text inside curly braces like `{title}`, `{index}`, `{total}`, `{label}`, `{pos}`, `{errors}`, `{lang}`, or `{rate}` represents dynamic values filled in by the app at runtime (for example: `{title}` might be replaced with "Triangle ABC").
   - **Keep all placeholders intact.** Do not delete, translate, or remove them. If you suggest better wording, make sure to retain the placeholder tokens exactly as shown (see the **Notes** column).

---

## 1. Application Strings (`app.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `app.name (spoken)` | Ghost Touch | घोस्ट टच | ગોસ્ટ ટચ | | | | |
| `app.tagline` | Feel diagrams you can't see. | वे चित्र महसूस करें जो आप देख नहीं सकते। | જે આકૃતિઓ તમે જોઈ શકતા નથી તેને સ્પર્શથી અનુભવો. | | | | |

---

## 2. Start Screen (`start.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `start.intro (spoken)` | Ghost Touch. Tap anywhere to begin. | घोस्ट टच। शुरू करने के लिए कहीं भी टैप करें। | ગોસ્ટ ટચ. શરૂ કરવા માટે ગમે ત્યાં ટેપ કરો. | | | | |
| `start.tapToBegin` | Tap anywhere to begin | शुरू करने के लिए कहीं भी टैप करें | શરૂ કરવા માટે ગમે ત્યાં ટેપ કરો | | | | |
| `start.begin` | Begin | शुरू करें | શરૂ કરો | | | | |
| `start.noVibration (spoken)` | Vibration is not supported on this device. Please use Chrome on Android. Audio-only mode. | इस डिवाइस पर कंपन समर्थित नहीं है। कृपया एंड्रॉइड पर क्रोम का उपयोग करें। केवल ऑडियो मोड। | આ ઉપકરણ પર વાઇબ્રેશન સપોર્ટેડ નથી. કૃપા કરીને Android પર Chrome વાપરો. માત્ર ઓડિયો મોડ. | | | | |

---

## 3. Capture Screen (`capture.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `capture.takePhoto` | Take photo | फोटो लें | ફોટો લો | | | | |
| `capture.chooseImage` | Choose image | छवि चुनें | ઇમેજ પસંદ કરો | | | | |
| `capture.samples` | Sample diagrams | नमूना चित्र | નમૂના આકૃતિઓ | | | | |
| `capture.reading (spoken)` | Reading your diagram | आपके चित्र को पढ़ा जा रहा है | તમારી આકૃતિ વાંચી રહ્યા છીએ | | | | |
| `capture.prompt (spoken)` | Take a photo, choose an image, or pick a sample diagram. | फोटो लें, कोई छवि चुनें, या कोई नमूना चित्र चुनें। | ફોટો લો, ઇમેજ પસંદ કરો, અથવા નમૂના આકૃતિ પસંદ કરો. | | | | |
| `capture.sampleTriangle` | Sample: triangle | नमूना: त्रिभुज | નમૂનો: ત્રિકોણ | | | | |
| `capture.sampleSine` | Sample: sine graph | नमूना: साइन ग्राफ़ | નમૂનો: સાઇન આલેખ | | | | |
| `capture.sampleBarchart` | Sample: bar chart | नमूना: बार चार्ट | નમૂનો: સ્તંભ આલેખ | | | | |
| `capture.error (spoken)` | Something went wrong. Try again, or pick a sample. | कुछ गलत हो गया। पुनः प्रयास करें, या कोई नमूना चुनें। | કંઈક ખોટું થયું. ફરી પ્રયાસ કરો, અથવા કોઈ નમૂનો પસંદ કરો. | | | | Lane H-copy (task 92.5); machine-translated Hindi & Gujarati |
| `capture.errorSample (spoken)` | Could not open that sample. Please try again. | वह नमूना नहीं खोला जा सका। कृपया पुन: प्रयास करें। | તે નમૂનો ખોલી શકાયો નથી. કૃપા કરીને ફરી પ્રયાસ કરો. | | | | |
| `capture.errorType (spoken)` | That file type is not supported. Use a JPEG, PNG or WebP image. | वह फ़ाइल प्रकार समर्थित नहीं है। JPEG, PNG या WebP छवि का उपयोग करें। | તે ફાઇલ પ્રકાર સપોર્ટેડ નથી. JPEG, PNG અથવા WebP ઇમેજ વાપરો. | | | | |
| `capture.errorSize (spoken)` | That file is too large. Maximum is 10 megabytes. | वह फ़ाइल बहुत बड़ी है। अधिकतम 10 मेगाबाइट है। | તે ફાઇલ ખૂબ મોટી છે. મહત્તમ 10 મેગાબાઇટ છે. | | | | |
| `capture.errorSizeCamera (spoken)` | That photo is too large to open. Please try again. | वह फोटो बहुत बड़ी है। कृपया पुन: प्रयास करें। | તે ફોટો ખૂબ મોટો છે. કૃપા કરીને ફરી પ્રયાસ કરો. | | | | |
| `capture.busy (spoken)` | Still reading your diagram. Please wait. | चित्र अभी भी पढ़ा जा रहा है। कृपया प्रतीक्षा करें। | હજુ તમારી આકૃતિ વાંચી રહ્યા છીએ. કૃપા કરીને રાહ જુઓ. | | | | |
| `capture.errorEmpty (spoken)` | That file is empty. Please choose another image. | वह फ़ाइल खाली है। कृपया दूसरी छवि चुनें। | તે ફાઇલ ખાલી છે. કૃપા કરીને બીજી ઇમેજ પસંદ કરો. | | | | |
| `capture.errorBusy (spoken)` | I'm busy with other students right now. Try again in a minute. | मैं अभी अन्य विद्यार्थियों के साथ व्यस्त हूँ। एक मिनट में पुनः प्रयास करें। | હું અત્યારે અન્ય વિદ્યાર્થીઓ સાથે વ્યસ્ત છું. એક મિનિટમાં ફરી પ્રયાસ કરો. | | | | Lane H-copy (task 92.5); machine-translated Hindi & Gujarati |
| `capture.firstPagePdf (spoken)` | Using the first page of the PDF. | पीडीएफ के पहले पृष्ठ का उपयोग कर रहे हैं। | પીડીએફના પ્રથમ પાનાનો ઉપયોગ કરી રહ્યા છીએ. | | | | |
| `capture.errorPdfPassword (spoken)` | That PDF is password protected. | वह पीडीएफ पासवर्ड से सुरक्षित है। | તે પીડીએફ પાસવર્ડ સુરક્ષિત છે. | | | | |
| `capture.errorPdfInvalid (spoken)` | I couldn't open that PDF. Try a screenshot of the page. | मैं उस पीडीएफ को नहीं खोल सका। पृष्ठ का स्क्रीनशॉट आज़माएं। | હું તે પીડીએફ ખોલી શક્યો નથી. પાનાનો સ્ક્રીનશોટ અજમાવો. | | | | |
| `capture.errorPdfEmpty (spoken)` | That PDF has no pages. Please choose another diagram. | उस पीडीएफ में कोई पृष्ठ नहीं है। कृपया दूसरा चित्र चुनें। | તે પીડીએફમાં કોઈ પાના નથી. કૃપા કરીને બીજી આકૃતિ પસંદ કરો. | | | | |
| `capture.errorPdfTimeout (spoken)` | That PDF took too long to read. Try a screenshot of the page. | उस पीडीएफ को पढ़ने में बहुत समय लगा। पृष्ठ का स्क्रीनशॉट आज़माएं। | તે પીડીએફ વાંચવામાં ઘણો સમય લાગ્યો. સ્ક્રીનશોટ અજમાવો. | | | | |
| `capture.errorPdf (spoken)` | PDF files are not supported yet. Please upload a screenshot or photo of the page. | पीडीएफ फाइलें अभी समर्थित नहीं हैं। कृपया पृष्ठ का स्क्रीनशॉट या फोटो अपलोड करें। | પીડીએફ ફાઇલો હજી સપોર્ટેડ નથી. કૃપા કરીને સ્ક્રીનશોટ અથવા ફોટો અપલોડ કરો. | | | | |
| `capture.savedDiagrams` | Saved diagrams | सहेजे गए आरेख | સેવ કરેલ આકૃતિઓ | | | | |

---

## 4. Ask Screen & Voice Queries (`ask.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `ask.placeholder` | Type a question about the diagram… | चित्र के बारे में प्रश्न पूछें… | આકૃતિ વિશે પ્રશ્ન પૂછો… | | | | |
| `ask.button` | Ask | पूछें | પૂછો | | | | |
| `ask.send` | Send | भेजें | મોકલો | | | | |
| `ask.listening` | Listening... | सुन रहा हूँ... | સાંભળી રહ્યા છીએ... | | | | |
| `ask.thinking (spoken)` | Thinking... | सोच रहा हूँ... | વિચારી રહ્યા છીએ... | | | | |
| `ask.busy (spoken)` | Still answering the last question. Please wait. | पिछले प्रश्न का उत्तर अभी दिया जा रहा है। कृपया प्रतीक्षा करें। | હજુ પાછલા પ્રશ્નનો ઉત્તર આપી રહ્યા છીએ. કૃપા કરીને રાહ જુઓ. | | | | |
| `ask.errorNoSpeech (spoken)` | I didn't hear anything. Try again, or type your question in the box below the diagram. | मुझे कुछ सुनाई नहीं दिया। पुनः प्रयास करें, या चित्र के नीचे दिए गए बॉक्स में अपना प्रश्न टाइप करें। | મને કંઈ સંભળાયું નથી. ફરી પ્રયાસ કરો, અથવા આકૃતિ નીચેના બોક્સમાં તમારો પ્રશ્ન લખો. | | | | Lane H-copy (task 92.5); machine-translated Hindi & Gujarati |
| `ask.errorDenied (spoken)` | I can't use the microphone. You can allow it in the browser's site settings, or type your question in the box below the diagram. | मैं माइक्रोफ़ोन का उपयोग नहीं कर सकता। आप इसे ब्राउज़र की साइट सेटिंग्स में अनुमति दे सकते हैं, या चित्र के नीचे दिए गए बॉक्स में अपना प्रश्न टाइप करें। | હું માઇક્રોફોનનો ઉપયોગ કરી શકતો નથી. તમે તેને બ્રાઉઝરના સાઇટ સેટિંગ્સમાં મંજૂરી આપી શકો છો, અથવા આકૃતિ નીચેના બોક્સમાં તમારો પ્રશ્ન લખો. | | | | Lane H-copy (task 92.5); machine-translated Hindi & Gujarati |
| `ask.errorTimeout (spoken)` | That took too long. My brain is slow today. Try again, or type your question in the box below the diagram. | बहुत समय लग गया। पुनः प्रयास करें, या चित्र के नीचे दिए गए बॉक्स में अपना प्रश्न टाइप करें। | ઘણો સમય લાગી ગયો. ફરી પ્રયાસ કરો, અથવા આકૃતિ નીચેના બોક્સમાં તમારો પ્રશ્ન લખો. | | | | Lane H-copy (task 92.5); machine-translated Hindi & Gujarati |
| `ask.errorListenTimeout (spoken)` | I didn't hear anything. Try again, or type your question in the box below the diagram. | मुझे कुछ सुनाई नहीं दिया। पुनः प्रयास करें, या चित्र के नीचे दिए गए बॉक्स में अपना प्रश्न टाइप करें। | મને કંઈ સંભળાયું નથી. ફરી પ્રયાસ કરો, અથવા આકૃતિ નીચેના બોક્સમાં તમારો પ્રશ્ન લખો. | | | | Lane H-copy (task 92.5); machine-translated Hindi & Gujarati |
| `ask.errorServer (spoken)` | I couldn't get an answer. Try again in a few seconds, or type your question in the box below the diagram. | मुझे कोई उत्तर नहीं मिल सका। कुछ सेकंड में पुनः प्रयास करें, या चित्र के नीचे दिए गए बॉक्स में अपना प्रश्न टाइप करें। | મને કોઈ ઉત્તર મળી શક્યો નહીં. થોડી સેકંડમાં ફરી પ્રયાસ કરો, અથવા આકૃતિ નીચેના બોક્સમાં તમારો પ્રશ્ન લખો. | | | | Lane H-copy (task 92.5); machine-translated Hindi & Gujarati |
| `ask.errorOffline (spoken)` | I can't reach the internet. Check your connection and try again. Samples still work. | इंटरनेट से संपर्क नहीं हो पा रहा है। अपना कनेक्शन जांचें और पुनः प्रयास करें। नमूने अभी भी काम करते हैं। | ઇન્ટરનેટ સાથે જોડાણ થઈ શકતું નથી. તમારું જોડાણ તપાસો અને ફરી પ્રયાસ કરો. નમૂનાઓ હજુ પણ કામ કરે છે. | | | | Lane H-copy (task 92.5); machine-translated Hindi & Gujarati |
| `ask.errorServerUnreachable (spoken)` | I couldn't reach the answer service. Try again in a few seconds, or type your question in the box below the diagram. | मैं उत्तर देने वाली सेवा तक नहीं पहुँच सका। कुछ सेकंड में पुनः प्रयास करें, या चित्र के नीचे दिए गए बॉक्स में अपना प्रश्न टाइप करें। | હું જવાબ આપતી સેવા સુધી પહોંચી શક્યો નહીં. થોડી સેકંડમાં ફરી પ્રયાસ કરો, અથવા આકૃતિ નીચેના બોક્સમાં તમારો પ્રશ્ન લખો. | | | | Lane F1 (task 96); machine-translated Hindi & Gujarati |
| `ask.errorFailed (spoken)` | I missed that. Try again, or type your question in the box below the diagram. | मुझसे वह छूट गया। पुनः प्रयास करें, या चित्र के नीचे दिए गए बॉक्स में अपना प्रश्न टाइप करें। | હું તે સાંભળી શક્યો નહીં. ફરી પ્રયાસ કરો, અથવા આકૃતિ નીચેના બોક્સમાં તમારો પ્રશ્ન લખો. | | | | Lane H-copy (task 92.5); machine-translated Hindi & Gujarati |
| `ask.errorUnsupported (spoken)` | Speech recognition is not supported. You can type your question. | वाणी पहचान समर्थित नहीं है। आप अपना प्रश्न टाइप कर सकते हैं। | વાણી ઓળખ સપોર્ટેડ નથી. તમે તમારો પ્રશ્ન લખી શકો છો. | | | | |
| `ask.errorEmpty (spoken)` | Please enter a question. | कृपया एक प्रश्न दर्ज करें। | કૃપા કરીને પ્રશ્ન દાખલ કરો. | | | | |

---

## 5. Raw Mode Announcement (`raw.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `raw.announce (spoken)` | I couldn't fully read this diagram. You can still feel its outlines. | मैं इस चित्र को पूरी तरह नहीं पढ़ सका। आप अभी भी इसकी रूपरेखा महसूस कर सकते हैं। | હું આ આકૃતિ સંપૂર્ણ રીતે વાંચી શક્યો નથી. તમે હજી પણ તેની રૂપરેખા અનુભવી શકો છો. | | | | |

---

## 6. Common Controls & Banners (`common.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `common.vibrationUnsupported` | Vibration is not supported. Use Chrome on Android for full haptics. | कंपन समर्थित नहीं है। पूर्ण हैप्टिक्स के लिए एंड्रॉइड पर क्रोम का उपयोग करें। | વાઇબ્રેશન સપોર્ટેડ નથી. સંપૂર્ણ હેપ્ટિક્સ માટે Android પર Chrome વાપરો. | | | | |
| `common.back` | Back | वापस | પાછા | | | | |

---

## 7. Explore Mode Navigation (`explore.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `explore.gestureHint (spoken)` | Double-tap and hold, then drag to feel the diagram. You start at the centre. | डबल-टैप करके दबाए रखें, फिर चित्र महसूस करने के लिए खींचें। आप केंद्र से शुरू करते हैं। | ડબલ-ટેપ કરીને દબાવી રાખો, પછી આકૃતિ અનુભવવા માટે ખેંચો. તમે કેન્દ્રથી શરૂ કરો છો. | | | | |
| `explore.backHint (spoken)` | Press Back to leave. | वापस जाने के लिए बैक दबाएं। | પાછા જવા માટે બેક દબાવો. | | | | |
| `explore.centre (spoken)` | Centre. | केंद्र। | કેન્દ્ર. | | | | |
| `vertex.unlabelled (spoken)` | Point {id} | बिंदु {id} | બિંદુ {id} | | | | |
| `explore.xAxis (spoken)` | x-axis | x-अक्ष | x-અક્ષ | | | | |
| `explore.yAxis (spoken)` | y-axis | y-अक्ष | y-અક્ષ | | | | |
| `explore.debugWaiting` | Relative cursor: waiting for touch | सापेक्ष कर्सर: स्पर्श की प्रतीक्षा | સાપેક્ષ કર્સર: સ્પર્શની રાહ | | | | |
| `explore.debugOffset` | First hold: dx={dx}px, dy={dy}px from centre | पहला स्पर्श: dx={dx}px, dy={dy}px केंद्र से | પ્રથમ સ્પર્શ: dx={dx}px, dy={dy}px કેન્દ્રથી | | | | keep {dx}, {dy} |
| `explore.correct` | Correct | सुधारें | સુધારો | | | | |

---

## 8. Teacher Correction Mode (`correct.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `correct.title` | Teacher Correction | शिक्षक सुधार | શિક્ષક સુધારણા | | | | |
| `correct.intro (spoken)` | Correction mode. Tap elements to select, drag points to adjust, and save when done. | सुधार मोड। चुनने के लिए तत्वों पर टैप करें, समायोजित करने के लिए बिंदुओं को खींचें, और पूरा होने पर सहेजें। | સુધારણા મોડ. પસંદ કરવા માટે ઘટકો પર ટેપ કરો, ગોઠવવા માટે બિંદુઓને ખેંચો અને પૂર્ણ થાય ત્યારે સાચવો. | | | | |
| `correct.save` | Save | सहेजें | સાચવો | | | | |
| `correct.undo (spoken)` | Undo | पूर्ववत करें | પૂર્વવત્ કરો | | | | |
| `correct.redo (spoken)` | Redo | फिर से करें | ફરીથી કરો | | | | |
| `correct.delete` | Delete | हटाएं | કાઢી નાખો | | | | |
| `correct.label` | Label | लेबल | લેબલ | | | | |
| `correct.applyLabel` | Apply label | लेबल लागू करें | લેબલ લાગુ કરો | | | | |
| `correct.pointMoved (spoken)` | Moved point | बिंदु स्थानांतरित किया | બિંદુ ખસેડ્યું | | | | |
| `correct.pointDeleted (spoken)` | Deleted point | बिंदु हटाया गया | બિંદુ કાઢી નાખ્યું | | | | |
| `correct.segmentDeleted (spoken)` | Deleted line | रेखा हटाई गई | રેખા કાઢી નાખી | | | | |
| `correct.labelUpdated (spoken)` | Label updated | लेबल अपडेट किया गया | લેબલ અપડેટ થયું | | | | |
| `correct.labelEmpty (spoken)` | Label cannot be empty. | लेबल खाली नहीं हो सकता। | લેબલ ખાલી હોઈ શકે નહીં. | | | | |
| `correct.validating (spoken)` | Validating diagram… | आरेख का सत्यापन किया जा रहा है… | આકૃતિની ચકાસણી થઈ રહી છે… | | | | |
| `correct.saved (spoken)` | Corrections saved. | सुधार सहेजे गए। | સુધારા સાચવવામાં આવ્યા. | | | | |
| `correct.validationFailed (spoken)` | Validation failed: {errors} | सत्यापन विफल: {errors} | ચકાસણી નિષ્ફળ: {errors} | | | | keep {errors} |
| `correct.noSelection (spoken)` | No element selected | कोई तत्व चयनित नहीं है | કોઈ ઘટક પસંદ કરેલ નથી | | | | |
| `correct.selectedPoint (spoken)` | Selected point | चयनित बिंदु | પસંદ કરેલ બિંદુ | | | | |
| `correct.selectedSegment (spoken)` | Selected line | चयनित रेखा | પસંદ કરેલ રેખા | | | | |
| `correct.photoOverlay` | Original photo with diagram overlay | आरेख ओवरले के साथ मूल फोटो | આકૃતિ ઓવરલે સાથે મૂળ ફોટો | | | | |
| `correct.cancel` | Cancel | रद्द करें | રદ કરો | | | | |

---

## 9. Saved Diagrams Library (`saved.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `saved.heading (spoken)` | Saved diagrams | सहेजे गए आरेख | સેવ કરેલ આકૃતિઓ | | | | |
| `saved.empty (spoken)` | No saved diagrams yet. | अभी कोई सहेजा गया आरेख नहीं। | હજી કોઈ સેવ કરેલ આકૃતિ નથી. | | | | |
| `saved.open` | Open | खोलें | ખોલો | | | | |
| `saved.delete` | Delete | हटाएं | ભૂંસો | | | | |
| `saved.pin` | Pin | पिन करें | પિન કરો | | | | |
| `saved.unpin` | Unpin | पिन हटाएं | પિન દૂર કરો | | | | |
| `saved.pinned` | Pinned | पिन किया गया | પિન કર્યું | | | | |
| `saved.back` | Back to Capture | कैप्चर पर वापस | કેપ્ચર પર પાછા | | | | |
| `saved.opened (spoken)` | Opening {title}. | {title} खोल रहे हैं। | {title} ખોલી રહ્યા છીએ. | | | | keep {title} |
| `saved.deleted (spoken)` | Deleted {title}. | {title} हटा दिया। | {title} ભૂંસી નાખ્યું. | | | | keep {title} |
| `saved.pinned.announced (spoken)` | {title} pinned. | {title} पिन किया गया। | {title} પિન કર્યું. | | | | keep {title} |
| `saved.unpinned.announced (spoken)` | {title} unpinned. | {title} अनपिन किया गया। | {title} અનપિન કર્યું. | | | | keep {title} |
| `saved.errorSave (spoken)` | Could not save this diagram. | यह आरेख सहेजा नहीं जा सका। | આ આકૃતિ સેવ થઈ શકી નહીં. | | | | |
| `saved.errorStorageUnavailable (spoken)` | Saving is unavailable on this device. | इस डिवाइस पर सहेजना उपलब्ध नहीं है। | આ ઉપકરણ પર સેવ કરવું ઉપલબ્ધ નથી. | | | | |
| `saved.errorAllPinned (spoken)` | Could not save: all slots are pinned. | सहेजा नहीं जा सका: सभी स्लॉट पिन हैं। | સેવ ન થઈ: બધા સ્લૉટ પિન છે. | | | | |
| `saved.errorLoad (spoken)` | Could not load saved diagrams. | सहेजे गए आरेख लोड नहीं हो सके। | સેવ કરેલ આકૃતિઓ લોડ થઈ શકી નહીં. | | | | |
| `saved.errorDelete (spoken)` | Could not delete that diagram. | वह आरेख हटाया नहीं जा सका। | તે આકૃતિ ભૂંસી ન શકાઈ. | | | | |
| `saved.deleteConfirm (spoken)` | Delete {title}? Tap confirm to delete. | {title} हटाएं? हटाने के लिए पुष्टि करें पर टैप करें। | {title} ભૂંસવું છે? ખાતરી કરવા માટે ટેપ કરો. | | | | keep {title} |
| `saved.confirmDelete` | Confirm delete | हटाने की पुष्टि करें | ભૂંસવાની ખાતરી કરો | | | | |
| `saved.cancel` | Cancel | रद्द करें | રદ કરો | | | | |
| `saved.cancelled (spoken)` | Delete cancelled. | हटाना रद्द कर दिया गया। | ભૂંસવાનું રદ કર્યું. | | | | |

---

## 10. Speech Rate Settings (`rate.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `rate.label` | Speech rate | बोलने की गति | વાણી ગતિ | | | | |
| `rate.slow (spoken)` | Slow speech | धीमी गति | ધીમી વાણી | | | | |
| `rate.normal (spoken)` | Normal speech | सामान्य गति | સામાન્ય વાણી | | | | |
| `rate.fast (spoken)` | Fast speech | तेज़ गति | ઝડપી વાણી | | | | |
| `rate.setSlow (spoken)` | Speech rate set to slow. | बोलने की गति धीमी कर दी गई है। | વાણી ગતિ ધીમી કરી દેવામાં આવી છે. | | | | |
| `rate.setNormal (spoken)` | Speech rate set to normal. | बोलने की गति सामान्य कर दी गई है। | વાણી ગતિ સામાન્ય કરી દેવામાં આવી છે. | | | | |
| `rate.setFast (spoken)` | Speech rate set to fast. | बोलने की गति तेज़ कर दी गई है। | વાણી ગતિ ઝડપી કરી દેવામાં આવી છે. | | | | |

---

## 11. Language Preference (`lang.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `lang.label` | Language | भाषा | ભાષા | | | | |
| `lang.en` | English | अंग्रेज़ी | અંગ્રેજી | | | | |
| `lang.hi` | Hindi | हिन्दी | હિન્દી | | | | |
| `lang.gu` | Gujarati | गुजराती | ગુજરાતી | | | | |
| `lang.changedEn (spoken)` | Language set to English. | Language set to English. | Language set to English. | | | | |
| `lang.changedHi (spoken)` | भाषा हिंदी में सेट की गई। | भाषा हिंदी में सेट की गई। | भाषा हिंदी में सेट की गई। | | | | |
| `lang.changedGu (spoken)` | ભાષા ગુજરાતીમાં સેટ થઈ. | ભાષા ગુજરાતીમાં સેટ થઈ. | ભાષા ગુજરાતીમાં સેટ થઈ. | | | | |

---

## 12. Voice & Speech Engine Notices (`speech.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `speech.noVoiceNotice` | I don't have a {lang} voice on this phone, so I'll use my default voice for now. | {lang} के लिए कोई सिस्टम आवाज़ नहीं मिली। डिफ़ॉल्ट आवाज़ का उपयोग कर रहे हैं। | {lang} માટે કોઈ સિસ્ટમ અવાજ મળ્યો નથી. મૂળભૂત અવાજનો ઉપયોગ થઈ રહ્યો છે. | | | | keep {lang}; machine-translated Hindi & Gujarati |

---

## 13. Voice Commands (`commands.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `commands.button` | Voice command | ध्वनि कमांड | વૉઇસ કમાન્ડ | | | | |
| `commands.help (spoken)` | Available commands: where am I, repeat, next corner, describe, rate, help. | उपलब्ध कमांड: कहाँ हूँ मैं, दोहराएं, अगला कोना, वर्णन करें, गति, मदद। | ઉપલબ્ધ કમાન્ડ્સ: હું ક્યાં છું, ફરી બોલો, આગળનો ખૂણો, વર્ણન કરો, ગતિ, મદદ. | | | | |
| `commands.noSpoken (spoken)` | Nothing has been spoken yet. | अभी तक कुछ नहीं बोला गया है। | હજુ સુધી કંઈ બોલાયું નથી. | | | | |
| `commands.noPoints (spoken)` | This diagram has no labelled corners. | इस चित्र में कोई लेबल वाले कोने नहीं हैं। | આ આકૃતિમાં કોઈ લેબલવાળા ખૂણા નથી. | | | | |
| `commands.cornerAnnounce (spoken)` | Corner {index} of {total}: Point {label} at {pos}. | कोना {index}/{total}: बिंदु {label}, स्थिति {pos}। | ખૂણો {index}/{total}: બિંદુ {label}, સ્થાન {pos}. | | | | keep {index}, {total}, {label}, {pos} |
| `commands.whereNearVertex (spoken)` | Near Point {label}, {pos}. | बिंदु {label} के पास, {pos}। | બિંદુ {label} નજીક, {pos}. | | | | keep {label}, {pos} |
| `commands.whereNearLine` | Near line {label}, {pos}. | रेखा {label} के पास, {pos}। | રેખા {label} નજીક, {pos}. | | | | keep {label}, {pos} |
| `commands.whereEmpty (spoken)` | In open space, {pos}. | खाली जगह में, {pos}। | ખુલ્લી જગ્યામાં, {pos}. | | | | keep {pos} |
| `commands.describe (spoken)` | Diagram: {title}. {facts} | चित्र: {title}। {facts} | આકૃતિ: {title}. {facts} | | | | keep {title}, {facts} |
| `commands.noFacts (spoken)` | No extra facts available. | कोई अतिरिक्त तथ्य उपलब्ध नहीं हैं। | કોઈ વધારાની વિગતો ઉપલબ્ધ નથી. | | | | |
| `commands.unrecognized (spoken)` | Command not recognized. Say help for commands. | कमांड समझ में नहीं आया। कमांड जानने के लिए मदद बोलें। | કમાન્ડ સમજાયો નથી. કમાન્ડ જાણવા માટે મદદ બોલો. | | | | |

---

## 14. Coarse Spatial Positions (`pos.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `pos.centre (spoken)` | centre | केंद्र | કેન્દ્ર | | | | |
| `pos.topLeft (spoken)` | top left | ऊपर बाएँ | ઉપર ડાબે | | | | |
| `pos.topRight (spoken)` | top right | ऊपर दाएँ | ઉપર જમણે | | | | |
| `pos.bottomLeft (spoken)` | bottom left | नीचे बाएँ | નીચે ડાબે | | | | |
| `pos.bottomRight (spoken)` | bottom right | नीचे दाएँ | નીચે જમણે | | | | |
| `pos.top (spoken)` | top | ऊपर | ઉપર | | | | |
| `pos.bottom (spoken)` | bottom | नीचे | નીચે | | | | |
| `pos.left (spoken)` | left | बाएँ | ડાબે | | | | |
| `pos.right (spoken)` | right | दाएँ | જમણે | | | | |

---

## 15. Svara Creature Voice Controls (`svara.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `svara.skip` | Tap to skip creature voice. | जीव की आवाज़ छोड़ने के लिए टैप करें। | અવાજ છોડવા માટે ટેપ કરો. | | | | |

---

## 16. Diagnostic & Debugging Panel (`debug.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `debug.title` | Ghost Touch debug | घोस्ट टच डिबग | ગોસ્ટ ટચ ડિબગ | | | | |
| `debug.ready` | Tap any button to test it. | परीक्षण के लिए किसी भी बटन पर टैप करें। | ચકાસણી માટે કોઈપણ બટન પર ટેપ કરો. | | | | |
| `debug.vibration` | Vibration API | वाइब्रेशन एपीआई | વાઇબ્રેશન API | | | | |
| `debug.audio` | Audio | ऑडियो | ઓડિયો | | | | |
| `debug.speechOut` | Speech output | आवाज़ आउटपुट | વાણી આઉટપુટ | | | | |
| `debug.speechIn` | Speech input | आवाज़ इनपुट | વાણી ઇનપુટ | | | | |
| `debug.supported` | supported | समर्थित | સપોર્ટેડ | | | | |
| `debug.notSupported` | NOT supported (use Chrome on Android) | समर्थित नहीं है (एंड्रॉइड पर क्रोम का उपयोग करें) | સપોર્ટેડ નથી (Android પર Chrome વાપરો) | | | | |
| `debug.yes` | yes | हाँ | હા | | | | |
| `debug.no` | no | नहीं | ના | | | | |
| `debug.returned` | returned | लौटाया गया | પરત આવ્યું | | | | |
| `debug.tone` | Tone | टोन | ટોન | | | | |
| `debug.toneOff` | Tone off | टोन बंद | ટોન બંધ | | | | |
| `debug.stopped` | Vibration stopped | वाइब्रेशन बंद | વાઇબ્રેશન બંધ | | | | |
| `debug.listening` | Listening... | सुन रहा हूँ... | સાંભળી રહ્યા છીએ... | | | | |
| `debug.heard` | Heard: | सुना गया: | સાંભળ્યું: | | | | |
| `debug.listenFailed` | Listen failed: | सुनने में विफल: | સાંભળવામાં નિષ્ફળ: | | | | |
| `debug.sample (spoken)` | Point B. This is a speech test. | बिंदु B। यह एक वाणी परीक्षण है। | બિંદુ B. આ એક વાણી પરીક્ષણ છે. | | | | |
| `debug.btnLine` | Line buzz | रेखा बज़ | લાઇન બઝ | | | | |
| `debug.btnCorner` | Corner pattern | कोना पैटर्न | ખૂણો પેટર્ન | | | | |
| `debug.btnStop` | Stop vibration | वाइब्रेशन रोकें | વાઇબ્રેશન બંધ | | | | |
| `debug.btnToneLow` | Tone low | कम टोन | ધીમો ટોન | | | | |
| `debug.btnToneHigh` | Tone high | उच्च टोन | ઊંચો ટોન | | | | |
| `debug.btnToneOff` | Tone off | टोन बंद | ટોન બંધ | | | | |
| `debug.btnBeep` | Beep | बीप | બીપ | | | | |
| `debug.btnSpeak` | Speak sample | नमूना बोलें | નમૂનો બોલો | | | | |
| `debug.btnListen` | Listen | सुनें | સાંભળો | | | | |

---

## 17. Frankenstein Laboratory Theme (`lab.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `lab.start.wake` | Wake the creature | जीव को जगाएं | પ્રાણીને જગાડો | | | | |
| `lab.start.tagline` | Feel diagrams you can't see | वे चित्र महसूस करें जो आप देख नहीं सकते | જે આકૃતિઓ તમે જોઈ શકતા નથી તેને સ્પર્શથી અનુભવો | | | | |
| `lab.start.subhint` | TalkBack & touch ready | टॉकबैक और स्पर्श तैयार | ટોકબેક અને સ્પર્શ તૈયાર | | | | |
| `lab.organ.nerves.title` | Nerves | तंत्रिकाएं | ચેતાઓ | | | | |
| `lab.organ.nerves.line` | Feel lines and corners as vibration | रेखाओं और कोनों को कंपन के रूप में महसूस करें | રેખાઓ અને ખૂણાઓને વાઇબ્રેશન તરીકે અનુભવો | | | | |
| `lab.organ.eyes.title` | Eyes | आंखें | આંખો | | | | |
| `lab.organ.eyes.line` | AI reads your diagram | एआई आपके चित्र को पढ़ता है | AI તમારી આકૃતિ વાંચે છે | | | | |
| `lab.organ.voice.title` | Voice | आवाज़ | અવાજ | | | | |
| `lab.organ.voice.line` | Tones and speech tell you more | टोन और आवाज़ आपको अधिक बताते हैं | ટોન અને વાણી તમને વધુ વિગત જણાવે છે | | | | |
| `lab.settings.button` | Settings: {lang}, {rate} | सेटिंग्स: {lang}, {rate} | સેટિંગ્સ: {lang}, {rate} | | | | keep {lang}, {rate} |
| `lab.settings.title` | Lab settings | लैब सेटिंग्स | લેબ સેટિંગ્સ | | | | |
| `lab.settings.close` | Close settings | सेटिंग्स बंद करें | સેટિંગ્સ બંધ કરો | | | | |
| `lab.settings.language` | Language | भाषा | ભાષા | | | | |
| `lab.settings.rate` | Speech speed | बोलने की गति | વાણી ગતિ | | | | |
| `lab.settings.opened (spoken)` | Lab settings opened | लैब सेटिंग्स खुली | લેબ સેટિંગ્સ ખુલી | | | | |
| `lab.settings.closed (spoken)` | Lab settings closed | लैब सेटिंग्स बंद | લેબ સેટિંગ્સ બંધ | | | | |
| `lab.loading.title` | The lab is powering up | प्रयोगशाला चालू हो रही है | લેબ ચાલુ થઈ રહી છે | | | | |
| `lab.loading.hint` | Stitching the creature eyes to your diagram. | आपके चित्र को पढ़ा जा रहा है… | તમારી આકૃતિ વાંચી રહ્યા છીએ… | | | | Lane S2 (Requirement 56); screen only |
| `lab.raw.notice` | The creature's eyes are blurry — you can still feel the outlines. | जीव की आंखें धुंधली हैं — आप अभी भी रूपरेखा महसूस कर सकते हैं। | પ્રાણીની આંખો ઝાંખી છે — તમે હજી પણ રૂપરેખા અનુભવી શકો છો। | | | | |
| `lab.specimen.triangle` | Right triangle | समकोण त्रिभुज | કાટકોણ ત્રિકોણ | | | | |
| `lab.specimen.sine` | Sine wave | साइन तरंग | સાઇન તરંગ | | | | |
| `lab.specimen.bars` | Bar chart | बार चार्ट | સ્તંભ આલેખ | | | | |
| `lab.empty.saved` | No saved diagrams yet. Take a photo and save one. | अभी कोई सहेजा गया चित्र नहीं है। एक फोटो लें और सहेजें। | હજી કોઈ સેવ કરેલી આકૃતિ નથી. ફોટો લો અને સેવ કરો. | | | | |
| `lab.empty.generic` | Nothing here yet. | यहाँ अभी कुछ नहीं है। | અહીં હજી કંઈ નથી. | | | | |

---

## 18. Teacher Share & Student Open (`share.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `share.verified` | Verified | सत्यापित | પ્રમાણિત | | | | |
| `share.verifiedBy (spoken)` | Verified by {name} | {name} द्वारा सत्यापित | {name} દ્વારા પ્રમાણિત | | | | keep {name} |
| `share.readNote` | Read note | नोट पढ़ें | નોંધ વાંચો | | | | |
| `share.hideNote` | Hide note | नोट छिपाएं | નોંધ છુપાવો | | | | |
| `share.goToStart` | Go to start | शुरुआत पर जाएं | શરૂઆત પર જાઓ | | | | |
| `share.honesty` | Verified means a person reviewed this diagram. It is not cryptographic proof. | सत्यापित का अर्थ है कि किसी व्यक्ति ने इस आरेख की समीक्षा की है। यह कोई क्रिप्टोग्राफ़िक प्रमाण नहीं है। | પ્રમાણિતનો અર્થ એ છે કે કોઈ વ્યક્તિએ આ આકૃતિની સમીક્ષા કરી છે. તે કોઈ ક્રિપ્ટોગ્રાફિક પુરાવો નથી. | | | | |
| `share.error.title` | Could not open diagram | आरेख नहीं खोला जा सका | આકૃતિ ખોલી શકાઈ નથી | | | | |
| `share.error.tooLarge (spoken)` | This shared link is too large to open. | यह साझा किया गया लिंक खोलने के लिए बहुत बड़ा है। | આ શેર કરેલી લિંક ખોલવા માટે ખૂબ મોટી છે. | | | | |
| `share.error.badFormat (spoken)` | This shared link is corrupted or incomplete. | यह साझा किया गया लिंक दूषित या अधूरा है। | આ શેર કરેલી લિંક ખરાબ થયેલી અથવા અધૂરી છે. | | | | |
| `share.error.badVersion (spoken)` | This shared link was created by an incompatible version. | यह साझा किया गया लिंक एक असंगत संस्करण द्वारा बनाया गया था। | આ શેર કરેલી લિંક અસંગત સંસ્કરણ દ્વારા બનાવવામાં આવી હતી. | | | | |
| `share.error.badScene (spoken)` | This shared diagram could not be read. | यह साझा किया गया आरेख पढ़ा नहीं जा सका। | આ શેર કરેલી આકૃતિ વાંચી શકાઈ નથી. | | | | |
| `share.error.empty (spoken)` | This shared link has no diagram. | इस साझा किए गए लिंक में कोई आरेख नहीं है। | આ શેર કરેલી લિંકમાં કોઈ આકૃતિ નથી. | | | | |
| `share.error.generic (spoken)` | Something went wrong opening this shared link. | इस साझा किए गए लिंक को खोलने में कुछ गलत हो गया। | આ શેર કરેલી લિંક ખોલવામાં કંઈક ખોટું થયું. | | | | |

---

## 22. Ask Accuracy & Semantic Explanations (`guide.semantic.accuracy.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `guide.semantic.tie.tallestBar (spoken)` | There is a tie for the tallest bar between {labels}. | सबसे ऊँचे बार में {labels} के बीच बराबरी है। | સૌથી ઊંચા બારમાં {labels} વચ્ચે બરાબરી છે. | | | | |
| `guide.semantic.tie.shortestBar (spoken)` | There is a tie for the shortest bar between {labels}. | सबसे छोटे बार में {labels} के बीच बराबरी है। | સૌથી નાના બારમાં {labels} વચ્ચે બરાબરી છે. | | | | |
| `guide.semantic.mismatch.tallestBar (spoken)` | The tallest bar by value is {val_lbl}, but {h_lbl} is tallest in height at the {pos}. | मान के अनुसार सबसे ऊँचा बार {val_lbl} है, लेकिन ऊँचाई में {pos} पर {h_lbl} सबसे बड़ा है। | મૂલ્ય મુજબ સૌથી ઊંચો બાર {val_lbl} છે, પરંતુ ઊંચાઈમાં {pos} પર {h_lbl} સૌથી મોટો છે. | | | | |
| `guide.semantic.mismatch.shortestBar (spoken)` | The shortest bar by value is {val_lbl}, but {h_lbl} is shortest in height at the {pos}. | मान के अनुसार सबसे छोटा बार {val_lbl} है, लेकिन ऊँचाई में {pos} पर {h_lbl} सबसे छोटा है। | મૂલ્ય મુજબ સૌથી નાનો બાર {val_lbl} છે, પરંતુ ઊંચાઈમાં {pos} પર {h_lbl} સૌથી નાનો છે. | | | | |
| `guide.semantic.highestPoint (spoken)` | The highest point {label} is at the {pos}. | सबसे ऊँचा बिंदु {label}, {pos} है। | સૌથી ઊંચું બિંદુ {label}, {pos} છે. | | | | |
| `guide.semantic.lowestPoint (spoken)` | The lowest point {label} is at the {pos}. | सबसे निचला बिंदु {label}, {pos} है। | સૌથી નીચું બિંદુ {label}, {pos} છે. | | | | |

---

## 23. Internationalisation Fixes (Lane k8-i18n)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `guide.semantic.label.peak (spoken)` | peak | शिखर | શિખર | | | | needs native review |
| `guide.semantic.label.trough (spoken)` | lowest point | न्यूनतम बिंदु | સૌથી નીચું બિંદુ | | | | needs native review |
| `guide.semantic.label.origin (spoken)` | origin | मूल बिंदु | ઉદ્ભવ બિંદુ | | | | needs native review |
| `commands.cornerAnnounce (spoken)` | Corner {index} of {total}: Point {label} at {pos}. | कोना {total} में से {index}: बिंदु {label}, स्थिति {pos}। | ખૂણો {total} માંથી {index}: બિંદુ {label}, સ્થાન {pos}. | | | | needs native review (conversational phrasing replacing fraction slash) |
| `guide.semantic.none.trough (spoken)` | There is no lowest point in this diagram. | इस आरेख में कोई न्यूनतम बिंदु नहीं है। | આ આકૃતિમાં કોઈ સૌથી નીચું બિંદુ નથી. | | | | needs native review (Gujarati neuter gender agreement) |
| `backend.semantic.trough.answer (spoken)` | The lowest point is at the {pos}. | सबसे निचला बिंदु {pos} है। | સૌથી નીચું બિંદુ {pos} છે. | | | | needs native review (backend Gujarati neuter gender agreement) |
| `backend.semantic.trough.absence (spoken)` | There is no lowest point in this diagram. | इस आरेख में कोई निचला बिंदु नहीं है। | આ આકૃતિમાં કોઈ નીચું બિંદુ નથી. | | | | needs native review (backend Gujarati neuter gender agreement) |


---

## 19. Suspicious Strings (Automated Analysis & Review Hints)

The following items were identified during static codebase analysis as potentially problematic machine translations. These are provided as **hints only** for the native reviewer; the source code has **not** been modified.

### 1. Identical Text / Untranslated Across Languages
- **`lang.changedEn`**:
  - English: `Language set to English.`
  - Hindi: `Language set to English.` (Untranslated English string retained in Hindi table).
  - Gujarati: `Language set to English.` (Untranslated English string retained in Gujarati table).
  - *Recommendation:* When the user switches to English, should the spoken confirmation in Hindi be something like "भाषा अंग्रेज़ी में सेट की गई।", or is English expected? Note that `lang.changedHi` and `lang.changedGu` are also identical across all three tables (each speaking the target language confirmation).

### 2. Missing Script / English Latin Script in Indic Tables
- **`common.vibrationUnsupported` & `start.noVibration`**:
  - In Hindi, "Android" and "Chrome" are transliterated in Devanagari (`एंड्रॉइड पर क्रोम`).
  - In Gujarati, "Android" and "Chrome" are left in Latin English script (`Android પર Chrome`). Reviewer should verify if Latin script or Gujarati transliteration (`એન્ડ્રોઇડ પર ક્રોમ`) is preferred for TTS engines.
- **`debug.vibration`**:
  - Hindi transliterates "API" into Devanagari: `वाइब्रेशन एपीआई`.
  - Gujarati leaves "API" in Latin script: `વાઇબ્રેશન API`.
- **`lab.organ.eyes.line`**:
  - Hindi transliterates "AI" into Devanagari: `एआई आपके चित्र को पढ़ता है`.
  - Gujarati keeps "AI" in Latin script: `AI તમારી આકૃતિ વાંચે છે`.
- **`debug.notSupported`**:
  - Hindi: `(एंड्रॉइड पर क्रोम का उपयोग करें)` (Devanagari).
  - Gujarati: `(Android પર Chrome વાપરો)` (Latin script).
- **`debug.sample`**:
  - Both Hindi (`बिंदु B।`) and Gujarati (`બિંદુ B.`) contain Latin character `B`.
- **`explore.xAxis` & `explore.yAxis`**:
  - Hindi (`x-अक्ष`, `y-अक्ष`) and Gujarati (`x-અક્ષ`, `y-અક્ષ`) retain Latin letters `x` and `y`. While standard for math coordinate axes, reviewer should verify how native speech synthesizers pronounce these when hyphenated.

### 3. Inconsistent Vocabulary & Terminology
- **Diagram Translation Inconsistency in Hindi (`चित्र` vs `आरेख`):**
  - General UI & Explore use `चित्र` (picture/image): e.g. `capture.samples` (`नमूना चित्र`), `ask.placeholder` (`चित्र के बारे में प्रश्न पूछें…`), `lab.empty.saved` (`सहेजा गया चित्र`).
  - Correct & Saved modes use `आरेख` (diagram): e.g. `correct.validating` (`आरेख का सत्यापन...`), `correct.photoOverlay` (`आरेख ओवरले...`), `saved.heading` (`सहेजे गए आरेख`), `saved.empty` (`सहेजा गया आरेख`).
  - *Review Hint:* A STEM educational tool usually prefers a consistent term (e.g., `आरेख` or `चित्र`).
- **Save / Delete Inconsistency in Gujarati:**
  - "Save": `correct.save` uses pure Gujarati `સાચવો`, while `saved.*` and `lab.empty.saved` consistently use the English transliteration `સેવ` (`સેવ કરેલ આકૃતિઓ`, `સેવ કરવું`, `સેવ થઈ`).
  - "Delete": `correct.delete` uses `કાઢી નાખો` (remove/delete), whereas `saved.delete` uses `ભૂંસો` (literally "erase/wipe off"). Reviewer should check if `ભૂંસો` sounds natural or colloquial for deleting a saved file.
- **Creature Translation (`जीव` vs `પ્રાણી`):**
  - In English, the app features a Frankenstein phone "creature".
  - Hindi uses `जीव` (`जीव को जगाएं`, `जीव की आंखें धुंधली हैं`, `जीव की आवाज़`).
  - Gujarati uses `પ્રાણી` (`પ્રાણીને જગાડો`, `પ્રાણીની આંખો ઝાંખી છે`). Note that `પ્રાણી` typically means an animal/beast rather than an invention/creature.
  - In `svara.skip`, Gujarati completely drops the word creature (`અવાજ છોડવા માટે ટેપ કરો.` vs Hindi `जीव की आवाज़ छोड़ने के लिए टैप करें।`).
- **Laboratory Translation:**
  - In Hindi: `lab.settings.title` uses transliterated `लैब` (`लैब सेटिंग्स`), but `lab.loading.title` switches to formal Sanskritized `प्रयोगशाला` (`प्रयोगशाला चालू हो रही है`).
  - In Gujarati: Consistently uses `લેબ` (`લેબ સેટિંગ્સ`, `લેબ ચાલુ થઈ રહી છે`).

### 4. Placeholder & Formatting Discrepancies
- **`commands.cornerAnnounce`**:
  - English: `Corner {index} of {total}: Point {label} at {pos}.`
  - Hindi: `कोना {index}/{total}: बिंदु {label}, स्थिति {pos}।` (Uses fraction slash `{index}/{total}` and inserts `स्थिति` before `{pos}`).
  - Gujarati: `ખૂણો {index}/{total}: બિંદુ {label}, સ્થાન {pos}.` (Uses fraction slash `{index}/{total}` and inserts `સ્થાન` before `{pos}`).
  - *Review Hint:* When read aloud by speech synthesizers, `{index}/{total}` is often read as "index slash total" or "index divide by total", which sounds unnatural compared to "index of total" (e.g., "3 में से 1" or "3 માંથી 1").
- **`commands.describe`**:
  - English uses periods between sentences (`Diagram: {title}. {facts}`).
  - Hindi uses danda (`चित्र: {title}। {facts}`). Check whether TTS pauses naturally at danda.

### 5. Excessively Long Spoken Strings
The following spoken strings may be difficult for blind students to follow in a single breath:
- **`start.noVibration`**:
  - Hindi (90 chars): `इस डिवाइस पर कंपन समर्थित नहीं है। कृपया एंड्रॉइड पर क्रोम का उपयोग करें। केवल ऑडियो मोड।`
  - Gujarati (87 chars): `આ ઉપકરણ પર વાઇબ્રેશન સપોર્ટેડ નથી. કૃપા કરીને Android પર Chrome વાપરો. માત્ર ઓડિયો મોડ.`
- **`explore.gestureHint`**:
  - Hindi (87 chars): `डबल-टैप करके दबाए रखें, फिर चित्र महसूस करने के लिए खींचें। आप केंद्र से शुरू करते हैं।`
  - Gujarati (81 chars): `ડબલ-ટેપ કરીને દબાવી રાખો, પછી આકૃતિ અનુભવવા માટે ખેંચો. તમે કેન્દ્રથી શરૂ કરો છો.`
- **`correct.intro`**:
  - Hindi (106 chars): `सुधार मोड। चुनने के लिए तत्वों पर टैप करें, समायोजित करने के लिए बिंदुओं को खींचें, और पूरा होने पर सहेजें।`
  - Gujarati (98 chars): `સુધારણા મોડ. પસંદ કરવા માટે ઘટકો પર ટેપ કરો, ગોઠવવા માટે બિંદુઓને ખેંચો અને પૂર્ણ થાય ત્યારે સાચવો.`

---

## 19. Guide My Finger Strings (`guide.*`, `ask.guide*`, `lab.settings.guide*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `guide.start (spoken)` | Guiding to {label}. | {label} का मार्गदर्शन कर रहे हैं। | {label} તરફ માર્ગદર્શન આપી રહ્યા છીએ. | | | | keep {label} |
| `guide.stopped (spoken)` | Guide stopped. | मार्गदर्शन रोक दिया गया। | માર્ગદર્શન રોકી દીધું. | | | | |
| `guide.arrived (spoken)` | Arrived at {label}. | {label} पर पहुँच गए। | {label} પર પહોંચી ગયા. | | | | keep {label} |
| `guide.notFound (spoken)` | Could not find {label} in this diagram. | इस चित्र में {label} नहीं मिला। | આ આકૃતિમાં {label} મળ્યું નથી. | | | | keep {label} |
| `guide.notGuiding (spoken)` | Not currently guiding. | अभी मार्गदर्शन नहीं किया जा रहा है। | હાલમાં માર્ગદર્શન ચાલુ નથી. | | | | |
| `guide.hint.left (spoken)` | Move left | बाएँ चलें | ડાબે ખસો | | | | |
| `guide.hint.right (spoken)` | Move right | दाएँ चलें | જમણે ખસો | | | | |
| `guide.hint.up (spoken)` | Move up | ऊपर चलें | ઉપર ખસો | | | | |
| `guide.hint.down (spoken)` | Move down | नीचे चलें | નીચે ખસો | | | | |
| `guide.hint.up-left (spoken)` | Move up and left | ऊपर और बाएँ चलें | ઉપર અને ડાબે ખસો | | | | |
| `guide.hint.up-right (spoken)` | Move up and right | ऊपर और दाएँ चलें | ઉપર અને જમણે ખસો | | | | |
| `guide.hint.down-left (spoken)` | Move down and left | नीचे और बाएँ चलें | નીચે અને ડાબે ખસો | | | | |
| `guide.hint.down-right (spoken)` | Move down and right | नीचे और दाएँ चलें | નીચે અને જમણે ખસો | | | | |
| `guide.hint.here (spoken)` | You are here | आप यहाँ हैं | તમે અહીં છો | | | | |
| `ask.guideMe` | Guide me | मार्गदर्शन करें | માર્ગદર્શન આપો | | | | |
| `ask.guideOffer (spoken)` | Tap Guide me to feel it. | महसूस करने के लिए मार्गदर्शन करें पर टैप करें। | અનુભવવા માટે માર્ગદર્શન આપો પર ટેપ કરો. | | | | |
| `lab.settings.guide` | Guide my finger | उंगली मार्गदर्शन | આંગળી માર્ગદર્શન | | | | |
| `lab.settings.guideOn (spoken)` | Finger guidance enabled. | उंगली मार्गदर्शन सक्षम किया गया। | આંગળી માર્ગદર્શન સક્ષમ કર્યું. | | | | |
| `lab.settings.guideOff (spoken)` | Finger guidance disabled. | उंगली मार्गदर्शन अक्षम किया गया। | આંગળી માર્ગદર્શન અક્ષમ કર્યું. | | | | |
| `lab.settings.guideHint` | Tones and vibration guide your finger to targets. | टोन और कंपन आपकी उंगली को लक्ष्य तक ले जाते हैं। | ટોન અને વાઇબ્રેશન તમારી આંગળીને લક્ષ્ય સુધી લઈ જાય છે. | | | | |

---

## 20. Teacher Editor Strings (`teach.*`, `lab.settings.teacher*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `lab.settings.teacher` | Teacher tools | शिक्षक उपकरण | શિક્ષક સાધનો | | | | |
| `lab.settings.teacherHint` | Enable diagram editing, verification, and sharing tools. | आरेख संपादन, सत्यापन और साझाकरण उपकरण सक्षम करें। | આકૃતિ સંપાદન, ચકાસણી અને શેરિંગ સાધનો સક્ષમ કરો. | | | | |
| `lab.settings.teacherOn (spoken)` | Teacher tools enabled. | शिक्षक उपकरण सक्षम किए गए। | શિક્ષક સાધનો સક્ષમ કર્યા. | | | | |
| `lab.settings.teacherOff (spoken)` | Teacher tools disabled. | शिक्षक उपकरण अक्षम किए गए। | શિક્ષક સાધનો અક્ષમ કર્યા. | | | | |
| `lab.settings.openTeacher` | Open Teacher Editor | शिक्षक संपादक खोलें | શિક્ષક સંપાદક ખોલો | | | | |
| `teach.title` | Teacher Editor | शिक्षक संपादक | શિક્ષક સંપાદક | | | | |
| `teach.intro (spoken)` | Teacher editor. Edit diagrams, verify accuracy, and share with students. | शिक्षक संपादक। आरेखों को संपादित करें, सटीकता सत्यापित करें और छात्रों के साथ साझा करें। | શિક્ષક સંપાદક. આકૃતિઓ સંપાદિત કરો, ચોકસાઈ પ્રમાણિત કરો અને વિદ્યાર્થીઓ સાથે શેર કરો. | | | | |
| `teach.back` | Back | वापस | પાછા | | | | |
| `teach.load` | Load diagram | आरेख लोड करें | આકૃતિ લોડ કરો | | | | |
| `teach.loadCurrent` | Current diagram | वर्तमान आरेख | હાલની આકૃતિ | | | | |
| `teach.loadSaved` | Saved diagrams | सहेजे गए आरेख | સેવ કરેલી આકૃતિઓ | | | | |
| `teach.loadShareLink` | Paste share link | साझा लिंक पेस्ट करें | શેર લિંક પેસ્ટ કરો | | | | |
| `teach.loadInputPlaceholder` | Paste link or #s= hash | लिंक या #s= हैश पेस्ट करें | લિંક અથવા #s= હેશ પેસ્ટ કરો | | | | |
| `teach.loadBtn` | Load | लोड करें | લોડ કરો | | | | |
| `teach.loadedSuccess (spoken)` | Loaded diagram: {title} | आरेख लोड किया गया: {title} | આકૃતિ લોડ થઈ: {title} | | | | keep {title} |
| `teach.loadError (spoken)` | Could not load diagram from share link. | साझा लिंक से आरेख लोड नहीं किया जा सका। | શેર લિંક પરથી આકૃતિ લોડ થઈ શકી નથી. | | | | |
| `teach.noSavedDiagrams` | No saved diagrams available. | कोई सहेजा गया आरेख उपलब्ध नहीं है। | કોઈ સેવ કરેલી આકૃતિઓ ઉપલબ્ધ નથી. | | | | |
| `teach.closeModal` | Close | बंद करें | બંધ કરો | | | | |
| `teach.canvasLabel` | Diagram editor canvas. Use arrow keys to move selected point, Delete to remove. | आरेख संपादक कैनवास। चयनित बिंदु को स्थानांतरित करने के लिए तीर कुंजियों का उपयोग करें, हटाने के लिए Delete दबाएं। | આકૃતિ સંપાદક કેનવાસ. પસંદ કરેલા બિંદુને ખસેડવા માટે એરો કી વાપરો, કાઢી નાખવા માટે Delete દબાવો. | | | | |
| `teach.addVertex` | Add vertex | शीर्ष जोड़ें | બિંદુ ઉમેરો | | | | |
| `teach.vertexAdded (spoken)` | Added vertex {id} | शीर्ष {id} जोड़ा गया | બિંદુ {id} ઉમેરાયું | | | | keep {id} |
| `teach.delete` | Delete | हटाएं | કાઢી નાખો | | | | |
| `teach.undo` | Undo | पूर्ववत करें | પૂર્વવત્ કરો | | | | |
| `teach.redo` | Redo | फिर से करें | ફરીથી કરો | | | | |
| `teach.selectedVertex (spoken)` | Selected vertex: {label} | चयनित शीर्ष: {label} | પસંદ કરેલું બિંદુ: {label} | | | | keep {label} |
| `teach.selectedSegment (spoken)` | Selected segment: {label} | चयनित रेखा खंड: {label} | પસંદ કરેલો રેખાખંડ: {label} | | | | keep {label} |
| `teach.noSelection (spoken)` | No element selected. | कोई तत्व चयनित नहीं है। | કોઈ ઘટક પસંદ નથી. | | | | |
| `teach.vertexMoved (spoken)` | Moved vertex {id} | शीर्ष {id} स्थानांतरित किया गया | બિંદુ {id} ખસેડાયું | | | | keep {id} |
| `teach.label` | Label | लेबल | લેબલ | | | | |
| `teach.applyLabel` | Apply label | लेबल लागू करें | લેબલ લાગુ કરો | | | | |
| `teach.labelUpdated (spoken)` | Label updated | लेबल अद्यतन किया गया | લેબલ અપડેટ થયું | | | | |
| `teach.labelEmpty (spoken)` | Label cannot be empty. | लेबल खाली नहीं हो सकता। | લેબલ ખાલી હોઈ શકે નહીં. | | | | |
| `teach.axisRanges` | Axis positions (function graph) | अक्ष स्थिति (फ़ंक्शन ग्राफ़) | અક્ષ સ્થાન (વિધેય આલેખ) | | | | |
| `teach.xAxisY` | X-axis vertical position (0 to 1, empty for none) | X-अक्ष लंबवत स्थिति (0 से 1, या खाली) | X-અક્ષ ઊભી સ્થિતિ (0 થી 1, અથવા ખાલી) | | | | |
| `teach.yAxisX` | Y-axis horizontal position (0 to 1, empty for none) | Y-अक्ष क्षैतिज स्थिति (0 से 1, या खाली) | Y-અક્ષ આડી સ્થિતિ (0 થી 1, અથવા ખાલી) | | | | |
| `teach.axisInvalid (spoken)` | Axis coordinate must be between 0 and 1, or empty. | अक्ष निर्देशांक 0 और 1 के बीच होना चाहिए, या खाली। | અક્ષ યામ 0 અને 1 વચ્ચે હોવો જોઈએ, અથવા ખાલી. | | | | |
| `teach.validationTitle` | Validation status | सत्यापन स्थिति | પ્રમાણીકરણ સ્થિતિ | | | | |
| `teach.validDiagram` | Diagram is valid and ready to verify. | आरेख मान्य है और सत्यापित करने के लिए तैयार है। | આકૃતિ માન્ય છે અને પ્રમાણિત કરવા માટે તૈયાર છે. | | | | |
| `teach.invalidDiagram` | Diagram validation issues: {errors} | आरेख सत्यापन त्रुटियां: {errors} | આકૃતિ પ્રમાણીકરણ સમસ્યાઓ: {errors} | | | | keep {errors} |
| `teach.verifySection` | Verify & Share | सत्यापित करें और साझा करें | પ્રમાણિત કરો અને શેર કરો | | | | |
| `teach.teacherName` | Teacher name (required) | शिक्षक का नाम (आवश्यक) | શિક્ષકનું નામ (જરૂરી) | | | | |
| `teach.teacherNamePlaceholder` | Enter your name (max 60 chars) | अपना नाम दर्ज करें (अधिकतम 60 वर्ण) | તમારું નામ દાખલ કરો (મહત્તમ 60 અક્ષર) | | | | |
| `teach.teacherNote` | Note (optional) | नोट (वैकल्पिक) | નોંધ (વૈકલ્પિક) | | | | |
| `teach.teacherNotePlaceholder` | Optional guidance note for students (max 280 chars) | छात्रों के लिए वैकल्पिक नोट (अधिकतम 280 वर्ण) | વિદ્યાર્થીઓ માટે વૈકલ્પિક નોંધ (મહત્તમ 280 અક્ષર) | | | | |
| `teach.markVerified` | Mark verified | सत्यापित चिह्नित करें | પ્રમાણિત તરીકે ચિહ્નિત કરો | | | | |
| `teach.verifiedSuccess (spoken)` | Diagram verified and share link ready. | आरेख सत्यापित किया गया और साझा लिंक तैयार है। | આકૃતિ પ્રમાણિત થઈ અને શેર લિંક તૈયાર છે. | | | | |
| `teach.shareLink` | Share link | साझा लिंक | શેર લિંક | | | | |
| `teach.copyLink` | Copy link | लिंक कॉपी करें | લિંક કોપી કરો | | | | |
| `teach.linkCopied (spoken)` | Link copied | लिंक कॉपी हो गया | લિંક કોપી થઈ ગઈ | | | | |
| `teach.share` | Share | साझा करें | શેર કરો | | | | |
| `teach.qrCodeAlt` | QR code to open this verified diagram | इस सत्यापित आरेख को खोलने के लिए क्यूआर कोड | આ પ્રમાણિત આકૃતિ ખોલવા માટે ક્યુઆર કોડ | | | | |
| `teach.qrTooLong` | Link too long for a QR code; use Copy link | क्यूआर कोड के लिए लिंक बहुत लंबा है; लिंक कॉपी करें का उपयोग करें | ક્યુઆર કોડ માટે લિંક ખૂબ લાંબી છે; લિંક કોપી કરો વાપરો | | | | |
| `teach.qrTooLong` | Link too long for a QR code; use Copy link | क्यूआर कोड के लिए लिंक बहुत लंबा है; लिंक कॉपी करें का उपयोग करें | ક્યુઆર કોડ માટે લિંક ખૂબ લાંબી છે; લિંક કોપી કરો વાપરો | | | | exact contract message |
| `teach.linkSize` | Size: {chars} characters | आकार: {chars} वर्ण | કદ: {chars} અક્ષરો | | | | keep {chars} |
| `teach.toolbar` | Editing toolbar | संपादन उपकरण पट्टी | સંપાદન ટૂલબાર | | | | |
| `teach.verifyError` | Verification failed | सत्यापन विफल रहा | પ્રમાણીકરણ નિષ્ફળ રહ્યું | | | | |
| `teach.confirmLeave` | You have unsaved changes. Are you sure you want to leave? | आपके पास बिना सहेजे गए परिवर्तन हैं। क्या आप वाकई छोड़ना चाहते हैं? | તમારી પાસે સેવ ન કરેલા ફેરફારો છે. શું તમે ખરેખર બહાર નીકળવા માંગો છો? | | | | |
| `teach.stayingInEditor (spoken)` | Still in the editor. | अभी भी संपादक में हैं। | હજુ પણ સંપાદકમાં છો. | | | | |

---

## 20. Semantic Targets & Voice Phrases (`guide.semantic.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `guide.semantic.none.peak (spoken)` | There is no peak in this diagram. | इस आरेख में कोई शिखर नहीं है। | આ આકૃતિમાં કોઈ શિખર નથી. | | | | |
| `guide.semantic.none.trough (spoken)` | There is no lowest point in this diagram. | इस आरेख में कोई न्यूनतम बिंदु नहीं है। | આ આકૃતિમાં કોઈ સૌથી નીચો બિંદુ નથી. | | | | |
| `guide.semantic.none.origin (spoken)` | There is no origin in this diagram. | इस आरेख में कोई मूल बिंदु नहीं है। | આ આકૃતિમાં કોઈ ઉદ્ભવ બિંદુ નથી. | | | | |
| `guide.semantic.none.tallestBar (spoken)` | There is no tallest bar in this diagram. | इस आरेख में कोई सबसे ऊँचा बार नहीं है। | આ આકૃતિમાં કોઈ સૌથી ઊંચો બાર નથી. | | | | |
| `guide.semantic.none.shortestBar (spoken)` | There is no shortest bar in this diagram. | इस आरेख में कोई सबसे छोटा बार नहीं है। | આ આકૃતિમાં કોઈ સૌથી નાનો બાર નથી. | | | | |
| `guide.semantic.none.rightAngle (spoken)` | There is no right angle in this diagram. | इस आरेख में कोई समकोण नहीं है। | આ આકૃતિમાં કોઈ કાટખૂણો નથી. | | | | |
| `guide.semantic.none.longestSide (spoken)` | There is no longest side in this diagram. | इस आरेख में कोई सबसे लंबी भुजा नहीं है। | આ આકૃતિમાં કોઈ સૌથી લાંબી બાજુ નથી. | | | | |
| `voice.target.peak (spoken phrase)` | peak / highest point / maximum / top of the curve | शिखर / सबसे ऊँचा बिंदु / अधिकतम / वक्र का शीर्ष | શિખર / સૌથી ઊંચો બિંદુ / મહત્તમ / વળાંકની ટોચ | | | | Voice command triggers |
| `voice.target.trough (spoken phrase)` | lowest point / minimum / trough / bottom of the curve | न्यूनतम बिंदु / सबसे निचला बिंदु / न्यूनतम / गर्त / वक्र का तल | સૌથી નીચો બિંદુ / ન્યૂનતમ / ગર્ત / ખાડો / વળાંકનું તળિયું | | | | Voice command triggers |
| `voice.target.origin (spoken phrase)` | origin / where the axes cross / axes crossing | मूल बिंदु / उद्गम बिंदु / जहां अक्ष मिलते हैं / अक्ष मिलन | ઉદ્ભવ બિંદુ / મૂળ બિંદુ / જ્યાં ધરીઓ મળે છે | | | | Voice command triggers |
| `voice.target.tallestBar (spoken phrase)` | tallest bar / highest bar / biggest bar | सबसे ऊँचा बार / सबसे बड़ा बार / उच्चतम बार / सबसे ऊँचा स्तंभ | સૌથી ઊંચો બાર / સૌથી મોટો બાર / સૌથી ઊંચો સ્તંભ | | | | Voice command triggers |
| `voice.target.shortestBar (spoken phrase)` | shortest bar / smallest bar / lowest bar | सबसे छोटा बार / सबसे निचला बार / सबसे छोटा स्तंभ | સૌથી ટૂંકો બાર / સૌથી નાનો બાર / સૌથી ટૂંકો સ્તંભ | | | | Voice command triggers |
| `voice.target.rightAngle (spoken phrase)` | right angle / right corner / 90 degree angle | समकोण / नब्बे अंश का कोण / 90 डिग्री का कोण | કાટખૂણો / કાટકોણ / 90 ડિગ્રીનો ખૂણો | | | | Voice command triggers |
| `voice.target.longestSide (spoken phrase)` | longest side / longest segment / longest line | सबसे लंबी भुजा / सबसे लंबा किनारा / सबसे बड़ी भुजा | સૌથી લાંબી બાજુ / સૌથી મોટો કાંઠો | | | | Voice command triggers |

---

## 21. Teacher Share & Student Open (`share.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `share.verified` | Verified | सत्यापित | પ્રમાણિત | | | | |
| `share.verifiedBy (spoken)` | Verified by {name} | {name} द्वारा सत्यापित | {name} દ્વારા પ્રમાણિત | | | | keep {name} |
| `share.readNote` | Read note | नोट पढ़ें | નોંધ વાંચો | | | | |
| `share.hideNote` | Hide note | नोट छिपाएं | નોંધ છુપાવો | | | | |
| `share.goToStart` | Go to start | शुरुआत पर जाएं | શરૂઆત પર જાઓ | | | | |
| `share.honesty (spoken)` | Verified means a person reviewed this diagram. It is not cryptographic proof. | सत्यापित का अर्थ है कि किसी व्यक्ति ने इस आरेख की समीक्षा की है। यह कोई क्रिप्टोग्राफ़िक प्रमाण नहीं है। | પ્રમાણિતનો અર્થ એ છે કે કોઈ વ્યક્તિએ આ આકૃતિની સમીક્ષા કરી છે. તે કોઈ ક્રિપ્ટોગ્રાફિક પુરાવો નથી. | | | | spoken on request |
| `share.error.title` | Could not open diagram | आरेख नहीं खोला जा सका | આકૃતિ ખોલી શકાઈ નથી | | | | |
| `share.error.tooLarge (spoken)` | This shared link is too large to open. | यह साझा किया गया लिंक खोलने के लिए बहुत बड़ा है। | આ શેર કરેલી લિંક ખોલવા માટે ખૂબ મોટી છે. | | | | |
| `share.error.badFormat (spoken)` | This shared link is corrupted or incomplete. | यह साझा किया गया लिंक दूषित या अधूरा है। | આ શેર કરેલી લિંક ખરાબ થયેલી અથવા અધૂરી છે. | | | | |
| `share.error.badVersion (spoken)` | This shared link was created by an incompatible version. | यह साझा किया गया लिंक एक असंगत संस्करण द्वारा बनाया गया था। | આ શેર કરેલી લિંક અસંગત સંસ્કરણ દ્વારા બનાવવામાં આવી હતી. | | | | |
| `share.error.badScene (spoken)` | This shared diagram could not be read. | यह साझा किया गया आरेख पढ़ा नहीं जा सका। | આ શેર કરેલી આકૃતિ વાંચી શકાઈ નથી. | | | | |
| `share.error.empty (spoken)` | This shared link has no diagram. | इस साझा किए गए लिंक में कोई आरेख नहीं है। | આ શેર કરેલી લિંકમાં કોઈ આકૃતિ નથી. | | | | |
| `share.error.generic (spoken)` | Something went wrong opening this shared link. | इस साझा किए गए लिंक को खोलने में कुछ गलत हो गया। | આ શેર કરેલી લિંક ખોલવામાં કંઈક ખોટું થયું. | | | | |

---

## 22. Ask Accuracy & Semantic Explanations (`guide.semantic.accuracy.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `guide.semantic.tie.tallestBar (spoken)` | There is a tie for the tallest bar between {labels}. | सबसे ऊँचे बार में {labels} के बीच बराबरी है। | સૌથી ઊંચા બારમાં {labels} વચ્ચે બરાબરી છે. | | | | |
| `guide.semantic.tie.shortestBar (spoken)` | There is a tie for the shortest bar between {labels}. | सबसे छोटे बार में {labels} के बीच बराबरी है। | સૌથી નાના બારમાં {labels} વચ્ચે બરાબરી છે. | | | | |
| `guide.semantic.mismatch.tallestBar (spoken)` | The tallest bar by value is {val_lbl}, but {h_lbl} is tallest in height at the {pos}. | मान के अनुसार सबसे ऊँचा बार {val_lbl} है, लेकिन ऊँचाई में {pos} पर {h_lbl} सबसे बड़ा है। | મૂલ્ય મુજબ સૌથી ઊંચો બાર {val_lbl} છે, પરંતુ ઊંચાઈમાં {pos} પર {h_lbl} સૌથી મોટો છે. | | | | |
| `guide.semantic.mismatch.shortestBar (spoken)` | The shortest bar by value is {val_lbl}, but {h_lbl} is shortest in height at the {pos}. | मान के अनुसार सबसे छोटा बार {val_lbl} है, लेकिन ऊँचाई में {pos} पर {h_lbl} सबसे छोटा है। | મૂલ્ય મુજબ સૌથી નાનો બાર {val_lbl} છે, પરંતુ ઊંચાઈમાં {pos} પર {h_lbl} સૌથી નાનો છે. | | | | |
| `guide.semantic.highestPoint (spoken)` | The highest point {label} is at the {pos}. | सबसे ऊँचा बिंदु {label}, {pos} है। | સૌથી ઊંચું બિંદુ {label}, {pos} છે. | | | | |
| `guide.semantic.lowestPoint (spoken)` | The lowest point {label} is at the {pos}. | सबसे निचला बिंदु {label}, {pos} है। | સૌથી નીચું બિંદુ {label}, {pos} છે. | | | | |

---

## 23. Internationalisation Fixes (Lane k8-i18n)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `guide.semantic.label.peak (spoken)` | peak | शिखर | શિખર | | | | needs native review |
| `guide.semantic.label.trough (spoken)` | lowest point | न्यूनतम बिंदु | સૌથી નીચું બિંદુ | | | | needs native review |
| `guide.semantic.label.origin (spoken)` | origin | मूल बिंदु | ઉદ્ભવ બિંદુ | | | | needs native review |
| `commands.cornerAnnounce (spoken)` | Corner {index} of {total}: Point {label} at {pos}. | कोना {total} में से {index}: बिंदु {label}, स्थिति {pos}। | ખૂણો {total} માંથી {index}: બિંદુ {label}, સ્થાન {pos}. | | | | needs native review (conversational phrasing replacing fraction slash) |
| `guide.semantic.none.trough (spoken)` | There is no lowest point in this diagram. | इस आरेख में कोई न्यूनतम बिंदु नहीं है। | આ આકૃતિમાં કોઈ સૌથી નીચું બિંદુ નથી. | | | | needs native review (Gujarati neuter gender agreement) |
| `backend.semantic.trough.answer (spoken)` | The lowest point is at the {pos}. | सबसे निचला बिंदु {pos} है। | સૌથી નીચું બિંદુ {pos} છે. | | | | needs native review (backend Gujarati neuter gender agreement) |
| `backend.semantic.trough.absence (spoken)` | There is no lowest point in this diagram. | इस आरेख में कोई निचला बिंदु नहीं है। | આ આકૃતિમાં કોઈ નીચું બિંદુ નથી. | | | | needs native review (backend Gujarati neuter gender agreement) |




---

## 23. Consistency Verification (SPEC GHOST, `verify.*`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `verify.disagree (spoken)` | Facts and drawing disagree on {name}. I can't tell which is right. | तथ्य और चित्र {name} पर असहमत हैं। मैं नहीं बता सकता कि कौन सा सही है। | તથ્યો અને આકૃતિ {name} પર અસંમત છે. હું કહી શકતો નથી કે કયું સાચું છે. | | | | keep {name}; marked for native review; never says "verified" or "trust the text" |
| `verify.angleName (spoken)` | angle {vertex} | कोण {vertex} | ખૂણા {vertex} | | | | New (Kiro, M4-10): fills {name} above for a disputed angle, e.g. "disagree on angle C". Gujarati uses the oblique form ખૂણા because પર follows. Needs native review. |


---

## 23. Offline & Cold Start Resilience (`k6-pwa-offline`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `correct.savedOffline (spoken)` | Saved without server check. | सर्वर जांच के बिना सहेजा गया। | સર્વર તપાસ વિના સાચવવામાં આવ્યું. | | | | Teacher correction saved offline |
| `capture.wakingUp (spoken)` | Waking up the server… | सर्वर चालू किया जा रहा है… | સર્વર શરૂ થઈ રહ્યું છે… | | | | Server cold-start retry notice |
| `capture.errorGateway (spoken)` | The server is waking up. Please try again in a few seconds. | सर्वर चालू हो रहा है। कृपया कुछ सेकंड में पुनः प्रयास करें। | સર્વર શરૂ થઈ રહ્યું છે. કૃપા કરીને થોડી સેકંડમાં ફરી પ્રયાસ કરો. | | | | Cold-start 502/504 notice |
| `capture.errorTimeout (spoken)` | The server took too long to respond. It may still be waking up, please try again. | सर्वर ने प्रतिक्रिया देने में बहुत अधिक समय लिया। यह अभी भी चालू हो रहा हो सकता है, कृपया पुनः प्रयास करें। | સર્વરે પ્રતિસાદ આપવામાં ઘણો સમય લીધો. તે હજી પણ શરૂ થઈ રહ્યું હોઈ શકે છે, કૃપા કરીને ફરી પ્રયાસ કરો. | | | | Scene request timeout notice |

---

## 23. Offline & Cold Start Resilience (`k6-pwa-offline`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `correct.savedOffline (spoken)` | Saved without server check. | सर्वर जांच के बिना सहेजा गया। | સર્વર તપાસ વિના સાચવવામાં આવ્યું. | | | | Teacher correction saved offline |
| `capture.wakingUp (spoken)` | Waking up the server… | सर्वर चालू किया जा रहा है… | સર્વર શરૂ થઈ રહ્યું છે… | | | | Server cold-start retry notice |
| `capture.errorGateway (spoken)` | The server is waking up. Please try again in a few seconds. | सर्वर चालू हो रहा है। कृपया कुछ सेकंड में पुनः प्रयास करें। | સર્વર શરૂ થઈ રહ્યું છે. કૃપા કરીને થોડી સેકંડમાં ફરી પ્રયાસ કરો. | | | | Cold-start 502/504 notice |
| `capture.errorTimeout (spoken)` | The server took too long to respond. It may still be waking up, please try again. | सर्वर ने प्रतिक्रिया देने में बहुत अधिक समय लिया। यह अभी भी चालू हो रहा हो सकता है, कृपया पुनः प्रयास करें। | સર્વરે પ્રતિસાદ આપવામાં ઘણો સમય લીધો. તે હજી પણ શરૂ થઈ રહ્યું હોઈ શકે છે, કૃપા કરીને ફરી પ્રયાસ કરો. | | | | Scene request timeout notice |

---
## 24. Shared Link Gate & Share Honesty (`m3-shared-link-gate`)
| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `share.gate.open (button/spoken)` | Open the shared diagram | साझा किया गया आरेख खोलें | શેર કરેલી આકૃતિ ખોલો | | | | User activation gate button (GT-05) |
| `share.gate.heading` | Shared diagram | साझा किया गया आरेख | શેર કરેલી આકૃતિ | | | | Gate screen heading |
| `share.sharedBy (spoken)` | Shared by {name}, not checked | {name} द्वारा साझा किया गया, जाँचा नहीं गया | {name} દ્વારા શેર કરેલ, ચકાસાયેલ નથી | | | | R1 honesty wording; keep {name} |
| `share.sharedUnnamed (spoken)` | Shared diagram, not checked | साझा किया गया आरेख, जाँचा नहीं गया | શેર કરેલી આકૃતિ, ચકાસાયેલ નથી | | | | Fallback when name empty / stripped |
| `share.titlePrefix (spoken)` | Title: {title} | शीर्षक: {title} | શીર્ષક: {title} | | | | R3 title prefix; keep {title} |
---
## 24. Shared Link Gate & Share Honesty (`m3-shared-link-gate`)
| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `share.gate.open (button/spoken)` | Open the shared diagram | साझा किया गया आरेख खोलें | શેર કરેલી આકૃતિ ખોલો | | | | User activation gate button (GT-05) |
| `share.gate.heading` | Shared diagram | साझा किया गया आरेख | શેર કરેલી આકૃતિ | | | | Gate screen heading |
| `share.sharedBy (spoken)` | Shared by {name}, not checked | {name} द्वारा साझा किया गया, जाँचा नहीं गया | {name} દ્વારા શેર કરેલ, ચકાસાયેલ નથી | | | | R1 honesty wording; keep {name} |
| `share.sharedUnnamed (spoken)` | Shared diagram, not checked | साझा किया गया आरेख, जाँचा नहीं गया | શેર કરેલી આકૃતિ, ચકાસાયેલ નથી | | | | Fallback when name empty / stripped |
| `share.titlePrefix (spoken)` | Title: {title} | शीर्षक: {title} | શીર્ષક: {title} | | | | R3 title prefix; keep {title} |
| `capture.errorTimeout (spoken)` | The server took too long; please try again. | सर्वर ने बहुत लंबा समय लिया; कृपया पुनः प्रयास करें। | સર્વરે ઘણો સમય લીધો; કૃપા કરીને ફરી પ્રયાસ કરો. | | | | Scene request timeout notice |
| `capture.errorTimeout (spoken)` | The server took too long; please try again. | सर्वर ने बहुत लंबा समय लिया; कृपया पुनः प्रयास करें। | સર્વરે ઘણો સમય લીધો; કૃપા કરીને ફરી પ્રયાસ કરો. | | | | Scene request timeout notice |
---
## 25. Teacher Correct Exit Confirmation (`p2-r5-saved-fixes`)
| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `correct.confirmLeave (spoken)` | You have unsaved changes. Are you sure you want to leave? | आपके पास बिना सहेजे गए परिवर्तन हैं। क्या आप वाकई छोड़ना चाहते हैं? | તમારી પાસે સેવ ન કરેલા ફેરફારો છે. શું તમે ખરેખર બહાર નીકળવા માંગો છો? | | | | Confirmation dialog when leaving Teacher Correct with unsaved edits |
| `correct.stayingInEditor (spoken)` | Still in correction mode. | अभी भी सुधार मोड में हैं। | હજુ પણ સુધારણા મોડમાં છો. | | | | Spoken when cancelling exit from Teacher Correct |
---
## 25. Teacher Correct Exit Confirmation (`p2-r5-saved-fixes`)
| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `correct.confirmLeave (spoken)` | You have unsaved changes. Are you sure you want to leave? | आपके पास बिना सहेजे गए परिवर्तन हैं। क्या आप वाकई छोड़ना चाहते हैं? | તમારી પાસે સેવ ન કરેલા ફેરફારો છે. શું તમે ખરેખર બહાર નીકળવા માંગો છો? | | | | Confirmation dialog when leaving Teacher Correct with unsaved edits |
| `correct.stayingInEditor (spoken)` | Still in correction mode. | अभी भी सुधार मोड में हैं। | હજુ પણ સુધારણા મોડમાં છો. | | | | Spoken when cancelling exit from Teacher Correct |
---
## 25. Share Honesty & A11Y Fixes (`p3-r5-share-fixes`)
| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `share.honesty (spoken)` | This diagram was shared as a link. Ghost Touch has not verified it. | यह आरेख एक लिंक के रूप में साझा किया गया है। घोस्ट टच ने इसे जाँचा नहीं है। | આ આકૃતિ લિંક તરીકે શેર કરવામાં આવી છે. ગોસ્ટ ટચે આને ચકાસ્યું નથી. | | | | R5-02 honest disclaimer; marked for native review |
| `kind.geometry (spoken)` | Geometry diagram | ज्यामिति आरेख | ભૂમિતિ આકૃતિ | | | | R5-07 scene kind label; marked for native review |
| `kind.function_graph (spoken)` | Function graph | फलन ग्राफ़ | વિધેય આલેખ | | | | R5-07 scene kind label; marked for native review |
| `kind.bar_chart (spoken)` | Bar chart | बार चार्ट | સ્તંભ આલેખ | | | | R5-07 scene kind label; marked for native review |
| `kind.unknown (spoken)` | Diagram | आरेख | આકૃતિ | | | | R5-07 scene kind label; marked for native review |
---
## 25. Share Honesty & A11Y Fixes (`p3-r5-share-fixes`)
| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `share.honesty (spoken)` | This diagram was shared as a link. Ghost Touch has not verified it. | यह आरेख एक लिंक के रूप में साझा किया गया है। घोस्ट टच ने इसे जाँचा नहीं है। | આ આકૃતિ લિંક તરીકે શેર કરવામાં આવી છે. ગોસ્ટ ટચે આને ચકાસ્યું નથી. | | | | R5-02 honest disclaimer; marked for native review |
| `kind.geometry (spoken)` | Geometry diagram | ज्यामिति आरेख | ભૂમિતિ આકૃતિ | | | | R5-07 scene kind label; marked for native review |
| `kind.function_graph (spoken)` | Function graph | फलन ग्राफ़ | વિધેય આલેખ | | | | R5-07 scene kind label; marked for native review |
| `kind.bar_chart (spoken)` | Bar chart | बार चार्ट | સ્તંભ આલેખ | | | | R5-07 scene kind label; marked for native review |
| `kind.unknown (spoken)` | Diagram | आरेख | આકૃતિ | | | | R5-07 scene kind label; marked for native review |
---
## 25. Ghostwriter in Teach Mode (Requirement 20, lane g1)
| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `teach.addPoint` | Add point | बिंदु जोड़ें | બિંદુ ઉમેરો | | | | Toolbar button; marked for native review |
| `teach.addPointArmed (spoken)` | Tap the drawing where the new point goes, or press Add point again to put it in the centre. | चित्र में वहाँ टैप करें जहाँ नया बिंदु रखना है, या इसे केंद्र में रखने के लिए फिर से बिंदु जोड़ें दबाएं। | આકૃતિમાં ત્યાં ટેપ કરો જ્યાં નવું બિંદુ મૂકવું છે, અથવા તેને કેન્દ્રમાં મૂકવા માટે ફરીથી બિંદુ ઉમેરો દબાવો. | | | | Spoken when add-point armed; marked for native review |
| `teach.pointAddedUnlabelled (spoken)` | Added {point}. | {point} जोड़ा गया। | {point} ઉમેર્યું. | | | | Spoken confirmation; keep {point}; marked for native review |
| `teach.pointAddedLabelled (spoken)` | Added point {id}, labelled {label}. | बिंदु {id} जोड़ा गया, लेबल {label}। | બિંદુ {id} ઉમેર્યું, લેબલ {label}. | | | | Spoken confirmation; keep {id}, {label}; marked for native review |
| `teach.pointLimit (spoken)` | This diagram already has {max} points, the most that can be shared. | इस आरेख में पहले से ही {max} बिंदु हैं, जो साझा किए जा सकने वाले अधिकतम हैं। | આ આકૃતિમાં પહેલેથી જ {max} બિંદુઓ છે, જે શેર કરી શકાય તેટલા મહત્તમ છે. | | | | Point cap notice; keep {max}; marked for native review |
| `teach.pointBadCoords (spoken)` | That spot is outside the drawing. Try again. | वह स्थान चित्र से बाहर है। पुनः प्रयास करें। | તે સ્થાન આકૃતિની બહાર છે. ફરી પ્રયાસ કરો. | | | | Out of bounds coordinate warning; marked for native review |
| `teach.addEdge` | Add edge | किनारा जोड़ें | કાંઠો ઉમેરો | | | | Toolbar button; marked for native review |
| `teach.addEdgeFirst (spoken)` | Choose the first point. | पहला बिंदु चुनें। | પ્રથમ બિંદુ પસંદ કરો. | | | | Spoken prompt for first point; marked for native review |
| `teach.addEdgeSecond (spoken)` | {id} chosen. Choose the second point. | {id} चुना गया। दूसरा बिंदु चुनें। | {id} પસંદ કર્યું. બીજું બિંદુ પસંદ કરો. | | | | Spoken prompt for second point; keep {id}; marked for native review |
| `teach.edgeAdded (spoken)` | Joined {a} and {b}. | {a} और {b} को जोड़ा गया। | {a} અને {b} જોડ્યા. | | | | Spoken confirmation; keep {a}, {b}; marked for native review |
| `teach.edgeSamePoint (spoken)` | That is the same point. Choose a different second point. | वह वही बिंदु है। एक अलग दूसरा बिंदु चुनें। | તે એ જ બિંદુ છે. એક અલગ બીજું બિંદુ પસંદ કરો. | | | | Disallow duplicate endpoint; marked for native review |
| `teach.edgeAlreadyJoined (spoken)` | {a} and {b} are already joined. | {a} और {b} पहले से जुड़े हुए हैं। | {a} અને {b} પહેલેથી જોડાયેલા છે. | | | | Existing edge notice; keep {a}, {b}; marked for native review |
| `teach.edgeUnknownPoint (spoken)` | That point is no longer in the diagram. | वह बिंदु अब आरेख में नहीं है। | તે બિંદુ હવે આકૃતિમાં નથી. | | | | Missing point notice; marked for native review |
| `teach.edgeLimit (spoken)` | This diagram already has {max} edges, the most that can be shared. | इस आरेख में पहले से ही {max} किनारे हैं, जो साझा किए जा सकने वाले अधिकतम हैं। | આ આકૃતિમાં પહેલેથી જ {max} કાંઠા છે, જે શેર કરી શકાય તેટલા મહત્તમ છે. | | | | Edge cap notice; keep {max}; marked for native review |
| `teach.addCancelled (spoken)` | Adding cancelled. | जोड़ना रद्द किया गया। | ઉમેરવાનું રદ કર્યું. | | | | Cancelled notice; marked for native review |
| `teach.undidAddPoint (spoken)` | Undone: point {id} removed. | पूर्ववत: बिंदु {id} हटाया गया। | પૂર્વવત્: બિંદુ {id} દૂર કર્યું. | | | | Undo point notice; keep {id}; marked for native review |
| `teach.undidAddEdge (spoken)` | Undone: edge from {a} to {b} removed. | पूर्ववत: {a} से {b} तक का किनारा हटाया गया। | પૂર્વવત્: {a} થી {b} સુધીનો કાંઠો દૂર કર્યો. | | | | Undo edge notice; keep {a}, {b}; marked for native review |
---
## 25. Ghostwriter in Teach Mode (Requirement 20, lane g1)
| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `teach.addPoint` | Add point | बिंदु जोड़ें | બિંદુ ઉમેરો | | | | Toolbar button; marked for native review |
| `teach.addPointArmed (spoken)` | Tap the drawing where the new point goes, or press Add point again to put it in the centre. | चित्र में वहाँ टैप करें जहाँ नया बिंदु रखना है, या इसे केंद्र में रखने के लिए फिर से बिंदु जोड़ें दबाएं। | આકૃતિમાં ત્યાં ટેપ કરો જ્યાં નવું બિંદુ મૂકવું છે, અથવા તેને કેન્દ્રમાં મૂકવા માટે ફરીથી બિંદુ ઉમેરો દબાવો. | | | | Spoken when add-point armed; marked for native review |
| `teach.pointAddedUnlabelled (spoken)` | Added {point}. | {point} जोड़ा गया। | {point} ઉમેર્યું. | | | | Spoken confirmation; keep {point}; marked for native review |
| `teach.pointAddedLabelled (spoken)` | Added point {id}, labelled {label}. | बिंदु {id} जोड़ा गया, लेबल {label}। | બિંદુ {id} ઉમેર્યું, લેબલ {label}. | | | | Spoken confirmation; keep {id}, {label}; marked for native review |
| `teach.pointLimit (spoken)` | This diagram already has {max} points, the most that can be shared. | इस आरेख में पहले से ही {max} बिंदु हैं, जो साझा किए जा सकने वाले अधिकतम हैं। | આ આકૃતિમાં પહેલેથી જ {max} બિંદુઓ છે, જે શેર કરી શકાય તેટલા મહત્તમ છે. | | | | Point cap notice; keep {max}; marked for native review |
| `teach.pointBadCoords (spoken)` | That spot is outside the drawing. Try again. | वह स्थान चित्र से बाहर है। पुनः प्रयास करें। | તે સ્થાન આકૃતિની બહાર છે. ફરી પ્રયાસ કરો. | | | | Out of bounds coordinate warning; marked for native review |
| `teach.addEdge` | Add edge | किनारा जोड़ें | કાંઠો ઉમેરો | | | | Toolbar button; marked for native review |
| `teach.addEdgeFirst (spoken)` | Choose the first point. | पहला बिंदु चुनें। | પ્રથમ બિંદુ પસંદ કરો. | | | | Spoken prompt for first point; marked for native review |
| `teach.addEdgeSecond (spoken)` | {id} chosen. Choose the second point. | {id} चुना गया। दूसरा बिंदु चुनें। | {id} પસંદ કર્યું. બીજું બિંદુ પસંદ કરો. | | | | Spoken prompt for second point; keep {id}; marked for native review |
| `teach.edgeAdded (spoken)` | Joined {a} and {b}. | {a} और {b} को जोड़ा गया। | {a} અને {b} જોડ્યા. | | | | Spoken confirmation; keep {a}, {b}; marked for native review |
| `teach.edgeSamePoint (spoken)` | That is the same point. Choose a different second point. | वह वही बिंदु है। एक अलग दूसरा बिंदु चुनें। | તે એ જ બિંદુ છે. એક અલગ બીજું બિંદુ પસંદ કરો. | | | | Disallow duplicate endpoint; marked for native review |
| `teach.edgeAlreadyJoined (spoken)` | {a} and {b} are already joined. | {a} और {b} पहले से जुड़े हुए हैं। | {a} અને {b} પહેલેથી જોડાયેલા છે. | | | | Existing edge notice; keep {a}, {b}; marked for native review |
| `teach.edgeUnknownPoint (spoken)` | That point is no longer in the diagram. | वह बिंदु अब आरेख में नहीं है। | તે બિંદુ હવે આકૃતિમાં નથી. | | | | Missing point notice; marked for native review |
| `teach.edgeLimit (spoken)` | This diagram already has {max} edges, the most that can be shared. | इस आरेख में पहले से ही {max} किनारे हैं, जो साझा किए जा सकने वाले अधिकतम हैं। | આ આકૃતિમાં પહેલેથી જ {max} કાંઠા છે, જે શેર કરી શકાય તેટલા મહત્તમ છે. | | | | Edge cap notice; keep {max}; marked for native review |
| `teach.addCancelled (spoken)` | Adding cancelled. | जोड़ना रद्द किया गया। | ઉમેરવાનું રદ કર્યું. | | | | Cancelled notice; marked for native review |
| `teach.undidAddPoint (spoken)` | Undone: point {id} removed. | पूर्ववत: बिंदु {id} हटाया गया। | પૂર્વવત્: બિંદુ {id} દૂર કર્યું. | | | | Undo point notice; keep {id}; marked for native review |
| `teach.undidAddEdge (spoken)` | Undone: edge from {a} to {b} removed. | पूर्ववत: {a} से {b} तक का किनारा हटाया गया। | પૂર્વવત્: {a} થી {b} સુધીનો કાંઠો દૂર કર્યો. | | | | Undo edge notice; keep {a}, {b}; marked for native review |
---
## 26. Teacher Correct Mode: Delete Curves & Bars (`r1-correct-delete-curves`)
| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `correct.selectedPolyline (spoken)` | Selected curve | चयनित वक्र | પસંદ કરેલ વક્ર | | | | marked for native review |
| `correct.selectedBar (spoken)` | Selected bar | चयनित बार | પસંદ કરેલ બાર | | | | marked for native review |
| `correct.polylineDeleted (spoken)` | Deleted curve | वक्र हटाया गया | વક્ર કાઢી નાખ્યો | | | | marked for native review |
| `correct.barDeleted (spoken)` | Deleted bar | बार हटाया गया | બાર કાઢી નાખ્યો | | | | marked for native review |
| `correct.nothingLeft (spoken)` | Nothing is left to feel in this diagram. Undo brings it back. | इस आरेख में महसूस करने के लिए कुछ नहीं बचा है। पूर्ववत करने से यह वापस आ जाएगा। | આ આકૃતિમાં અનુભવવા માટે કંઈ બાકી નથી. પૂર્વવત્ કરવાથી તે પાછું આવશે. | | | | marked for native review |
---
## 26. Teacher Correct Mode: Delete Curves & Bars (`r1-correct-delete-curves`)
| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `correct.selectedPolyline (spoken)` | Selected curve | चयनित वक्र | પસંદ કરેલ વક્ર | | | | marked for native review |
| `correct.selectedBar (spoken)` | Selected bar | चयनित बार | પસંદ કરેલ બાર | | | | marked for native review |
| `correct.polylineDeleted (spoken)` | Deleted curve | वक्र हटाया गया | વક્ર કાઢી નાખ્યો | | | | marked for native review |
| `correct.barDeleted (spoken)` | Deleted bar | बार हटाया गया | બાર કાઢી નાખ્યો | | | | marked for native review |
| `correct.nothingLeft (spoken)` | Nothing is left to feel in this diagram. Undo brings it back. | इस आरेख में महसूस करने के लिए कुछ नहीं बचा है। पूर्ववत करने से यह वापस आ जाएगा। | આ આકૃતિમાં અનુભવવા માટે કંઈ બાકી નથી. પૂર્વવત્ કરવાથી તે પાછું આવશે. | | | | marked for native review |
| `share.honesty (spoken)` | This diagram was shared as a link. Ghost Touch cannot confirm it is right. | यह आरेख एक लिंक के रूप में साझा किया गया है। घोस्ट टच इसकी पुष्टि नहीं कर सकता कि यह सही है। | આ આકૃતિ લિંક તરીકે શેર કરવામાં આવી છે. ગોસ્ટ ટચ તે સાચી છે તેની પુષ્ટિ કરી શકતું નથી. | | | | Requirement 22.12 honest disclaimer; marked for native review |
| `share.honesty (spoken)` | This diagram was shared as a link. Ghost Touch cannot confirm it is right. | यह आरेख एक लिंक के रूप में साझा किया गया है। घोस्ट टच इसकी पुष्टि नहीं कर सकता कि यह सही है। | આ આકૃતિ લિંક તરીકે શેર કરવામાં આવી છે. ગોસ્ટ ટચ તે સાચી છે તેની પુષ્ટિ કરી શકતું નથી. | | | | Requirement 22.12 honest disclaimer; marked for native review |
---
## 27. Teacher Mode & Share Claims Removal (Lane z3-app-merged-fixes)
| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `teach.validationTitle` | Validation status | मान्यता स्थिति | માન્યતા સ્થિતિ | | | | Lane z3: removed audit finding claim words; marked for native review |
| `teach.validDiagram` | Diagram is valid and ready to share. | आरेख मान्य है और साझा करने के लिए तैयार है। | આકૃતિ માન્ય છે અને શેર કરવા માટે તૈયાર છે. | | | | Lane z3: rephrased away from claim words; marked for native review |
| `teach.invalidDiagram` | Diagram validation issues: {errors} | आरेख मान्यता त्रुटियां: {errors} | આકૃતિ માન્યતા સમસ્યાઓ: {errors} | | | | Lane z3: keep {errors}; marked for native review |
| `teach.verifySection` | Ready to share | साझा करें | શેર કરો | | | | Lane z3: rephrased away from claim words; marked for native review |
| `teach.markVerified` | Ready to share | साझा करने के लिए तैयार | શેર કરવા માટે તૈયાર | | | | Lane z3: rephrased away from claim words; marked for native review |
| `teach.verifiedSuccess (spoken)` | Diagram prepared for sharing and share link ready. | आरेख तैयार किया गया और साझा लिंक तैयार है। | આકૃતિ તૈયાર કરવામાં આવી અને શેર લિંક તૈયાર છે. | | | | Lane z3: rephrased away from claim words; marked for native review |
| `teach.qrCodeAlt` | QR code to open this shared diagram | इस साझा आरेख को खोलने के लिए क्यूआर कोड | આ શેર કરેલી આકૃતિ ખોલવા માટે ક્યુઆર કોડ | | | | Lane z3: rephrased away from claim words; marked for native review |
| `teach.verifyError (spoken)` | Sharing failed | साझा करना विफल रहा | શેર કરવાનું નિષ્ફળ રહ્યું | | | | Lane z3: rephrased away from claim words; marked for native review |
| `share.honesty (spoken)` | This diagram was shared as a link. Ghost Touch cannot confirm it is right. | यह आरेख एक लिंक के रूप में साझा किया गया है। घोस्ट टच इसकी पुष्टि नहीं कर सकता कि यह सही है। | આ આકૃતિ લિંક તરીકે શેર કરવામાં આવી છે. ગોસ્ટ ટચ તે સાચી છે તેની પુષ્ટિ કરી શકતું નથી. | | | | Requirement 22.12 honest disclaimer; marked for native review |
## 27. Capture Cancellation & Offline Handling (`y1-w3-fixes-a`)
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `capture.cancelled (spoken)` | No photo was taken. Choose Take photo, Choose image, or a sample. | कोई फोटो नहीं ली गई। फोटो लें, छवि चुनें, या कोई नमूना चुनें। | કોઈ ફોટો લેવામાં આવ્યો નથી. ફોટો લો, ઇમેજ પસંદ કરો, અથવા નમૂનો પસંદ કરો. | | | | Spoken when camera dialog is cancelled or returns no photo; marked for native review |
| `capture.errorOffline (spoken)` | You are offline. Samples still work. Try again when you are connected. | आप ऑफ़लाइन हैं। नमूने अभी भी काम करते हैं। कनेक्ट होने पर पुनः प्रयास करें। | તમે ઑફલાઇન છો. નમૂનાઓ હજુ પણ કામ કરે છે. તમે કનેક્ટ થાઓ ત્યારે ફરી પ્રયાસ કરો. | | | | Spoken on network disconnection during photo or upload; marked for native review |

---
## 28. Phone Fixes & Device Settings (`f1-phone-fixes`)
| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `lab.settings.vibrationHelpTitle` | Device Vibration Settings | डिवाइस कंपन सेटिंग्स | ડિવાઇસ વાઇબ્રેશન સેટિંગ્સ | | | | Lane f1-phone-fixes: machine-translated; marked for native review |
| `lab.settings.vibrationHelpIntro (spoken)` | Web apps cannot override your phone's system settings. For Ghost Touch to vibrate, sound and vibration must be enabled on your device. | वेब ऐप आपके फ़ोन की सिस्टम सेटिंग्स को बदल नहीं सकते। Ghost Touch के कंपन करने के लिए आपके डिवाइस पर ध्वनि और कंपन चालू होना ज़रूरी है। | વેબ એપ્સ તમારા ફોનની સિસ્ટમ સેટિંગ્સને બદલી શકતી નથી. Ghost Touch વાઇબ્રેટ કરે તે માટે તમારા ડિવાઇસ પર અવાજ અને વાઇબ્રેશન ચાલુ હોવા જરૂરી છે. | | | | Lane f1-phone-fixes: machine-translated; marked for native review |
| `lab.settings.vibrationHelpSamsung (spoken)` | Samsung One UI: open Settings, then Sounds and vibration, then Vibration intensity, and turn on Touch feedback. Also turn off Power Saving Mode. | Samsung One UI: सेटिंग्स खोलें, फिर ध्वनियाँ और कंपन, फिर कंपन तीव्रता, और स्पर्श फ़ीडबैक चालू करें। पावर सेविंग मोड भी बंद करें। | Samsung One UI: સેટિંગ્સ ખોલો, પછી અવાજ અને વાઇબ્રેશન, પછી વાઇબ્રેશન તીવ્રતા, અને ટચ ફીડબેક ચાલુ કરો. પાવર સેવિંગ મોડ પણ બંધ કરો. | | | | Lane f1-phone-fixes: machine-translated; marked for native review |
| `lab.settings.vibrationHelpStock (spoken)` | Stock Android or Pixel: open Settings, then Sound & vibration, then Vibration & haptics, and turn on Touch feedback. | स्टॉक Android या Pixel: सेटिंग्स खोलें, फिर ध्वनि और कंपन, फिर कंपन और हैप्टिक्स, और स्पर्श फ़ीडबैक चालू करें। | સ્ટોક Android અથવા Pixel: સેટિંગ્સ ખોલો, પછી અવાજ અને વાઇબ્રેશન, પછી વાઇબ્રેશન અને હેપ્ટિક્સ, અને ટચ ફીડબેક ચાલુ કરો. | | | | Lane f1-phone-fixes: machine-translated; marked for native review |
| `lab.settings.vibrationHelpOnePlus (spoken)` | OnePlus OxygenOS: open Settings, then Sound & vibration, then Haptics, and turn vibration on. | OnePlus OxygenOS: सेटिंग्स खोलें, फिर ध्वनि और कंपन, फिर हैप्टिक्स, और कंपन चालू करें। | OnePlus OxygenOS: સેટિંગ્સ ખોલો, પછી અવાજ અને વાઇબ્રેશન, પછી હેપ્ટિક્સ, અને વાઇબ્રેશન ચાલુ કરો. | | | | Lane f1-phone-fixes: machine-translated; marked for native review |
| `lab.settings.vibrationHelpXiaomi (spoken)` | Xiaomi HyperOS: open Settings, then Sound & vibration, then turn on Haptic feedback and Vibrate on touch. | Xiaomi HyperOS: सेटिंग्स खोलें, फिर ध्वनि और कंपन, और हैप्टिक फ़ीडबैक तथा स्पर्श पर कंपन चालू करें। | Xiaomi HyperOS: સેટિંગ્સ ખોલો, પછી અવાજ અને વાઇબ્રેશન, અને હેપ્ટિક ફીડબેક તથા ટચ પર વાઇબ્રેશન ચાલુ કરો. | | | | Lane f1-phone-fixes: machine-translated; marked for native review |
| `lab.settings.vibrationHelpNote (spoken)` | Menu names and paths may vary across Android versions and phone makers. | मेनू के नाम और रास्ते Android संस्करण और फ़ोन निर्माता के अनुसार अलग हो सकते हैं। | મેનૂના નામ અને માર્ગ Android આવૃત્તિ અને ફોન ઉત્પાદક પ્રમાણે અલગ હોઈ શકે છે. | | | | Lane f1-phone-fixes: machine-translated; marked for native review |
| `a11y.tree` | Diagram features | आरेख के भाग | આકૃતિના ભાગો | | | | Lane f1-phone-fixes: machine-translated; marked for native review |
| `a11y.corner (spoken)` | Corner {name} | कोना {name} | ખૂણો {name} | | | | keep {name}; Lane f1-phone-fixes: machine-translated; marked for native review |
| `a11y.side (spoken)` | Side {name} | भुजा {name} | બાજુ {name} | | | | keep {name}; Lane f1-phone-fixes: machine-translated; marked for native review |
| `a11y.bar (spoken)` | {label}, value {value} | {label}, मान {value} | {label}, મૂલ્ય {value} | | | | keep {label}, {value}; Lane f1-phone-fixes: machine-translated; marked for native review |
| `a11y.curve (spoken)` | Curve {name} | वक्र {name} | વક્ર {name} | | | | keep {name}; Lane f1-phone-fixes: machine-translated; marked for native review |

---

## 29. Explore Help Button (`hi4`, Requirement 50)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `explore.help` | Help | मदद | મદદ | | | | Lane hi4 (Requirement 50); Explore Help button name |
| `help.touch (spoken)` | Drag one finger to feel the diagram. With TalkBack, double-tap and hold, then drag. A steady buzz is a line, two quick taps are a corner, and a higher tone means higher up. | चित्र महसूस करने के लिए एक उंगली खींचें। स्क्रीन रीडर के साथ, डबल-टैप करके दबाए रखें, फिर खींचें। लगातार कंपन एक रेखा है, दो छोटे झटके एक कोना हैं, और ऊँची आवाज़ का मतलब ऊपर है। | આકૃતિ અનુભવવા માટે એક આંગળી ખેંચો. સ્ક્રીન રીડર સાથે, ડબલ-ટેપ કરીને દબાવી રાખો, પછી ખેંચો. સતત કંપન એક રેખા છે, બે નાના ઝટકા એક ખૂણો છે, અને ઊંચો સૂર એટલે ઉપર. | | | | Lane hi4 (Requirement 50); spoken on Help press; T114: machine-written hi/gu, needs native review |
| `help.back (spoken)` | Swipe down with two fingers, or press Back, to leave. | बाहर निकलने के लिए दो उंगलियों से नीचे स्वाइप करें, या वापस दबाएं। | બહાર નીકળવા માટે બે આંગળીઓથી નીચે સ્વાઇપ કરો, અથવા પાછા દબાવો. | | | | Lane hi4 (Requirement 50); spoken on Help press |
| `help.ask (spoken)` | Press and hold with two fingers, or use the Ask button, to ask a question. | प्रश्न पूछने के लिए दो उंगलियों से दबाकर रखें, या पूछें बटन का उपयोग करें। | પ્રશ્ન પૂછવા માટે બે આંગળીઓથી દબાવી રાખો, અથવા પૂછો બટન વાપરો. | | | | Lane hi4 (Requirement 50); spoken on Help press |
| `help.guide (spoken)` | Say take me to, then a corner name, or say find the peak, to be guided. | मार्गदर्शन पाने के लिए बोलें कोने का नाम और फिर पर ले चलो, या बोलें शिखर ढूंढो। | માર્ગદર્શન મેળવવા માટે બોલો ખૂણાનું નામ અને પછી પર લઈ જાઓ, અથવા બોલો શિખર શોધો. | | | | Lane hi4 (Requirement 50); spoken on Help press |
| `help.stop (spoken)` | Say stop to end guiding. | मार्गदर्शन समाप्त करने के लिए बोलें रुकें। | માર્ગદર્શન સમાપ્ત કરવા માટે બોલો રોકો. | | | | Lane hi4 (Requirement 50); spoken on Help press |
| `help.raw (spoken)` | This diagram is only rough outlines. Labels may be missing. | यह चित्र केवल कच्ची रूपरेखा है। लेबल गायब हो सकते हैं। | આ આકૃતિ માત્ર કાચી રૂપરેખા છે. લેબલ ખૂટતા હોઈ શકે છે. | | | | Lane hi4 (Requirement 50); spoken on Help press |

---

## 30. Planchette "Walk me through" (`hi10`, Requirement 51)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `walk.start` | Walk me through | मुझे समझाएं | મને સમજાવો | | | | Lane hi10 (Requirement 51); walk start button and voice phrase |
| `walk.next` | Next step | अगला कदम | આગળનું પગલું | | | | Lane hi10 (Requirement 51); walk next button and voice phrase |
| `walk.intro (spoken)` | I will walk you through this in {count} steps. Say next step to move on. | मैं आपको {count} चरणों में समझाऊंगा। आगे बढ़ने के लिए अगला कदम कहें। | હું તમને આ {count} પગલાંમાં સમજાવીશ. આગળ વધવા માટે આગળનું પગલું બોલો. | | | | keep {count}; Lane hi10 (Requirement 51) |
| `walk.stopped (spoken)` | Walk ended. | वॉक समाप्त हुआ। | વૉક સમાપ્ત થયું. | | | | Lane hi10 (Requirement 51) |
| `walk.done (spoken)` | That is why. Say walk me through to hear it again. | यही कारण है। इसे फिर से सुनने के लिए मुझे समझाएं कहें। | તેથી જ. ફરીથી સાંભળવા માટે મને સમજાવો બોલો. | | | | Lane hi10 (Requirement 51) |
| `walk.none (spoken)` | There is no walk for this diagram. | इस चित्र के लिए कोई वॉक नहीं है। | આ આકૃતિ માટે કોઈ વૉક નથી. | | | | Lane hi16 (Planchette follow-up) |
| `walk.notRunning (spoken)` | No walk is running. Say walk me through to start one. | कोई वॉक नहीं चल रहा है। शुरू करने के लिए मुझे समझाएं कहें। | કોઈ વૉક ચાલી રહ્યું નથી. શરૂ કરવા માટે મને સમજાવો બોલો. | | | | Lane hi16 (Planchette follow-up) |
| `walk.find.segment (spoken)` | Find side {name}. | भुजा {name} ढूंढें। | બાજુ {name} શોધો. | | | | keep {name}; Lane hi10 (Requirement 51) |
| `walk.find.vertex (spoken)` | Find corner {name}. | कोना {name} ढूंढें। | ખૂણો {name} શોધો. | | | | keep {name}; Lane hi10 (Requirement 51) |
| `walk.find.bar (spoken)` | Find the bar {name}. | बार {name} ढूंढें। | સ્તંભ {name} શોધો. | | | | keep {name}; Lane hi10 (Requirement 51) |
| `walk.find.spot.origin (spoken)` | Find where the two axes cross. | वह स्थान ढूंढें जहाँ दोनों अक्ष मिलते हैं। | બંને અક્ષો જ્યાં મળે છે તે સ્થાન શોધો. | | | | Lane hi10 (Requirement 51) |
| `walk.find.spot.peak (spoken)` | Find the highest point of the curve. | वक्र का उच्चतम बिंदु ढूंढें। | વક્રનું ઉચ્ચતમ બિંદુ શોધો. | | | | Lane hi10 (Requirement 51) |
| `walk.find.spot.trough (spoken)` | Find the lowest point of the curve. | वक्र का निम्नतम बिंदु ढूंढें। | વક્રનું ન્યૂનતમ બિંદુ શોધો. | | | | Lane hi10 (Requirement 51) |
| `walk.pyth.leg (spoken)` | Side {name} is {value}{unit}. | भुजा {name} {value}{unit} है। | બાજુ {name} {value}{unit} છે. | | | | keep {name}, {value}, {unit}; Lane hi10 (Requirement 51) |
| `walk.pyth.rightFact (spoken)` | Corner {name} is a right angle, as the facts say. | कोना {name} एक समकोण है, जैसा कि तथ्यों में दिया गया है। | ખૂણો {name} એક કાટખૂણો છે, જેમ કે વિગતોમાં દર્શાવેલ છે. | | | | keep {name}; Lane hi10 (Requirement 51) |
| `walk.pyth.rightDrawn (spoken)` | Corner {name} looks like a right angle in the drawing. | चित्र में कोना {name} एक समकोण जैसा दिखता है। | આકૃતિમાં ખૂણો {name} કાટખૂણા જેવો દેખાય છે. | | | | keep {name}; Lane hi10 (Requirement 51) |
| `walk.pyth.hyp (spoken)` | Side {name} is across from the right angle. {a} squared is {aSq}. {b} squared is {bSq}. Together that is {sum}, and the square root of {sum} is {c}. So side {name} is {c}{unit}. | भुजा {name} समकोण के सामने है। {a} का वर्ग {aSq} है। {b} का वर्ग {bSq} है। दोनों का योग {sum} है, और {sum} का वर्गमूल {c} है। तो भुजा {name} {c}{unit} है। | બાજુ {name} કાટખૂણાની સામે છે. {a} નો વર્ગ {aSq} છે. {b} નો વર્ગ {bSq} છે. બંનેનો સરવાળો {sum} છે, અને {sum} નું વર્ગમૂળ {c} છે. તેથી બાજુ {name} {c}{unit} છે. | | | | keep {name}, {a}, {aSq}, {b}, {bSq}, {sum}, {c}, {unit}; Lane hi10 (Requirement 51) |
| `walk.bar.high (spoken)` | {label} is {value}. | {label} {value} है। | {label} {value} છે. | | | | keep {label}, {value}; Lane hi10 (Requirement 51) |
| `walk.bar.diff (spoken)` | {low} is {lowValue}. {highValue} minus {lowValue} is {diff}. So {high} is {diff} more than {low}. | {low} {lowValue} है। {highValue} घटा {lowValue} बराबर {diff} है। इसलिए {high} {low} से {diff} अधिक है। | {low} {lowValue} છે. {highValue} બાદ {lowValue} એટલે {diff}. તેથી {high} એ {low} કરતાં {diff} વધારે છે. | | | | keep {low}, {lowValue}, {highValue}, {diff}, {high}; Lane hi10 (Requirement 51) |
| `walk.longest.side (spoken)` | Side {name} is {value}{unit}. | भुजा {name} {value}{unit} है। | બાજુ {name} {value}{unit} છે. | | | | keep {name}, {value}, {unit}; Lane hi10 (Requirement 51) |
| `walk.curve.origin (spoken)` | The two axes cross here. | दोनों अक्ष यहाँ मिलते हैं। | બંને અક્ષો અહીં મળે છે. | | | | Lane hi10 (Requirement 51) |
| `walk.curve.peak (spoken)` | This is the highest point of the curve. | यह वक्र का उच्चतम बिंदु है। | આ વક્રનું ઉચ્ચતમ બિંદુ છે. | | | | Lane hi10 (Requirement 51) |
| `walk.curve.trough (spoken)` | This is the lowest point of the curve. | यह वक्र का निम्नतम बिंदु है। | આ વક્રનું ન્યૂનતમ બિંદુ છે. | | | | Lane hi10 (Requirement 51) |
| `walk.turn.prompt.hyp (spoken)` | Your turn. Touch the side across from the right angle at {vertex}. | आपकी बारी। {vertex} पर बने समकोण के सामने वाली भुजा को स्पर्श करें। | તમારો વારો. {vertex} આગળ કાટખૂણાની સામેની બાજુને સ્પર્શ કરો. | | | | keep {vertex}; Lane hi10 (Requirement 51) |
| `walk.turn.prompt.bar (spoken)` | Your turn. Touch the bar that is taller than {low}. | आपकी बारी। उस बार को स्पर्श करें जो {low} से लंबा है। | તમારો વારો. તે સ્તંભને સ્પર્શ કરો જે {low} કરતાં ઊંચો છે. | | | | keep {low}; Lane hi10 (Requirement 51) |
| `walk.turn.prompt.longest (spoken)` | Your turn. Touch the longest side. | आपकी बारी। सबसे लंबी भुजा को स्पर्श करें। | તમારો વારો. સૌથી લાંબી બાજુને સ્પર્શ કરો. | | | | Lane hi10 (Requirement 51) |
| `walk.turn.answer (spoken)` | It is {name}. Touch it. | यह {name} है। इसे स्पर्श करें। | તે {name} છે. તેને સ્પર્શ કરો. | | | | keep {name}; Lane hi10 (Requirement 51) |
| `walk.turn.right (spoken)` | Yes, that is {name}. | हाँ, वह {name} है। | હા, તે {name} છે. | | | | keep {name}; Lane hi10 (Requirement 51) |
| `walk.unit.mm (spoken)` | millimetres | मिलीमीटर | મિલીમીટર | | | | Lane hi10 (Requirement 51); unit mm |
| `walk.unit.cm (spoken)` | centimetres | सेंटीमीटर | સેન્ટિમીટર | | | | Lane hi10 (Requirement 51); unit cm |
| `walk.unit.m (spoken)` | metres | मीटर | મીટર | | | | Lane hi10 (Requirement 51); unit m |
| `walk.unit.km (spoken)` | kilometres | किलोमीटर | કિલોમીટર | | | | Lane hi10 (Requirement 51); unit km |
| `walk.unit.in (spoken)` | inches | इंच | ઇંચ | | | | Lane hi10 (Requirement 51); unit in |
| `walk.unit.ft (spoken)` | feet | फ़ीट | ફૂટ | | | | Lane hi10 (Requirement 51); unit ft |

---

## 31. Ghost Hand Build Screen (`hi12`, Requirement 52)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `build.open` | Make my own graph | मेरा अपना ग्राफ़ बनाएं | મારો પોતાનો આલેખ બનાવો | | | | Lane hi12 (Requirement 52); Capture button |
| `build.title` | Plot a graph | ग्राफ़ बनाएं | આલેખ બનાવો | | | | Lane hi12 (Requirement 52); screen heading |
| `build.prompt (spoken)` | Empty graph. x goes from 0 to 6 and y from 0 to 8. Set x and y, then press Pin. | खाली ग्राफ़। x 0 से 6 तक और y 0 से 8 तक है। x और y सेट करें, फिर पिन दबाएं। | ખાલી આલેખ. x 0 થી 6 અને y 0 થી 8 સુધી છે. x અને y સેટ કરો, પછી પિન દબાવો. | | | | Lane hi12 (Requirement 52); entry announcement |
| `build.xName` | x position | x स्थिति | x સ્થિતિ | | | | Lane hi12 (Requirement 52); accessible name of x slider |
| `build.yName` | y position | y स्थिति | y સ્થિતિ | | | | Lane hi12 (Requirement 52); accessible name of y slider |
| `build.pin` | Pin | पिन करें | પિન કરો | | | | Lane hi12 (Requirement 52); Pin button |
| `build.undo` | Undo | पूर्ववत करें | પૂર્વવત્ કરો | | | | Lane hi12 (Requirement 52); Undo button |
| `build.stitch` | Stitch in order | क्रम में जोड़ें | ક્રમમાં જોડો | | | | Lane hi12 (Requirement 52); Stitch button |
| `build.feel` | Feel | महसूस करें | અનુભવો | | | | Lane hi12 (Requirement 52); Feel button |
| `build.handIn` | Hand in | जमा करें | સબમિટ કરો | | | | Lane hi12 (Requirement 52); Hand in button |
| `build.pinned (spoken)` | Added point {id} at {label}. | {label} पर बिंदु {id} जोड़ा गया। | {label} પર બિંદુ {id} ઉમેર્યું. | | | | keep {id}, {label}; Lane hi12 (Requirement 52) |
| `build.occupied (spoken)` | There is already a point at {label}. It is {id}. | {label} पर पहले से ही एक बिंदु है। यह {id} है। | {label} પર પહેલેથી જ એક બિંદુ છે. તે {id} છે. | | | | keep {id}, {label}; Lane hi12 (Requirement 52) |
| `build.badInput (spoken)` | That position is not on the grid. | वह स्थिति ग्रिड पर नहीं है। | તે સ્થિતિ ગ્રીડ પર નથી. | | | | Lane hi12 (Requirement 52) |
| `build.undoPin (spoken)` | Undone. Point {id} removed. | पूर्ववत किया गया। बिंदु {id} हटा दिया गया। | પૂર્વવત્ કર્યું. બિંદુ {id} દૂર કર્યું. | | | | keep {id}; Lane hi12 (Requirement 52) |
| `build.undoStitch (spoken)` | Undone. The joins are removed. | पूर्ववत किया गया। जोड़ हटा दिए गए हैं। | પૂર્વવત્ કર્યું. જોડાણો દૂર કર્યા છે. | | | | Lane hi12 (Requirement 52) |
| `build.undoNothing (spoken)` | Nothing to undo. | पूर्ववत करने के लिए कुछ नहीं है। | પૂર્વવત્ કરવા માટે કંઈ નથી. | | | | Lane hi12 (Requirement 52) |
| `build.stitched (spoken)` | Joined {count} pairs of points, left to right. | बाएं से दाएं, बिंदुओं के {count} जोड़े जोड़े गए। | ડાબેથી જમણે, બિંદુઓની {count} જોડીઓ જોડી. | | | | keep {count}; Lane hi12 (Requirement 52) |
| `build.stitchNone (spoken)` | Add at least two points to join them. | बिंदुओं को जोड़ने के लिए कम से कम दो बिंदु जोड़ें। | બિંદુઓને જોડવા માટે ઓછામાં ઓછા બે બિંદુઓ ઉમેરો. | | | | Lane hi12 (Requirement 52) |
| `build.needPin (spoken)` | Add a point first. | पहले एक बिंदु जोड़ें। | પહેલાં એક બિંદુ ઉમેરો. | | | | Lane hi12 (Requirement 52) |
| `build.feelSmall (spoken)` | Points are close together on this screen. | इस स्क्रीन पर बिंदु एक दूसरे के करीब हैं। | આ સ્ક્રીન પર બિંદુઓ એકબીજાની નજીક છે. | | | | Lane hi12 (Requirement 52) |
| `build.backToForm (spoken)` | Back to the graph form. Your points are kept. | ग्राफ़ फ़ॉर्म पर वापस। आपके बिंदु रखे गए हैं। | આલેખ ફોર્મ પર પાછા. તમારા બિંદુઓ સાચવેલા છે. | | | | Lane hi12 (Requirement 52) |
| `build.leaveConfirm (spoken)` | Leave without handing in? Your points will be lost. | जमा किए बिना छोड़ें? आपके बिंदु खो जाएंगे। | સબમિટ કર્યા વિના બહાર નીકળો છો? તમારા બિંદુઓ ખોવાઈ જશે. | | | | Lane hi12 (Requirement 52) |
| `build.work.empty (spoken)` | No points yet. | अभी तक कोई बिंदु नहीं है। | હજુ સુધી કોઈ બિંદુ નથી. | | | | Lane hi12 (Requirement 52) |
| `build.work.count (spoken)` | {count} points. | {count} बिंदु। | {count} બિંદુઓ. | | | | keep {count}; Lane hi12 (Requirement 52) |
| `build.work.pin (spoken)` | Point {id}, {label}. | बिंदु {id}, {label}। | બિંદુ {id}, {label}. | | | | keep {id}, {label}; Lane hi12 (Requirement 52) |
| `build.work.stitched (spoken)` | {count} joins. | {count} जोड़। | {count} જોડાણો. | | | | keep {count}; Lane hi12 (Requirement 52) |
| `build.handin.title` | Hand in | जमा करें | સબમિટ કરો | | | | Lane hi12 (Requirement 52) |
| `build.handin.madeBy (spoken)` | Made by {name}. Not checked. | {name} द्वारा बनाया गया। जाँचा नहीं गया। | {name} દ્વારા બનાવેલ. ચકાસાયેલ નથી. | | | | keep {name}; Lane hi12 (Requirement 52) |
| `build.handin.notChecked (spoken)` | Not checked. | जाँचा नहीं गया। | ચકાસાયેલ નથી. | | | | Lane hi12 (Requirement 52) |
| `build.handin.copy` | Copy link and list | लिंक और सूची कॉपी करें | લિંક અને સૂચિ કૉપિ કરો | | | | Lane hi12 (Requirement 52) |
| `build.handin.copied (spoken)` | Copied. | कॉपी किया गया। | કૉપિ કર્યું. | | | | Lane hi12 (Requirement 52) |
| `build.handin.soon (spoken)` | Hand-in coming soon. | जमा करने की सुविधा जल्द आ रही है। | સબમિટ કરવાની સુવિધા ટૂંક સમયમાં આવી રહી છે. | | | | Lane hi12 (Requirement 52) |
| `build.xValue` | x {n} | x {n} | x {n} | | | | keep {n}; Lane hi14 (Requirement 52); slider visible text and valuetext |
| `build.yValue` | y {n} | y {n} | y {n} | | | | keep {n}; Lane hi14 (Requirement 52); slider visible text and valuetext |

## 6. Ghost Host lines (host.*, task 92, Requirement 53)

Hindi and Gujarati are plain and joke-free on purpose. Please check they read naturally when spoken aloud.

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
|---|---|---|---|---|---|---|---|
| `raw.reason.timeout (spoken)` | The reader was slow. Try once more. | रीडर धीमा था। एक बार फिर प्रयास करें। | રીડર ધીમું હતું. ફરી એકવાર પ્રયાસ કરો. | | | | Lane H-copy (task 92.5); machine-translated Hindi & Gujarati |
| `raw.reason.provider (spoken)` | The reader is not available right now. Try again in a minute. | रीडर अभी उपलब्ध नहीं है। एक मिनट में पुनः प्रयास करें। | રીડર અત્યારે ઉપલબ્ધ નથી. એક મિનિટમાં ફરી પ્રયાસ કરો. | | | | Lane H-copy (task 92.5); machine-translated Hindi & Gujarati |
| `crash.message (spoken)` | Oops, I tripped over my own bolts. Double-tap anywhere to restart. | कुछ गलत हो गया। पुनः आरंभ करने के लिए कहीं भी डबल-टैप करें। | કંઈક ખોટું થયું. ફરી શરૂ કરવા માટે ગમે ત્યાં ડબલ-ટેપ કરો. | | | | Lane H-copy (task 92.5); machine-translated Hindi & Gujarati |
| `host.start.greeting (spoken)` | Hi, I'm Ghost Host. I turn diagrams into touch and sound. Tap anywhere to begin. With TalkBack, double-tap. | नमस्ते, मैं घोस्ट होस्ट हूँ। मैं चित्रों को स्पर्श और ध्वनि में बदलता हूँ। शुरू करने के लिए कहीं भी टैप करें। टॉकबैक के साथ, डबल-टैप करें। | નમસ્તે, હું ગોસ્ટ હોસ્ટ છું. હું આકૃતિઓને સ્પર્શ અને અવાજમાં બદલું છું. શરૂ કરવા માટે ગમે ત્યાં ટેપ કરો. ટોકબેક સાથે, ડબલ-ટેપ કરો. | | | | Lane H-copy (task 92.5); Ghost Host greeting; machine-translated Hindi & Gujarati |
| `host.start.next (spoken)` | Tap anywhere to begin, or double-tap with TalkBack. | शुरू करने के लिए कहीं भी टैप करें, या टॉकबैक के साथ डबल-टैप करें। | શરૂ કરવા માટે ગમે ત્યાં ટેપ કરો, અથવા ટોકબેક સાથે ડબલ-ટેપ કરો. | | | | Lane H-copy (task 92.5); start next step; machine-translated Hindi & Gujarati |
| `host.capture.next (spoken)` | Take a photo of a diagram, choose an image, or try a sample. Samples work without internet. | चित्र का फोटो लें, छवि चुनें, या नमूना आज़माएं। नमूने बिना इंटरनेट के काम करते हैं। | આકૃતિનો ફોટો લો, ઇમેજ પસંદ કરો, અથવા નમૂનો અજમાવો. નમૂના ઇન્ટરનેટ વિના પણ કામ કરે છે. | | | | Lane H-copy (task 92.5); capture next step; machine-translated Hindi & Gujarati |
| `host.explore.next (spoken)` | Drag one finger to feel the diagram, or press Help any time. | चित्र महसूस करने के लिए एक उंगली खींचें, या किसी भी समय मदद दबाएं। | આકૃતિ અનુભવવા માટે એક આંગળી ખેંચો, અથવા કોઈપણ સમયે મદદ દબાવો. | | | | Lane H-copy (task 92.5); explore next step; machine-translated Hindi & Gujarati |
| `host.ask.next (spoken)` | Type your question and press Send, or press Ask to speak. | अपना प्रश्न टाइप करें और भेजें दबाएं, या बोलने के लिए पूछें दबाएं। | તમારો પ્રશ્ન લખો અને મોકલો દબાવો, અથવા બોલવા માટે પૂછો દબાવો. | | | | Lane H-copy (task 92.5); ask next step; machine-translated Hindi & Gujarati |
| `host.correct.next (spoken)` | Choose an element to adjust, or press Save when done. | बदलने के लिए कोई तत्व चुनें, या पूरा होने पर सहेजें दबाएं। | બદલવા માટે કોઈ ઘટક પસંદ કરો, અથવા પૂર્ણ થાય ત્યારે સાચવો દબાવો. | | | | Lane H-copy (task 92.5); correct next step; machine-translated Hindi & Gujarati |
| `host.teach.next (spoken)` | Choose Add point or Add edge, or press Load to open a diagram. | बिंदु जोड़ें या किनारा जोड़ें चुनें, या आरेख खोलने के लिए लोड दबाएं। | બિંદુ ઉમેરો અથવા કાંઠો ઉમેરો પસંદ કરો, અથવા આકૃતિ ખોલવા માટે લોડ દબાવો. | | | | Lane H-copy (task 92.5); teach next step; machine-translated Hindi & Gujarati |
| `host.build.next (spoken)` | Choose x and y on the sliders, then press Pin. | स्लाइडर पर x और y चुनें, फिर पिन दबाएं। | સ્લાઇડર પર x અને y પસંદ કરો, પછી પિન કરો દબાવો. | | | | Lane H-copy (task 92.5); build next step; machine-translated Hindi & Gujarati |
| `host.saved.next (spoken)` | Choose a saved diagram to open, or press Back to return. | खोलने के लिए कोई सहेजा गया आरेख चुनें, या वापस जाने के लिए बैक दबाएं। | ખોલવા માટે કોઈ સેવ કરેલી આકૃતિ પસંદ કરો, અથવા પાછા જવા માટે બેક દબાવો. | | | | Lane H-copy (task 92.5); saved next step; machine-translated Hindi & Gujarati |
| `host.saved.emptyNext (spoken)` | Press Back, then take a photo or try a sample. It is saved here. | बैक दबाएं, फिर फोटो लें या नमूना आज़माएं। वह यहां सहेजा जाएगा। | બેક દબાવો, પછી ફોટો લો અથવા નમૂનો અજમાવો. તે અહીં સેવ થશે. | | | | Task 93.3 (Requirement 53.24b); next step for an EMPTY saved list; machine-translated Hindi & Gujarati, plain and joke-free |
| `host.settings.next (spoken)` | Choose your language and speech speed, or press Close when done. | अपनी भाषा और बोलने की गति चुनें, या पूरा होने पर बंद करें दबाएं। | તમારી ભાષા અને વાણી ગતિ પસંદ કરો, અથવા પૂર્ણ થાય ત્યારે બંધ કરો દબાવો. | | | | Lane H-copy (task 92.5); settings next step; machine-translated Hindi & Gujarati |
| `host.raw.next (spoken)` | Drag one finger to feel the rough outlines, or press Back to try another image. | कच्ची रूपरेखा महसूस करने के लिए एक उंगली खींचें, या दूसरी छवि आज़माने के लिए बैक दबाएं। | કાચી રૂપરેખા અનુભવવા માટે એક આંગળી ખેંચો, અથવા બીજી ઇમેજ અજમાવવા માટે બેક દબાવો. | | | | Lane H-copy (task 92.5); raw next step; machine-translated Hindi & Gujarati |

---

## 32. Ghost Hunt on Walk (`walk.hunt.*`, `hunt.start`, Requirement 55, Lane L2)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `walk.hunt.intro (spoken)` | Ghost hunt. I hid {count} things in this picture. Find each one with your finger. | घोस्ट हंट। मैंने इस चित्र में {count} चीजें छिपाई हैं। अपनी उंगली से प्रत्येक को ढूंढें। | ગોસ્ટ હન્ટ. મેં આ આકૃતિમાં {count} વસ્તુઓ છુપાવી છે. તમારી આંગળીથી દરેકને શોધો. | | | | keep {count}; Lane L2 (Requirement 55); machine-translated, native review pending |
| `walk.hunt.prompt.vertex (spoken)` | Hunt for corner {name}. | कोना {name} ढूंढें। | ખૂણો {name} શોધો. | | | | keep {name}; Lane L2 (Requirement 55); machine-translated, native review pending |
| `walk.hunt.prompt.longest (spoken)` | Hunt for the side that is drawn longest. | उस भुजा को ढूंढें जो सबसे लंबी खींची गई है। | તે બાજુ શોધો જે સૌથી લાંબી દોરેલી છે. | | | | Lane L2 (Requirement 55); machine-translated, native review pending |
| `walk.hunt.prompt.rightAngle (spoken)` | Hunt for the corner that looks like a right angle in the drawing. | उस कोने को ढूंढें जो चित्र में समकोण जैसा दिखता है। | તે ખૂણો શોધો જે આકૃતિમાં કાટખૂણા જેવો દેખાય છે. | | | | Lane L2 (Requirement 55); machine-translated, native review pending |
| `walk.hunt.prompt.tallest (spoken)` | Hunt for the bar that is drawn tallest. | उस बार को ढूंढें जो सबसे ऊंचा खींचा गया है। | તે સ્તંભ શોધો જે સૌથી ઊંચો દોરેલો છે. | | | | Lane L2 (Requirement 55); machine-translated, native review pending |
| `walk.hunt.prompt.shortest (spoken)` | Hunt for the bar that is drawn shortest. | उस बार को ढूंढें जो सबसे छोटा खींचा गया है। | તે સ્તંભ શોધો જે સૌથી નીચો દોરેલો છે. | | | | Lane L2 (Requirement 55); machine-translated, native review pending |
| `walk.hunt.found (spoken)` | You caught {name}. Say next step for the next one. | आपने {name} को पकड़ लिया। अगले के लिए अगला कदम कहें। | તમે {name} ને પકડી લીધું. આગળના માટે આગળનું પગલું બોલો. | | | | keep {name}; Lane L2 (Requirement 55); machine-translated, native review pending |
| `walk.hunt.done (spoken)` | You caught all {count}. Tap Ghost hunt to play again. | आपने सभी {count} को पकड़ लिया। फिर से खेलने के लिए घोस्ट हंट पर टैप करें। | તમે બધા {count} ને પકડી લીધા. ફરી રમવા માટે ગોસ્ટ હન્ટ પર ટેપ કરો. | | | | keep {count}; Lane L2 (Requirement 55); machine-translated, native review pending |
| `walk.hunt.none (spoken)` | There is no hunt for this picture. | इस चित्र के लिए कोई हंट नहीं है। | આ આકૃતિ માટે કોઈ હન્ટ નથી. | | | | Lane L2 (Requirement 55); machine-translated, native review pending |
| `hunt.start` | Ghost hunt | घोस्ट हंट | ગોસ્ટ હન્ટ | | | | Lane L2 (Requirement 55); Ghost hunt button; machine-translated, native review pending |
| `settings.spooky` | Spooky effects | डरावने प्रभाव | ડરામણી અસરો | | | | Lane S1 (Requirement 56); machine-written, plain, no jokes; native review pending |
| `settings.spooky.hint` | Fog, glowing eyes and creature jokes. | कोहरा, चमकती आँखें और जीव के मज़ाक। | ધુમ્મસ, ચમકતી આંખો અને જીવની મજાક. | | | | Lane S1 (Requirement 56); machine-written, plain, no jokes; native review pending |
| `settings.spooky.on (spoken)` | Spooky effects on. | डरावने प्रभाव चालू। | ડરામણી અસરો ચાલુ. | | | | Lane S1 (Requirement 56); machine-written, plain, no jokes; native review pending |
| `settings.spooky.off (spoken)` | Spooky effects off. | डरावने प्रभाव बंद। | ડરામણી અસરો બંધ. | | | | Lane S1 (Requirement 56); machine-written, plain, no jokes; native review pending |

---

## 33. Spooky Ghost Host Copy (`spooky.*`, Requirement 56, Lane S2)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `spooky.capture.success (spoken)` | It is alive. The creature opened its eyes on this diagram. Drag one finger to feel it, or press Help. | चित्र महसूस करने के लिए एक उंगली खींचें, या मदद दबाएं। | આકૃતિ અનુભવવા માટે એક આંગળી ખેંચો, અથવા મદદ દબાવો. | | | | Lane S2 (Requirement 56); spooky success after capture; English-only joke in en; Hindi & Gujarati plain and joke-free |
| `spooky.sample.loaded (spoken)` | The bolts are tight and the sample is ready. Drag one finger to feel it, or press Help. | नमूना तैयार है। महसूस करने के लिए एक उंगली खींचें, या मदद दबाएं। | નમૂનો તૈયાર છે. અનુભવવા માટે એક આંગળી ખેંચો, અથવા મદદ દબાવો. | | | | Lane S2 (Requirement 56); spooky sample loaded; English-only joke in en; Hindi & Gujarati plain and joke-free |
| `spooky.saved (spoken)` | Locked in the creature memory jar. Press Back to return, or choose another diagram. | आरेख सहेजा गया। वापस जाने के लिए बैक दबाएं, या दूसरा आरेख चुनें। | આકૃતિ સેવ થઈ. પાછા જવા માટે બેક દબાવો, અથવા બીજી આકૃતિ પસંદ કરો. | | | | Lane S2 (Requirement 56); spooky saved diagram; English-only joke in en; Hindi & Gujarati plain and joke-free |
| `spooky.capture.photo (spoken)` | A bat flew off with my lens cap. The photo did not reach me. Press Take photo to try again, or try a sample. | फोटो मुझ तक नहीं पहुंचा। पुनः प्रयास करने के लिए फोटो लें दबाएं, या कोई नमूना आज़माएं। | ફોટો મારા સુધી પહોંચ્યો નથી. ફરી પ્રયાસ કરવા માટે ફોટો લો દબાવો, અથવા નમૂનો અજમાવો. | | | | Lane S2 (Requirement 56); spooky photo error; English-only joke in en; Hindi & Gujarati plain and joke-free |
| `spooky.capture.busy (spoken)` | My bolts came loose in the storm. The diagram did not load. Wait a moment, then press Take photo again. | चित्र लोड नहीं हुआ। एक पल प्रतीक्षा करें, फिर से फोटो लें दबाएं। | આકૃતિ લોડ થઈ નહીં. થોડીવાર રાહ જુઓ, પછી ફરીથી ફોટો લો દબાવો. | | | | Lane S2 (Requirement 56); spooky slow or busy error; English-only joke in en; Hindi & Gujarati plain and joke-free |
| `spooky.ask.noSpeech (spoken)` | Cobwebs got tangled in my ears. I did not hear a question. Press Ask to try again. | मुझे कोई प्रश्न सुनाई नहीं दिया। पुनः प्रयास करने के लिए पूछें दबाएं। | મને કોઈ પ્રશ્ન સંભળાયો નથી. ફરી પ્રયાસ કરવા માટે પૂછો દબાવો. | | | | Lane S2 (Requirement 56); spooky no speech heard error; English-only joke in en; Hindi & Gujarati plain and joke-free |

---

## 34. Wake Intro (`T99`, Requirement 57)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `host.intro.greeting (spoken)` | Hi, I'm Ghost Host. I turn diagrams into touch and sound. | नमस्ते, मैं घोस्ट होस्ट हूँ। मैं चित्रों को स्पर्श और ध्वनि में बदलता हूँ। | નમસ્તે, હું ગોસ્ટ હોસ્ટ છું. હું આકૃતિઓને સ્પર્શ અને અવાજમાં બદલું છું. | | | | Lane T99a (Requirement 57); Wake intro beat 1 spoken greeting; machine-translated Hindi & Gujarati, native review pending |
| `intro.skip` | Skip intro | परिचय छोड़ें | પરિચય છોડો | | | | Lane T99a (Requirement 57); Skip button label (short for TalkBack); machine-translated Hindi & Gujarati, native review pending |
| `intro.label` | Ghost Touch intro | घोस्ट टच परिचय | ગોસ્ટ ટચ પરિચય | | | | Lane T99a (Requirement 57); accessible label for intro section; machine-translated Hindi & Gujarati, native review pending |
| `settings.replayIntro` | Replay intro | परिचय फिर से चलाएं | પરિચય ફરીથી ચલાવો | | | | Lane T99a (Requirement 57); Settings button to replay intro; machine-translated Hindi & Gujarati, native review pending |
| `settings.replayIntro.hint` | Hear and feel the short introduction again. | संक्षिप्त परिचय फिर से सुनें और महसूस करें। | ટૂંકો પરિચય ફરીથી સાંભળો અને અનુભવો. | | | | Lane T99a (Requirement 57); hint under Replay intro button; machine-translated Hindi & Gujarati, native review pending |

---

## 35. Explore Home Logo (`T121`)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `explore.home` | Home: take a photo or try a sample | होम: फोटो लें या नमूना आज़माएं | હોમ: ફોટો લો અથવા નમૂનો અજમાવો | | | | T121; machine, needs review |

## 36. Graph landmarks (next peak, how many peaks)

| Key | English | Hindi | Gujarati | Hindi OK? | Gujarati OK? | Better wording | Notes |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `landmark.kind.peak` | peak | शिखर | શિખર | | | | Graph landmarks; machine, needs review |
| `landmark.kind.trough` | trough | गर्त | ગર્ત | | | | Graph landmarks; machine, needs review |
| `landmark.kind.zero` | x-axis crossing | x-अक्ष कटान | x-અક્ષ છેદન | | | | Graph landmarks; machine, needs review |
| `landmark.label` | {kind} {n} of {total} | {total} में से {kind} {n} | {total} માંથી {kind} {n} | | | | Graph landmarks; machine, needs review |
| `landmark.labelAbout` | {kind} {n} of about {total} | लगभग {total} में से {kind} {n} | આશરે {total} માંથી {kind} {n} | | | | Graph landmarks; machine, needs review |
| `landmark.at` | {label}, {pos}. | {label}, {pos}। | {label}, {pos}. | | | | Graph landmarks; machine, needs review |
| `landmark.noMore.peak` | No more peaks. | और शिखर नहीं हैं। | વધુ શિખર નથી. | | | | Graph landmarks; machine, needs review |
| `landmark.noMore.trough` | No more troughs. | और गर्त नहीं हैं। | વધુ ગર્ત નથી. | | | | Graph landmarks; machine, needs review |
| `landmark.noMore.zero` | No more x-axis crossings. | x-अक्ष के और कटान नहीं हैं। | x-અક્ષના વધુ છેદન નથી. | | | | Graph landmarks; machine, needs review |
| `landmark.none.peak` | This graph has no peaks. | इस ग्राफ़ में कोई शिखर नहीं है। | આ આલેખમાં કોઈ શિખર નથી. | | | | Graph landmarks; machine, needs review |
| `landmark.none.trough` | This graph has no troughs. | इस ग्राफ़ में कोई गर्त नहीं है। | આ આલેખમાં કોઈ ગર્ત નથી. | | | | Graph landmarks; machine, needs review |
| `landmark.none.zero` | The curve does not cross the x-axis. | वक्र x-अक्ष को नहीं काटता। | વક્ર x-અક્ષને છેદતો નથી. | | | | Graph landmarks; machine, needs review |
| `landmark.noAxis` | This graph has no x-axis marked, so I cannot find where the curve crosses it. | इस ग्राफ़ में x-अक्ष नहीं दिखाया गया है, इसलिए मैं नहीं बता सकता कि वक्र उसे कहाँ काटता है। | આ આલેખમાં x-અક્ષ દર્શાવેલ નથી, તેથી વક્ર તેને ક્યાં છેદે છે તે હું શોધી શકતો નથી. | | | | Graph landmarks; machine, needs review |
| `landmark.notGraph` | Peaks, troughs and crossings are only found on a graph. | शिखर, गर्त और कटान केवल ग्राफ़ पर मिलते हैं। | શિખર, ગર્ત અને છેદન ફક્ત આલેખ પર મળે છે. | | | | Graph landmarks; machine, needs review |
| `landmark.count.peak.one` | There is 1 peak. | 1 शिखर है। | 1 શિખર છે. | | | | Graph landmarks; machine, needs review |
| `landmark.count.peak.many` | There are {n} peaks. | {n} शिखर हैं। | {n} શિખર છે. | | | | Graph landmarks; machine, needs review |
| `landmark.count.peak.aboutOne` | There is about 1 peak. | लगभग 1 शिखर है। | આશરે 1 શિખર છે. | | | | Graph landmarks; machine, needs review |
| `landmark.count.peak.aboutMany` | There are about {n} peaks. | लगभग {n} शिखर हैं। | આશરે {n} શિખર છે. | | | | Graph landmarks; machine, needs review |
| `landmark.count.trough.one` | There is 1 trough. | 1 गर्त है। | 1 ગર્ત છે. | | | | Graph landmarks; machine, needs review |
| `landmark.count.trough.many` | There are {n} troughs. | {n} गर्त हैं। | {n} ગર્ત છે. | | | | Graph landmarks; machine, needs review |
| `landmark.count.trough.aboutOne` | There is about 1 trough. | लगभग 1 गर्त है। | આશરે 1 ગર્ત છે. | | | | Graph landmarks; machine, needs review |
| `landmark.count.trough.aboutMany` | There are about {n} troughs. | लगभग {n} गर्त हैं। | આશરે {n} ગર્ત છે. | | | | Graph landmarks; machine, needs review |
| `landmark.count.zero.one` | The curve crosses the x-axis once. | वक्र x-अक्ष को एक बार काटता है। | વક્ર x-અક્ષને એક વાર છેદે છે. | | | | Graph landmarks; machine, needs review |
| `landmark.count.zero.many` | The curve crosses the x-axis {n} times. | वक्र x-अक्ष को {n} बार काटता है। | વક્ર x-અક્ષને {n} વાર છેદે છે. | | | | Graph landmarks; machine, needs review |
| `landmark.count.zero.aboutOne` | The curve crosses the x-axis about once. | वक्र x-अक्ष को लगभग एक बार काटता है। | વક્ર x-અક્ષને આશરે એક વાર છેદે છે. | | | | Graph landmarks; machine, needs review |
| `landmark.count.zero.aboutMany` | The curve crosses the x-axis about {n} times. | वक्र x-अक्ष को लगभग {n} बार काटता है। | વક્ર x-અક્ષને આશરે {n} વાર છેદે છે. | | | | Graph landmarks; machine, needs review |
