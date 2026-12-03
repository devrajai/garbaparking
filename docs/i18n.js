/*!
 * GarbaPark — bilingual toggle + Pari launcher
 * ---------------------------------------------
 * Adds two fixed widgets to the page:
 *   1. An EN / ગુ language switch (bottom-left)
 *   2. An "Ask Pari" button linking to pari.html (bottom-right)
 *
 * Translation works by swapping text nodes against a dictionary of
 * exact strings (docs/i18n/gu.json). No build step, no dependencies.
 * Strings missing from the dictionary simply stay in English, so a gap
 * degrades quietly instead of breaking the layout.
 */
(function () {
  'use strict';

  var STORE_KEY = 'gp_lang';
  var DICT = {
 "GarbaPark Vadodara — Project Model": "ગરબાપાર્ક વડોદરા — પ્રોજેક્ટ મોડેલ",
 "Contents": "અનુક્રમણિકા",
 "1 · The problem": "1 · સમસ્યા",
 "2 · How it works": "2 · તે કેવી રીતે કામ કરે છે",
 "3 · The pass system": "3 · પાસ સિસ્ટમ",
 "4 · Find my vehicle": "4 · મારું વાહન શોધો",
 "5 · Vadodara rollout": "5 · વડોદરા રોલઆઉટ",
 "6 · Free tech stack": "6 · ફ્રી ટેક સ્ટેક",
 "7 · Privacy & data": "7 · પ્રાઇવસી અને ડેટા",
 "8 · What it costs": "8 · તેનો ખર્ચ કેટલો છે",
 "9 · Next steps": "9 · આગળનાં પગલાં",
 "Project model · personal build · free of cost": "પ્રોજેક્ટ મોડેલ · પર્સનલ બિલ્ડ · મફત",
 "GarbaPark": "ગરબાપાર્ક",
 "Vadodara": "વડોદરા",
 "Book your two-wheeler or car parking": "તમારી ટુ-વ્હીલર અથવા કાર પાર્કિંગ બુક કરો",
 "before": "તમે ગરબા પ્લોટ પર પહોંચો તે પહેલાં.",
 "you reach the garba plot. Season pass includes parking. Daily pass pre-books a slot. A camera reads your number plate at the gate — no cash, no queue, no half-refunds. And an optional": "સીઝન પાસમાં પાર્કિંગનો સમાવેશ થાય છે. ડેઇલી પાસ સ્લોટ પ્રી-બુક કરે છે. ગેટ પર એક કેમેરા તમારી નંબર પ્લેટ વાંચે છે — કોઈ રોકડ નહીં, કોઈ કતાર નહીં, કોઈ અડધા રિફંડ નહીં. અને એક વૈકલ્પિક",
 "“find my parked vehicle”": "“મારું પાર્ક કરેલું વાહન શોધો”",
 "pin that you can switch off any time.": "પિન જેને તમે ગમે ત્યારે બંધ કરી શકો છો.",
 "Pilot:": "પાયલોટ:",
 "1 plot": "1 પ્લોટ",
 "Then:": "પછી:",
 "city-wide Vadodara": "સમગ્ર વડોદરા શહેરમાં",
 "Running cost:": "ચાલુ ખર્ચ:",
 "₹0 to start": "શરૂઆત કરવા માટે ₹0",
 "Entry:": "પ્રવેશ:",
 "ANPR camera": "ANPR કેમેરા",
 "The problem on the ground": "ગ્રાઉન્ડ પરની સમસ્યા",
 "Every Navratri night in Vadodara, the same scene repeats outside the big plots: a kilometre of two-wheelers waiting to park, one person at the gate collecting cash, and a payment app that fails because the network is jammed with ten thousand other phones. You pay first, you may not get a slot, and there is": "વડોદરામાં દરેક નવરાત્રીની રાત્રે મોટા પ્લોટની બહાર એ જ દ્રશ્ય પુનરાવર્તિત થાય છે: પાર્ક કરવા માટે રાહ જોતા ટુ-વ્હીલર્સની એક કિલોમીટર લાંબી લાઇન, ગેટ પર રોકડ એકત્રિત કરતી એક વ્યક્તિ, અને એક પેમેન્ટ એપ જે નિષ્ફળ જાય છે કારણ કે નેટવર્ક અન્ય દસ હજાર ફોનથી જામ થઈ ગયું હોય છે. તમે પહેલા ચૂકવણી કરો છો, તમને કદાચ સ્લોટ ન મળે, અને ત્યાં",
 "no refund": "કોઈ રિફંડ નથી",
 "Queue": "કતાર",
 "Long parking lines": "પાર્કિંગની લાંબી લાઇનો",
 "Everyone arrives in the same 8–10 pm window. The plot fills, people circle, and the queue backs onto the main road.": "દરેક જણ એક જ 8–10 pm ની વિન્ડોમાં આવે છે. પ્લોટ ભરાઈ જાય છે, લોકો ચક્કર લગાવે છે, અને કતાર મુખ્ય રસ્તા પર પાછળ જાય છે.",
 "Payment": "ચુકવણી",
 "Cash or dead network": "રોકડ અથવા ડેડ નેટવર્ક",
 "The gate runs on cash, and UPI fails at peak. Change runs out. No digital record, no receipt, no accountability.": "ગેટ રોકડ પર ચાલે છે, અને પીક સમયે UPI નિષ્ફળ જાય છે. છૂટા પૈસા ખૂટી જાય છે. કોઈ ડિજિટલ રેકોર્ડ નહીં, કોઈ રસીદ નહીં, કોઈ જવાબદારી નહીં.",
 "Fairness": "નિષ્પક્ષતા",
 "Paid but no slot": "ચુકવણી કરી છે પણ સ્લોટ નથી",
 "You pay at the gate, then find the area full — and there is no refund and no way to prove you paid.": "તમે ગેટ પર ચૂકવણી કરો છો, પછી જુઓ છો કે વિસ્તાર ભરાઈ ગયો છે — અને ત્યાં કોઈ રિફંડ નથી અને તમે ચૂકવણી કરી છે તે સાબિત કરવાનો કોઈ રસ્તો નથી.",
 "The core shift this model makes:": "આ મોડેલનો મુખ્ય ફેરફાર:",
 "move the transaction": "ટ્રાન્ઝેક્શનને ખસેડો",
 "arrival. Reserve the slot, pay online while the network is calm, and let the gate verify you by number plate in under ten seconds. The queue disappears because there is nothing to settle at the gate.": "આગમન. નેટવર્ક શાંત હોય ત્યારે ઓનલાઈન સ્લોટ રિઝર્વ કરો અને ભાડું ચૂકવો, અને ગેટ પર દસ સેકન્ડથી ઓછા સમયમાં નંબર પ્લેટ દ્વારા તમારી ચકાસણી થવા દો. લાઈન ગાયબ થઈ જાય છે કારણ કે ગેટ પર પતાવવા માટે કંઈ હોતું નથી.",
 "How one vehicle gets in": "એક વાહન કેવી રીતે અંદર જાય છે",
 "Two paths, one gate. A": "બે રસ્તા, એક ગેટ. એક",
 "season pass": "સીઝન પાસ",
 "already carries parking, so the holder drives straight to the camera. A": "જેમાં પહેલેથી જ પાર્કિંગ સામેલ છે, તેથી ધારક સીધો કેમેરા તરફ ડ્રાઇવ કરે છે. એક",
 "daily pass": "દૈનિક પાસ",
 "requires a slot booked and paid in advance. Either way, the gate reads the plate and decides.": "માટે અગાઉથી સ્લોટ બુક અને પેમેન્ટ કરવું જરૂરી છે. કોઈપણ રીતે, ગેટ પ્લેટ વાંચે છે અને નિર્ણય લે છે.",
 "Ctrl / Cmd + wheel to zoom · drag to pan when zoomed · double-click to fit": "ઝૂમ કરવા માટે Ctrl / Cmd + વ્હીલ · ઝૂમ કરેલું હોય ત્યારે પેન કરવા માટે ડ્રેગ કરો · ફિટ કરવા માટે ડબલ-ક્લિક કરો",
 "Loading…": "લોડિંગ…",
 "At the gate": "ગેટ પર",
 "Camera does the checking": "કેમેરા તપાસ કરે છે",
 "An ANPR camera reads the plate as the bike approaches. If it matches a pass, the barrier lifts. If not, the rider falls back to a QR scan or cash — so a dead phone never blocks the line.": "બાઈક નજીક આવે ત્યારે એક ANPR કેમેરા પ્લેટ વાંચે છે. જો તે પાસ સાથે મેચ થાય, તો બેરિયર ઊંચું થાય છે. જો નહીં, તો રાઈડર QR સ્કેન અથવા રોકડ વિકલ્પ પર પાછો ફરે છે — તેથી ડેડ ફોન ક્યારેય લાઈનને બ્લોક કરતો નથી.",
 "One pass, one vehicle": "એક પાસ, એક વાહન",
 "Plate is the identity": "પ્લેટ એ ઓળખ છે",
 "Each pass is tied to one registered number plate. That stops pass-sharing and makes overstay easy to bill automatically — the wallet is debited the moment the vehicle exits late.": "દરેક પાસ એક રજિસ્ટર્ડ નંબર પ્લેટ સાથે જોડાયેલ છે. આ પાસ શેર કરવાનું અટકાવે છે અને ઓવરસ્ટે માટે આપમેળે બિલ બનાવવાનું સરળ બનાવે છે — વાહન મોડું બહાર નીકળે તે જ ક્ષણે વોલેટમાંથી પૈસા કપાઈ જાય છે.",
 "Season pass vs daily pass": "સીઝન પાસ વિરુદ્ધ દૈનિક પાસ",
 "The whole model turns on one rule: a season pass": "આખું મોડેલ એક નિયમ પર આધારિત છે: એક સીઝન પાસ",
 "includes": "માં સામેલ છે",
 "parking; a daily pass": "પાર્કિંગ; એક દૈનિક પાસ",
 "must reserve": "એ સ્લોટ રિઝર્વ કરવો જ જોઈએ",
 "a slot. That keeps regulars frictionless and lets occasional visitors get a guaranteed spot without blocking the gate.": ". આ નિયમિત લોકોને મુશ્કેલી વિનાની સુવિધા આપે છે અને ક્યારેક આવતા મુલાકાતીઓને ગેટ બ્લોક કર્યા વિના ખાતરીપૂર્વકની જગ્યા મેળવવાની મંજૂરી આપે છે.",
 "What happens": "શું થાય છે",
 "Season pass": "સીઝન પાસ",
 "Daily pass": "દૈનિક પાસ",
 "Walk-in": "વોક-ઈન",
 "Parking slot": "પાર્કિંગ સ્લોટ",
 "Included": "સામેલ છે",
 "Must pre-book": "અગાઉથી બુક કરવું ફરજિયાત છે",
 "No guarantee": "કોઈ ગેરંટી નથી",
 "When you pay": "તમે ક્યારે ચૂકવણી કરો છો",
 "Once, for the season": "એકવાર, સીઝન માટે",
 "Online, before entry": "પ્રવેશ પહેલાં ઓનલાઈન",
 "At the gate, if space left": "ગેટ પર, જો જગ્યા બાકી હોય",
 "Gate entry": "ગેટ એન્ટ્રી",
 "ANPR opens on plate match": "પ્લેટ મેચ થવા પર ANPR ખુલે છે",
 "QR scan or cash": "QR સ્કેન અથવા રોકડ",
 "1 plate registered": "1 પ્લેટ રજિસ્ટર્ડ",
 "Not registered": "રજિસ્ટર્ડ નથી",
 "Overstay": "ઓવરસ્ટે",
 "Wallet auto-deduct": "વોલેટમાંથી ઓટો-ડેડક્ટ",
 "Cash at exit": "બહાર નીકળતી વખતે રોકડ",
 "Refund if no show": "જો ન આવે તો રિફંડ",
 "Auto-refund to wallet": "વોલેટમાં ઓટો-રિફંડ",
 "Best for": "આના માટે શ્રેષ્ઠ",
 "Regulars, all 9 nights": "નિયમિત લોકો, બધી 9 રાત",
 "One-night visitors": "એક રાતના મુલાકાતીઓ",
 "Last-minute arrivals": "છેલ્લી ઘડીના આગમન",
 "The refund fix.": "રિફંડનો ઉકેલ.",
 "A daily pass that is booked but not used is auto-refunded to the wallet — the exact “paid but no slot, no half-back” problem, solved by reversing it: the money only leaves when the plate actually passes the camera, or is returned if the slot goes unused.": "દૈનિક પાસ જે બુક થઈ ગયો હોય પણ ઉપયોગમાં ન લેવાયો હોય તેનું વોલેટમાં ઓટો-રિફંડ થાય છે — આ બરાબર “ચૂકવણી થઈ પણ સ્લોટ નથી, અડધા પૈસા પાછા નહીં” સમસ્યા છે, જેને ઉલટાવીને ઉકેલવામાં આવી છે: જ્યારે પ્લેટ ખરેખર કેમેરા પાસેથી પસાર થાય ત્યારે જ પૈસા કપાય છે, અથવા જો સ્લોટ વપરાયા વિનાનો રહે તો પાછા મળે છે.",
 "Find where you parked": "તમે ક્યાં પાર્ક કર્યું છે તે શોધો",
 "Optional feature: when you enter, the app can drop a pin at your parking spot and show it on a map, so you can walk back to your bike or car without hunting. Because it is a location feature, it is": "વૈકલ્પિક સુવિધા: જ્યારે તમે પ્રવેશ કરો છો, ત્યારે એપ તમારા પાર્કિંગ સ્પોટ પર એક પિન મૂકી શકે છે અને તેને નકશા પર બતાવી શકે છે, જેથી તમે શોધ્યા વિના તમારી બાઇક અથવા કાર પાસે પાછા જઈ શકો. કારણ કે આ એક લોકેશન સુવિધા છે, તે",
 "off by default": "ડિફોલ્ટ રૂપે બંધ હોય છે",
 "— you choose to switch it on, and you can wipe it any time.": "— તમે તેને ચાલુ કરવાનું પસંદ કરી શકો છો, અને તમે તેને ગમે ત્યારે બંધ કરી શકો છો.",
 "Remember my parking spot": "મારી પાર્કિંગ સ્પોટ યાદ રાખો",
 "Off by default. When on, your spot is saved only on this device so you can find it again.": "ડિફોલ્ટ રૂપે બંધ. જ્યારે ચાલુ હોય, ત્યારે તમારી સ્પોટ ફક્ત આ ઉપકરણ પર જ સેવ થાય છે જેથી તમે તેને ફરીથી શોધી શકો.",
 "I've parked here": "મેં અહીં પાર્ક કર્યું છે",
 "Clear": "ક્લિયર",
 "Use my current GPS location": "મારું વર્તમાન GPS લોકેશન વાપરો",
 "Toggle is": "ટોગલ છે",
 "off": "બંધ",
 ". Move the map to where you parked and press": ". નકશાને તમે જ્યાં પાર્ક કર્યું છે ત્યાં ખસેડો અને દબાવો",
 "“I've parked here”": "“મેં અહીં પાર્ક કર્યું છે”",
 "— nothing is saved until you turn the toggle on.": "— જ્યાં સુધી તમે ટોગલ ચાલુ ન કરો ત્યાં સુધી કંઈ સેવ થતું નથી.",
 "Privacy, in plain words.": "સરળ શબ્દોમાં ગોપનીયતા.",
 "A parking pin is personal location data. This demo keeps it in your own browser only. In the live app it would be opt-in, never sold, and deletable in one tap.": "પાર્કિંગ પિન એ વ્યક્તિગત લોકેશન ડેટા છે. આ ડેમો તેને ફક્ત તમારા પોતાના બ્રાઉઝરમાં જ રાખે છે. લાઇવ એપમાં તે ઓપ્ટ-ઇન હશે, ક્યારેય વેચવામાં આવશે નહીં, અને એક ટેપમાં ડિલીટ કરી શકાશે.",
 "Example garba plots": "ગરબા પ્લોટના ઉદાહરણો",
 "Your parked vehicle": "તમારું પાર્ક કરેલું વાહન",
 "Vadodara rollout: pilot, then city": "વડોદરા રોલઆઉટ: પાયલોટ, પછી શહેર",
 "Prove it on one plot in one Navratri, then scale. The pilot is about surviving peak load, not about features.": "એક નવરાત્રિમાં એક પ્લોટ પર સાબિત કરો, પછી સ્કેલ કરો. પાયલોટ એ પીક લોડમાંથી બચવા વિશે છે, ફીચર્સ વિશે નહીં.",
 "Phase 1 · Pilot — 1 plot": "તબક્કો 1 · પાયલોટ — 1 પ્લોટ",
 "One plot, one season": "એક પ્લોટ, એક સિઝન",
 "Pick a single high-footfall garba ground. Run passes + pre-booked daily slots + one ANPR camera at the two-wheeler gate. Offline fallback (QR/cash) stays on. Goal: get 2,000+ vehicles through without a queue, and prove the auto-deduct and refund logic works in the real crowd.": "વધુ ભીડવાળું એક ગરબા ગ્રાઉન્ડ પસંદ કરો. ટુ-વ્હીલર ગેટ પર પાસ + પ્રી-બુક કરેલા દૈનિક સ્લોટ્સ + એક ANPR કેમેરા ચલાવો. ઑફલાઇન ફોલબેક (QR/રોકડ) ચાલુ રાખો. ધ્યેય: 2,000 થી વધુ વાહનોને કતાર વિના પસાર કરવા, અને સાબિત કરવું કે વાસ્તવિક ભીડમાં ઓટો-ડેડક્ટ અને રિફંડ લોજિક કામ કરે છે.",
 "Phase 2 · Hardening": "તબક્કો 2 · હાર્ડનિંગ",
 "Survive peak night": "પીક નાઇટમાંથી બચવું",
 "Tune for the 9 pm spike: queue-less entry target under 10 seconds per vehicle, low-bandwidth mode, and a paper backup list for the gate. Add the “find my vehicle” map as an opt-in for the pilot users.": "રાત્રે 9 વાગ્યાના સ્પાઇક માટે ટ્યુન કરો: વાહન દીઠ 10 સેકન્ડથી ઓછા સમયમાં કતાર-મુક્ત એન્ટ્રી ટાર્ગેટ, લો-બેન્ડવિડ્થ મોડ, અને ગેટ માટે પેપર બેકઅપ લિસ્ટ. પાયલોટ યુઝર્સ માટે \"મારી ગાડી શોધો\" મેપને ઑપ્ટ-ઇન તરીકે ઉમેરો.",
 "Phase 3 · City-wide Vadodara": "તબક્કો 3 · આખા વડોદરામાં",
 "All major plots + public parking": "બધા મુખ્ય પ્લોટ્સ + પબ્લિક પાર્કિંગ",
 "Roll to the main garba plots across Vadodara, then extend the same pass to other events — weddings, exhibitions, cricket nights — and to municipal parking. One account, one wallet, any venue.": "વડોદરાના મુખ્ય ગરબા પ્લોટ્સ પર રોલ આઉટ કરો, પછી એ જ પાસને અન્ય ઇવેન્ટ્સ — લગ્ન, પ્રદર્શનો, ક્રિકેટ નાઇટ્સ — અને મ્યુનિસિપલ પાર્કિંગ સુધી વિસ્તૃત કરો. એક એકાઉન્ટ, એક વૉલેટ, કોઈપણ સ્થળ.",
 "Free-of-cost tech stack": "મફત ટેક સ્ટેક",
 "As a personal project you can build and host the whole thing for": "એક વ્યક્તિગત પ્રોજેક્ટ તરીકે તમે આખી વસ્તુ બનાવી અને હોસ્ટ કરી શકો છો",
 "to start. Every piece below has a free tier; you only pay when real volume arrives.": "શરૂઆત કરવા માટે. નીચેની દરેક વસ્તુમાં ફ્રી ટિયર છે; જ્યારે વાસ્તવિક વોલ્યુમ આવે ત્યારે જ તમારે ચૂકવણી કરવાની રહે છે.",
 "Layer": "લેયર",
 "Free tool": "મફત ટૂલ",
 "Why this one": "આ જ શા માટે",
 "When you'd pay": "તમે ક્યારે ચૂકવણી કરશો",
 "Website / app": "વેબસાઇટ / એપ",
 "HTML + PWA": "HTML + PWA",
 "One codebase, installs to the phone home screen, no app-store fee.": "એક કોડબેઝ, ફોન હોમ સ્ક્રીન પર ઇન્સ્ટોલ થાય છે, કોઈ એપ-સ્ટોર ફી નથી.",
 "Never — it's free": "ક્યારેય નહીં — તે મફત છે",
 "Hosting": "હોસ્ટિંગ",
 "Netlify / Vercel / GitHub Pages": "Netlify / Vercel / GitHub Pages",
 "Free static hosting with HTTPS; deploys on every save.": "HTTPS સાથે ફ્રી સ્ટેટિક હોસ્ટિંગ; દરેક સેવ પર ડિપ્લોય થાય છે.",
 "Only at heavy traffic": "માત્ર ભારે ટ્રાફિક વખતે",
 "Map": "મેપ",
 "Leaflet + OpenStreetMap": "Leaflet + OpenStreetMap",
 "Fully free and open. This page already uses it for the parking pin.": "સંપૂર્ણપણે મફત અને ઓપન. આ પેજ પહેલેથી જ તેનો પાર્કિંગ પિન માટે ઉપયોગ કરે છે.",
 "Google Maps is billed after a small free credit — swap only if you need Street View": "થોડા મફત ક્રેડિટ પછી Google Maps નું બિલ આવે છે — જો તમને Street View ની જરૂર હોય તો જ બદલો",
 "Database + login": "ડેટાબેઝ + લોગિન",
 "Supabase free tier": "Supabase ફ્રી ટિયર",
 "Postgres, phone-OTP auth, and realtime — enough for a pilot.": "Postgres, ફોન-OTP ઓથ, અને રિયલટાઇમ — પાયલોટ માટે પૂરતું છે.",
 "Past ~50k rows / heavy use": "ભૂતકાળની ~50k રોઝ / ભારે ઉપયોગ",
 "Payments": "પેમેન્ટ્સ",
 "Razorpay / UPI": "Razorpay / UPI",
 "No setup fee; per-transaction charge only. UPI is the cheapest rail in India.": "કોઈ સેટઅપ ફી નથી; માત્ર પ્રતિ-ટ્રાન્ઝેક્શન ચાર્જ. ભારતમાં UPI સૌથી સસ્તું માધ્યમ છે.",
 "Per transaction (≈2%)": "પ્રતિ ટ્રાન્ઝેક્શન (≈2%)",
 "Number-plate reading": "નંબર-પ્લેટ રીડિંગ",
 "Open-source ANPR (e.g. FastALPR)": "ઓપન-સોર્સ ANPR (દા.ત. FastALPR)",
 "Runs on a local mini-PC/phone at the gate — no per-scan cloud bill.": "ગેટ પર લોકલ મિની-PC/ફોન પર ચાલે છે — પ્રતિ-સ્કેન ક્લાઉડ બિલ નથી.",
 "Only the camera hardware": "માત્ર કેમેરા હાર્ડવેર",
 "Gate hardware": "ગેટ હાર્ડવેર",
 "Camera + barrier": "કેમેરા + બેરિયર",
 "The one real cost. A two-wheeler lane can start with a camera and a manual/boom barrier.": "એકમાત્ર વાસ્તવિક ખર્ચ. ટુ-વ્હીલર લેન કેમેરા અને મેન્યુઅલ/બૂમ બેરિયરથી શરૂ થઈ શકે છે.",
 "Per plot (one-time)": "પ્રતિ પ્લોટ (એકવાર)",
 "Why not Google Maps everywhere?": "બધે Google Maps શા માટે નહીં?",
 "You asked for gmap — and Google Maps Embed is free for light use, but it starts billing once you cross a monthly credit, and a parking app makes many map loads per user. For a free personal project,": "તમે gmap માટે પૂછ્યું હતું — અને Google Maps Embed હળવા ઉપયોગ માટે મફત છે, પરંતુ એકવાર તમે માસિક ક્રેડિટ પાર કરો પછી તેનું બિલ આવવાનું શરૂ થાય છે, અને પાર્કિંગ એપ પ્રતિ વપરાશકર્તા ઘણા મેપ લોડ બનાવે છે. મફત પર્સનલ પ્રોજેક્ટ માટે,",
 "gives you the same “show my pin on a map” result with no key and no bill. You can drop Google Maps back in later if you want Street View or Places search.": "તમને કોઈ કી અને કોઈ બિલ વિના સમાન “નકશા પર મારો પિન બતાવો” પરિણામ આપે છે. જો તમને Street View અથવા Places સર્ચ જોઈતું હોય તો તમે પછીથી Google Maps પાછું મૂકી શકો છો.",
 "Privacy & data — the honest part": "પ્રાઇવસી અને ડેટા — પ્રામાણિક ભાગ",
 "Your instinct is right: a “where I parked” feature is location data, and location data is sensitive. Design it so the default is privacy, not convenience.": "તમારી વૃત્તિ સાચી છે: “હું ક્યાં પાર્ક કર્યું” ફીચર એ લોકેશન ડેટા છે, અને લોકેશન ડેટા સંવેદનશીલ છે. તેને એવી રીતે ડિઝાઇન કરો કે ડિફોલ્ટ પ્રાઇવસી હોય, સુવિધા નહીં.",
 "Design rules": "ડિઝાઇન નિયમો",
 "Off by default.": "ડિફોલ્ટ રૂપે બંધ.",
 "The user turns the parking pin on; nothing is captured silently.": "વપરાશકર્તા પાર્કિંગ પિન ચાલુ કરે છે; કંઈપણ છૂપી રીતે કેપ્ચર થતું નથી.",
 "Only while parked.": "માત્ર પાર્ક કર્યા પછી જ.",
 "Location is recorded at entry, not continuously tracked.": "લોકેશન એન્ટ્રી વખતે રેકોર્ડ થાય છે, સતત ટ્રેક થતું નથી.",
 "One-tap delete.": "વન-ટેપ ડિલીટ.",
 "Clearing the pin wipes it immediately.": "પિન ક્લિયર કરવાથી તે તરત જ ભૂંસાઈ જાય છે.",
 "Not shared.": "શેર કરેલ નથી.",
 "The pin is for the owner, never sold or shown to others.": "પિન માલિક માટે છે, ક્યારેય વેચવામાં આવતી નથી કે અન્ય લોકોને બતાવવામાં આવતી નથી.",
 "Minimal.": "ન્યૂનતમ.",
 "Store the pin, not a movement history.": "પિન સ્ટોર કરો, હિલચાલનો ઇતિહાસ નહીં.",
 "India context": "ભારતનો સંદર્ભ",
 "DPDP Act, 2023": "DPDP Act, 2023",
 "India's Digital Personal Data Protection Act treats location as personal data. The practical checklist for a project like this is simple:": "ભારતનો ડિજિટલ પર્સનલ ડેટા પ્રોટેક્શન એક્ટ (Digital Personal Data Protection Act) લોકેશનને વ્યક્તિગત ડેટા તરીકે ગણે છે. આના જેવા પ્રોજેક્ટ માટે વ્યવહારુ ચેકલિસ્ટ સરળ છે:",
 "consent": "સંમતિ",
 "before collecting, a clear": "એકત્રિત કરતા પહેલા, સ્પષ્ટ",
 "purpose": "હેતુ",
 "(find my vehicle), the ability to": "(મારું વાહન શોધો), તેને",
 "erase": "કાઢી નાખવાની",
 "it, and a named person responsible for it.": "ક્ષમતા, અને તેના માટે જવાબદાર નામવાળી વ્યક્તિ.",
 "Number-plate data is the same story — collect it for entry, don't keep it longer than needed.": "નંબર-પ્લેટનો ડેટા પણ આવી જ વાત છે — પ્રવેશ માટે તેને એકત્રિત કરો, જરૂરિયાત કરતાં વધુ સમય સુધી તેને રાખશો નહીં.",
 "Rule of thumb:": "સામાન્ય નિયમ:",
 "if a feature only works by tracking people, make it opt-in and make it deletable. A parking app should never become a movement-tracking app by accident.": "જો કોઈ ફીચર માત્ર લોકોને ટ્રેક કરીને જ કામ કરતું હોય, તો તેને ઓપ્ટ-ઇન બનાવો અને તેને ડિલીટ કરી શકાય તેવું બનાવો. પાર્કિંગ એપ ભૂલથી પણ મૂવમેન્ટ-ટ્રેકિંગ એપ ન બનવી જોઈએ.",
 "What it actually costs": "ખરેખર કેટલો ખર્ચ થાય છે",
 "Software to launch": "લોન્ચ કરવા માટેનું સોફ્ટવેર",
 "Hosting on free tier": "મફત ટિયરમાં હોસ્ટિંગ",
 "Payment fee per ticket": "ટિકિટ દીઠ પેમેન્ટ ફી",
 "Camera + barrier per plot": "દરેક પ્લોટ દીઠ કેમેરા + બેરિયર",
 "Item": "આઇટમ",
 "Pilot (1 plot)": "પાયલોટ (1 પ્લોટ)",
 "City-wide": "આખા શહેરમાં",
 "Notes": "નોંધો",
 "Software build": "સોફ્ટવેર બિલ્ડ",
 "Your time; all free tiers": "તમારો સમય; તમામ ફ્રી ટિયર્સ",
 "Hosting & database": "હોસ્ટિંગ અને ડેટાબેઝ",
 "₹0–2k/mo": "₹0–2k/mo",
 "Free until real traffic": "વાસ્તવિક ટ્રાફિક ન આવે ત્યાં સુધી મફત",
 "ANPR camera + barrier": "ANPR કેમેરા + બેરિયર",
 "One-time": "એક વખતનો ખર્ચ",
 "Per plot": "દરેક પ્લોટ દીઠ",
 "The main real spend": "મુખ્ય વાસ્તવિક ખર્ચ",
 "Only on money collected": "માત્ર એકત્રિત કરેલા પૈસા પર",
 "Domain name": "ડોમેન નામ",
 "Same": "સમાન",
 "Optional — free subdomain works": "વૈકલ્પિક — મફત સબડોમેન કામ કરે છે",
 "Next steps": "આગળના પગલાં",
 "In order, if you want to actually ship this.": "જો તમે ખરેખર આને લોન્ચ કરવા માંગતા હોવ, તો ક્રમ મુજબ:",
 "Do first": "પહેલા કરો",
 "Talk to": "વાત કરો",
 "one": "એક",
 "Vadodara garba plot organiser and ask what they charge for parking today.": "વડોદરા ગરબા પ્લોટ આયોજક સાથે અને પૂછો કે તેઓ આજે પાર્કિંગ માટે કેટલા ચાર્જ લે છે.",
 "Build a clickable prototype of the booking + pass screen (no backend yet).": "બુકિંગ + પાસ સ્ક્રીનનો ક્લિક કરી શકાય તેવો પ્રોટોટાઇપ બનાવો (હજુ કોઈ બેકએન્ડ નહીં).",
 "Test ANPR on a cheap camera with real Vadodara number plates, at night, in a crowd.": "રાત્રે, ભીડમાં, વાસ્તવિક વડોદરા નંબર પ્લેટવાળા સસ્તા કેમેરા પર ANPR ટેસ્ટ કરો.",
 "Then": "પછી",
 "Wire Supabase + Razorpay in test mode and run 50 dummy passes end to end.": "Supabase + Razorpay ને ટેસ્ટ મોડમાં વાયર કરો અને એન્ડ ટુ એન્ડ 50 ડમી પાસ રન કરો.",
 "Add the opt-in parking pin (this page's map is the proof of concept).": "ઓપ્ટ-ઇન પાર્કિંગ પિન ઉમેરો (આ પેજનો મેપ એ પ્રૂફ ઓફ કોન્સેપ્ટ છે).",
 "Pilot one plot, measure entry time per vehicle, then decide on city-wide.": "એક પ્લોટનું પાયલોટ કરો, દરેક વાહન દીઠ એન્ટ્રીનો સમય માપો, પછી શહેરભરમાં નક્કી કરો.",
 "Remember the earlier point:": "અગાઉની વાત યાદ રાખો:",
 "none of this is patentable or “registered” — it's an execution play. Your edge is the venue relationship and surviving the 9 pm crush, not the software.": "આમાંથી કંઈ પણ પેટન્ટ કરી શકાય તેવું કે \"રજિસ્ટર્ડ\" નથી — આ એક એક્ઝિક્યુશન પ્લે છે. તમારી ધાર સોફ્ટવેર નથી, પરંતુ વેન્યુ સાથેનો સંબંધ અને રાત્રે 9 વાગ્યાની ભીડમાં ટકી રહેવાની ક્ષમતા છે.",
 "Prior art referenced while building this model": "આ મોડેલ બનાવતી વખતે સંદર્ભિત પ્રાયર આર્ટ",
 "This model was shaped by looking at what already runs in India, so it doesn't reinvent a solved piece:": "આ મોડેલ ભારતમાં પહેલેથી જ ચાલતી સિસ્ટમોને જોઈને બનાવવામાં આવ્યું છે, તેથી તે પહેલેથી ઉકેલાયેલી સમસ્યાને ફરીથી શોધતું નથી:",
 "AmdaPark / Show My Parking — AMC smart parking, Ahmedabad": "AmdaPark / Show My Parking — AMC સ્માર્ટ પાર્કિંગ, અમદાવાદ",
 "STANDWAY — book, pay, QR entry": "STANDWAY — બુક કરો, પે કરો, QR એન્ટ્રી",
 "ParkingAdda — wallet + monthly pass": "ParkingAdda — વોલેટ + માસિક પાસ",
 "Parkin — ANPR / FASTag ticketless entry": "Parkin — ANPR / FASTag ટિકિટલેસ એન્ટ્રી",
 "LotPilot — auto-deduct on exit": "LotPilot — બહાર નીકળતી વખતે ઓટો-ડિડક્ટ",
 "GarbaTown / District — garba event passes": "GarbaTown / District — ગરબા ઇવેન્ટ પાસ",
 "Project model for a personal, free-of-cost build. Plot names on the map are illustrative examples, not confirmed venues. Figures are planning estimates, not quotes. For anything you act on commercially — payments, data handling, or a venue contract — check with a qualified professional.": "વ્યક્તિગત, મફત ખર્ચવાળા બિલ્ડ માટેનું પ્રોજેક્ટ મોડેલ. મેપ પરના પ્લોટના નામો ઉદાહરણરૂપ છે, પુષ્ટિ થયેલ વેન્યુ નથી. આંકડાઓ આયોજનના અંદાજો છે, ક્વોટ્સ નથી. કોઈપણ વ્યાપારી બાબત પર તમે પગલાં લો — પેમેન્ટ્સ, ડેટા હેન્ડલિંગ અથવા વેન્યુ કોન્ટ્રાક્ટ — તો લાયક પ્રોફેશનલ સાથે તપાસ કરો."
};

  var dict = {};
  var textNodes = null;
  var attrItems = null;
  var originals = new Map();
  var attrOriginals = new Map();
  var lang = 'en';

  /* ---------- helpers ---------- */

  function norm(s) {
    return String(s).replace(/\s+/g, ' ').trim();
  }

  function splitWs(s) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    return { pre: m[1], core: m[2], post: m[3] };
  }

  /* ---------- collect ---------- */

  function collectTextNodes() {
    var out = [];
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p) return NodeFilter.FILTER_REJECT;
        var tag = p.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') {
          return NodeFilter.FILTER_REJECT;
        }
        if (p.closest && p.closest('.gp-no-i18n')) return NodeFilter.FILTER_REJECT;
        if (!norm(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = walker.nextNode())) out.push(n);
    return out;
  }

  function collectAttrs() {
    var out = [];
    var attrs = ['placeholder', 'aria-label', 'title', 'alt'];
    document.body.querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach(function (el) {
      if (el.closest && el.closest('.gp-no-i18n')) return;
      attrs.forEach(function (a) {
        if (el.hasAttribute(a)) out.push({ el: el, attr: a });
      });
    });
    return out;
  }

  /* ---------- apply ---------- */

  function apply(langCode) {
    lang = langCode === 'gu' ? 'gu' : 'en';
    var on = lang === 'gu';

    if (!textNodes) {
      textNodes = collectTextNodes();
      attrItems = collectAttrs();
    }

    textNodes.forEach(function (node) {
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      var parts = splitWs(originals.get(node));
      var key = norm(parts.core);

      // Per-element override for strings that need context-specific
      // wording (the same English word can mean different things).
      var override = null;
      var parent = node.parentElement;
      if (parent && parent.getAttribute) override = parent.getAttribute('data-i18n-gu');

      var out = parts.core;
      if (on) {
        if (override) out = override;
        else if (dict[key]) out = dict[key];
      }
      node.nodeValue = parts.pre + out + parts.post;
    });

    attrItems.forEach(function (item) {
      var map = attrOriginals.get(item.el);
      if (!map) { map = {}; attrOriginals.set(item.el, map); }
      if (!(item.attr in map)) map[item.attr] = item.el.getAttribute(item.attr);
      var raw = map[item.attr];
      var key = norm(raw);
      item.el.setAttribute(item.attr, on && dict[key] ? dict[key] : raw);
    });

    document.documentElement.setAttribute('lang', on ? 'gu' : 'en');
    try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* private mode */ }
    paintToggle();
  }

  /* ---------- widgets ---------- */

  var toggleEl = null;

  function paintToggle() {
    if (!toggleEl) return;
    toggleEl.querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.lang === lang);
      b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false');
    });
  }

  function buildWidgets() {
    var style = document.createElement('style');
    style.textContent = [
      '.gp-lang{position:fixed;left:18px;bottom:18px;z-index:9000;display:flex;gap:2px;',
      'background:var(--surface,#fff);border:1px solid var(--border-bright,rgba(0,0,0,.18));',
      'border-radius:999px;padding:3px;box-shadow:0 4px 16px rgba(0,0,0,.14);',
      'font-family:var(--font-body,system-ui,sans-serif)}',
      '.gp-lang button{border:none;background:transparent;font-family:inherit;font-size:12px;',
      'font-weight:600;padding:6px 12px;border-radius:999px;cursor:pointer;',
      'color:var(--text-dim,#7d6b5d);transition:background .15s,color .15s}',
      '.gp-lang button:hover{color:var(--accent,#c2410c)}',
      '.gp-lang button.on{background:var(--accent,#c2410c);color:#fff}',
      '.gp-pari{position:fixed;right:18px;bottom:18px;z-index:9000;display:inline-flex;',
      'align-items:center;gap:9px;padding:12px 20px;border-radius:999px;',
      'background:var(--accent,#c2410c);color:#fff;text-decoration:none;font-weight:600;',
      'font-size:14px;font-family:var(--font-body,system-ui,sans-serif);',
      'box-shadow:0 6px 22px rgba(194,65,12,.38);transition:transform .15s,box-shadow .15s}',
      '.gp-pari:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(194,65,12,.45)}',
      '.gp-pari .gp-pari__dot{width:9px;height:9px;border-radius:50%;background:#fff;opacity:.9}',
      '@media(max-width:600px){.gp-pari{padding:11px 16px;font-size:13px}',
      '.gp-lang{left:12px;bottom:12px}.gp-pari{right:12px;bottom:12px}}',
      '@media(prefers-reduced-motion:reduce){.gp-pari,.gp-lang button{transition:none}}'
    ].join('');
    document.head.appendChild(style);

    toggleEl = document.createElement('div');
    toggleEl.className = 'gp-lang gp-no-i18n';
    toggleEl.setAttribute('role', 'group');
    toggleEl.setAttribute('aria-label', 'Language');
    toggleEl.innerHTML =
      '<button type="button" data-lang="en">EN</button>' +
      '<button type="button" data-lang="gu">ગુ</button>';
    toggleEl.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      apply(b.dataset.lang);
    });
    document.body.appendChild(toggleEl);

    var pari = document.createElement('a');
    pari.className = 'gp-pari gp-no-i18n';
    pari.href = 'pari.html';
    pari.innerHTML = '<span class="gp-pari__dot"></span><span>Ask Pari</span>';
    document.body.appendChild(pari);
  }

  /* ---------- boot ---------- */

  function boot() {
    buildWidgets();

    var saved = 'en';
    try { saved = localStorage.getItem(STORE_KEY) || 'en'; } catch (e) { /* ignore */ }

    dict = DICT || {};
    apply(saved);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
