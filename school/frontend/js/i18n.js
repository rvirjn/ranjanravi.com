/**
 * Hindi interface. Translates menu items, headings, buttons and labels on screen (exact text matches),
 * so data entered by the school (names, notices, remarks) stays as typed.
 */
(() => {
  const KEY = "school_lang";
  const lang = localStorage.getItem(KEY) || "en";

  // Location check-in: this help line ends several messages.
  const GEO_HELP = "If this device (like a laptop or desktop) has no location service, log in on your mobile phone to check in, or ask the principal to mark your attendance.";
  const GEO_HELP_HI = "अगर इस डिवाइस (जैसे लैपटॉप या डेस्कटॉप) में लोकेशन सेवा नहीं है, तो चेक-इन के लिए अपने मोबाइल फ़ोन से लॉग इन करें, या प्रधानाचार्य से अपनी हाजिरी दर्ज करवाएँ।";

  const HI = {
    // groups & navigation
    "Overview": "सारांश", "Academics": "पढ़ाई", "Finance": "वित्त", "School": "विद्यालय", "Other": "अन्य", "Requests": "अनुरोध", "Account": "खाता",
    "Daily": "दैनिक", "Classroom": "कक्षा", "Exams": "परीक्षा", "Communication": "संचार", "Staff": "स्टाफ", "Reports": "रिपोर्ट",
    "People": "लोग", "Fees": "फीस", "Settings": "सेटिंग्स",
    "Dashboard": "डैशबोर्ड", "School Dashboard": "स्कूल डैशबोर्ड", "School Approvals": "स्कूल स्वीकृतियां", "Check In / Out": "चेक इन / आउट", "Promote": "प्रमोट", "My Profile": "मेरी प्रोफ़ाइल", "Attendance": "उपस्थिति", "Classwork & Homework": "कक्षा कार्य और गृह कार्य",
    "Timetable": "समय सारणी", "My Timetable": "मेरी समय सारणी", "Homework Submission": "गृह कार्य जमा करें", "Quizzes & Tests": "क्विज़ और टेस्ट",
    "Study Material": "अध्ययन सामग्री", "Share Material": "सामग्री साझा करें", "Share Study Material": "अध्ययन सामग्री साझा करें", "Share": "साझा करें",
    "Online Books": "ऑनलाइन पुस्तकें", "Choose a book": "पुस्तक चुनें", "Choose a publisher": "प्रकाशक चुनें", "Chapters": "अध्याय",
    "State board": "राज्य बोर्ड", "Choose a book and a publisher to see its chapters.": "अध्याय देखने के लिए पुस्तक और प्रकाशक चुनें।",
    "Chapters open on the publisher's own site.": "अध्याय प्रकाशक की अपनी वेबसाइट पर खुलते हैं।",
    "Open the book page": "पुस्तक का पेज खोलें", "No books for this class yet.": "इस कक्षा की पुस्तकें अभी नहीं हैं।",
    "All students shows this to the whole class. One student keeps it for that student only.": "सभी विद्यार्थी चुनने पर पूरी कक्षा को दिखेगा। एक विद्यार्थी चुनने पर केवल उसी को दिखेगा।",
    "Choose a student in this class": "इस कक्षा का विद्यार्थी चुनें", "Only for you": "केवल आपके लिए", "One student": "एक विद्यार्थी",
    "Online Classes": "ऑनलाइन कक्षाएं", "Scheduled Meeting": "निर्धारित बैठक", "Schedule meeting": "बैठक निर्धारित करें",
    "All teachers": "सभी शिक्षक", "All students": "सभी विद्यार्थी", "Selected teachers": "चुने हुए शिक्षक", "Selected students": "चुने हुए विद्यार्थी",
    "No meetings scheduled.": "कोई बैठक निर्धारित नहीं।", "Meeting time cannot be in the past": "बैठक का समय बीत चुका है",
    "Choose at least one person": "कम से कम एक व्यक्ति चुनें", "Duration (minutes)": "अवधि (मिनट)", "Meeting link": "मीटिंग लिंक", "Who": "कौन", "Find": "खोजें", "Type a name": "नाम लिखें",
    "Repeats": "दोहराव", "Does not repeat": "दोहराव नहीं", "Every day": "हर दिन", "Weekly": "साप्ताहिक", "Every 2 weeks": "हर 2 सप्ताह", "Monthly": "मासिक", "Yearly": "वार्षिक",
    "All teachers go to the teachers WhatsApp group. All students go to each class WhatsApp group. A selected teacher or student gets the message on their own WhatsApp number.": "सभी शिक्षकों का संदेश शिक्षकों के व्हाट्सएप ग्रुप पर जाता है। सभी विद्यार्थियों का संदेश हर कक्षा के व्हाट्सएप ग्रुप पर जाता है। चुने हुए शिक्षक या विद्यार्थी को संदेश उनके अपने व्हाट्सएप नंबर पर जाता है।",
    "Exams Dates": "परीक्षा तिथियाँ",
    "Results & Report Card": "परिणाम और रिपोर्ट कार्ड", "Remarks & Achievements": "टिप्पणियां और उपलब्धियां", "Fees & Payments": "फीस और भुगतान",
    "Notices": "सूचनाएं", "Events & Holidays": "कार्यक्रम और छुट्टियां", "Photo Gallery": "फोटो गैलरी", "Transport": "परिवहन", "Library": "पुस्तकालय",
    "Leave Application": "छुट्टी आवेदन", "Messages": "संदेश", "Complains": "शिकायत", "Pending Complains": "लंबित शिकायत", "Complaint": "शिकायत", "No complaints.": "कोई शिकायत नहीं।", "Facilities": "सुविधाएं", "Respond": "जवाब दें", "Respond to complaint": "शिकायत का जवाब दें", "Response": "जवाब", "Student Leave": "विद्यार्थी छुट्टी", "My Certificates": "मेरे प्रमाण पत्र",
    "Change Password": "पासवर्ड बदलें", "Student Attendance": "विद्यार्थी उपस्थिति", "HW/CW Update": "गृह कार्य / कक्षा कार्य भेजें",
    "Attendance Report": "उपस्थिति रिपोर्ट", "Students Reports": "विद्यार्थी रिपोर्ट", "Homework Assignments": "गृह कार्य",
    "Lesson Plans": "पाठ योजना", "Marks Entry": "अंक प्रविष्टि", "Results & Report Cards": "परिणाम और रिपोर्ट कार्ड", "Grades Entry": "ग्रेड प्रविष्टि",
    "Student Remarks": "विद्यार्थी टिप्पणी", "Class Fee Dues": "कक्षा फीस बकाया", "Student Leave Requests": "विद्यार्थी छुट्टी अनुरोध",
    "My Attendance": "मेरी उपस्थिति", "My Leave": "मेरी छुट्टी", "Salary Slips": "वेतन पर्ची", "My Salary Slips": "मेरी वेतन पर्ची", "Duties & Substitutions": "ड्यूटी और प्रतिस्थापन",
    "Casual Leave": "आकस्मिक छुट्टी", "Sick Leave": "बीमारी की छुट्टी", "Earned Leave": "अर्जित छुट्टी", "Earned leave": "अर्जित छुट्टी",
    "Update": "बदलें", "Casual (days)": "आकस्मिक (दिन)", "Sick (days)": "बीमारी (दिन)", "Earned (days)": "अर्जित (दिन)",
    "From 0 to 12": "0 से 12 तक",
    "Set casual, sick, and earned leave for this teacher. Each one can be from 0 to 12. Earned leave is shown out of 12.": "इस शिक्षक की आकस्मिक, बीमारी और अर्जित छुट्टी लिखें। हर एक 0 से 12 तक हो सकती है। अर्जित छुट्टी 12 में से दिखती है।",
    "Add 1 day for extra duties": "अतिरिक्त ड्यूटी के लिए 1 दिन जोड़ें", "Add 2 days for extra duties": "अतिरिक्त ड्यूटी के लिए 2 दिन जोड़ें", "Add 12 days for extra duties": "अतिरिक्त ड्यूटी के लिए 12 दिन जोड़ें",
    "Teacher Attendance": "शिक्षक उपस्थिति", "Student Attendance Report": "विद्यार्थी उपस्थिति रिपोर्ट", "Teacher Attendance Report": "शिक्षक उपस्थिति रिपोर्ट",
    "HW/CW Reports": "गृह कार्य / कक्षा कार्य रिपोर्ट", "Classwork": "कक्षा कार्य", "Homework": "गृह कार्य", "Posted by": "किसने भेजा", "Time": "समय",
    "Results": "परिणाम", "Student Results": "विद्यार्थी परिणाम", "Students & Admissions": "विद्यार्थी और प्रवेश", "Teachers": "शिक्षक", "Approvals": "स्वीकृतियां",
    "Exams & Admit Cards": "परीक्षा और प्रवेश पत्र", "WhatsApp": "व्हाट्सएप", "Fee Overview": "फीस सारांश", "Collect Fee": "फीस जमा करें",
    "Dues Reminders": "बकाया रिमाइंडर", "Pending for": "बाकी अवधि", "Due at least": "कम से कम बकाया", "Any": "कोई भी", "Any amount": "कोई भी राशि", "Receipts": "रसीदें", "Download Receipts": "रसीद डाउनलोड करें", "Parent Payments": "अभिभावक भुगतान", "Auto Fee Reminders": "स्वतः फीस रिमाइंडर",
    "Classes & Fees": "कक्षाएं और फीस", "Fee Report": "फीस रिपोर्ट", "Student-wise Dues": "विद्यार्थीवार बकाया", "Dues Summary": "बकाया सारांश",
    "Collections": "वसूली", "Collected": "वसूल", "Fee head": "फीस मद", "All heads": "सभी मद", "All modes": "सभी माध्यम", "Show": "दिखाएं",
    "With dues": "बकाया वाले", "Fully paid": "पूरा भुगतान", "Clear filters": "फ़िल्टर हटाएं", "Charged": "लगाई गई फीस", "Families": "परिवार",
    "Dues detail": "बकाया विवरण", "Students with dues": "बकाया वाले विद्यार्थी", "Paid against charges": "फीस के विरुद्ध भुगतान", "Day-wise": "दिनवार",
    "Name, admission no, father, phone": "नाम, प्रवेश संख्या, पिता, फोन", "No students match these filters.": "इन फ़िल्टर से कोई विद्यार्थी नहीं मिला।", "Monthly Fees": "मासिक फीस", "Monthly Tuition Fee": "मासिक ट्यूशन फीस",
    "Student Portal": "विद्यार्थी पोर्टल", "Teacher Portal": "शिक्षक पोर्टल", "Principal Portal": "प्रधानाचार्य पोर्टल", "Accounts Portal": "लेखा पोर्टल",
    // buttons & common words
    "Logout": "लॉग आउट", "Website": "वेबसाइट", "Login": "लॉग इन", "Logging in...": "लॉग इन हो रहा है...", "Sending...": "भेजा जा रहा है...", "Submit": "जमा करें", "Save": "सहेजें", "Cancel": "रद्द करें", "Send": "भेजें",
    "View": "देखें", "Print": "प्रिंट", "Back": "वापस", "Add": "जोड़ें", "Delete": "हटाएं", "Delete this student? All data, including fee receipts, will be deleted.": "इस विद्यार्थी का सारा डेटा, फीस रसीद सहित, हटा दिया जाएगा।", "Delete this teacher? All data, including salary slips, will be deleted.": "इस शिक्षक का सारा डेटा, वेतन पर्ची सहित, हटा दिया जाएगा।", "Delete this principal? All data for this principal will be deleted.": "इस प्रधानाचार्य का सारा डेटा हटा दिया जाएगा।", "Left school": "स्कूल छोड़ चुके", "Mark this student as left school?": "इस विद्यार्थी को स्कूल छोड़ चुका मानें?", "Mark this teacher as left school?": "इस शिक्षक को स्कूल छोड़ चुका मानें?", "Mark this principal as left school?": "इस प्रधानाचार्य को स्कूल छोड़ चुका मानें?", "Approve": "स्वीकृत करें", "Reject": "अस्वीकार करें",
    "PRESENT": "उपस्थित", "ABSENT": "अनुपस्थित", "Present": "उपस्थित", "Present on Time": "समय पर उपस्थित", "Absent": "अनुपस्थित", "Late": "देर से", "Half day": "आधा दिन", "Leave": "छुट्टी",
    "Mark All Present": "सभी को उपस्थित करें", "Submit Attendance": "उपस्थिति जमा करें", "All classes": "सभी कक्षाएं", "Not marked": "दर्ज नहीं",
    "Absent for continuous days": "लगातार अनुपस्थित दिन", "Continuous absent": "लगातार अनुपस्थित",
    "No student has been absent that many days in a row.": "कोई विद्यार्थी इतने दिन लगातार अनुपस्थित नहीं है।",
    "Tap the same button again to leave a student unmarked.": "उसी बटन को फिर दबाएँ तो विद्यार्थी अचिह्नित रह जाएगा।",
    "Tap the same button again to leave a teacher unmarked.": "उसी बटन को फिर दबाएँ तो शिक्षक अचिह्नित रह जाएगा।",
    "Marked": "दर्ज", "Not posted": "नहीं भेजा", "Posted": "भेजा गया", "My class": "मेरी कक्षा", "Date": "तारीख", "Month": "महीना", "Class": "कक्षा",
    "Check-in is not allowed after school closing time.": "स्कूल बंद होने के बाद चेक-इन नहीं हो सकता।",
    "Check-in is not allowed before school timing.": "स्कूल समय से पहले चेक-इन नहीं हो सकता।",
    "Checking your location…": "आपकी लोकेशन जाँची जा रही है…",
    "Check again": "फिर से जाँचें",
    "Check location": "लोकेशन जाँचें",
    "Check-In needs your location to confirm you are inside the school campus. Tap Check location, then tap Allow when asked.": "चेक-इन के लिए आपकी लोकेशन चाहिए, ताकि पता चले कि आप स्कूल परिसर के अंदर हैं। लोकेशन जाँचें दबाएँ, फिर पूछे जाने पर Allow (अनुमति दें) दबाएँ।",
    "Location is off for the RV Smart ERP app, so Check-In cannot confirm you are inside the school campus. You can turn it on in Settings → RV Smart ERP → Location, or ask the principal to mark your attendance.": "RV Smart ERP ऐप के लिए लोकेशन बंद है, इसलिए चेक-इन यह पक्का नहीं कर सकता कि आप स्कूल परिसर के अंदर हैं। आप इसे Settings → RV Smart ERP → Location में चालू कर सकते हैं, या प्रिंसिपल से अपनी उपस्थिति दर्ज करवा सकते हैं।",
    "You are inside the school campus. You can check in now.": "आप स्कूल परिसर के अंदर हैं। अब आप चेक-इन कर सकते हैं।",
    "Check-In needs your location to confirm you are inside the school campus. Tap Allow when asked.": "चेक-इन के लिए आपकी लोकेशन चाहिए, ताकि पता चले कि आप स्कूल परिसर के अंदर हैं। पूछे जाने पर Allow (अनुमति दें) दबाएँ।",
    "Location is not allowed for this app. Turn on Location in your phone, then allow Location for the RV Smart ERP app in phone Settings → Apps → Permissions. If there is no Location option, update the app.": "इस ऐप के लिए लोकेशन की अनुमति नहीं है। फ़ोन में लोकेशन चालू करें, फिर फ़ोन की Settings → Apps → Permissions में RV Smart ERP ऐप के लिए लोकेशन की अनुमति दें। अगर लोकेशन का विकल्प नहीं है, तो ऐप अपडेट करें।",
    "Location is blocked for this website. Turn on Location in your phone or tab, then allow location for this site (tap the lock icon next to the web address → Location → Allow) and tap Check again.": "इस वेबसाइट के लिए लोकेशन बंद है। फ़ोन या टैब में लोकेशन चालू करें, फिर इस साइट के लिए लोकेशन की अनुमति दें (वेब पते के पास ताले वाले आइकन → Location → Allow दबाएँ) और फिर से जाँचें दबाएँ।",
    "Could not get your location in time. Make sure Location is on, move near a window or open area and tap Check again.": "समय पर आपकी लोकेशन नहीं मिली। लोकेशन चालू रखें, खिड़की या खुली जगह के पास जाएँ और फिर से जाँचें दबाएँ।",
    [`Could not get your location. Turn on Location (GPS) in your phone or tab and tap Check again. ${GEO_HELP}`]: `आपकी लोकेशन नहीं मिली। फ़ोन या टैब में लोकेशन (GPS) चालू करें और फिर से जाँचें दबाएँ। ${GEO_HELP_HI}`,
    [`This device or browser has no location service, so it cannot confirm you are inside the school campus. ${GEO_HELP}`]: `इस डिवाइस या ब्राउज़र में लोकेशन सेवा नहीं है, इसलिए यह पक्का नहीं हो सकता कि आप स्कूल परिसर के अंदर हैं। ${GEO_HELP_HI}`,
    "Turn on location to check in. Check-in needs your location to confirm you are inside the school campus.": "चेक-इन के लिए लोकेशन चालू करें। चेक-इन के लिए आपकी लोकेशन चाहिए, ताकि पता चले कि आप स्कूल परिसर के अंदर हैं।",
    "School location (for check-in)": "स्कूल की लोकेशन (चेक-इन के लिए)",
    "Campus radius (metres)": "परिसर की दूरी सीमा (मीटर)",
    "Teachers and staff can check in only inside the school campus. In Google Maps open the school, tap Share, copy the link and paste it here. Leave empty to allow check-in by time only.": "शिक्षक और स्टाफ केवल स्कूल परिसर के अंदर चेक-इन कर सकते हैं। Google Maps में स्कूल खोलें, Share दबाएँ, लिंक कॉपी करके यहाँ डालें। केवल समय से चेक-इन के लिए इसे खाली छोड़ें।",
    "Check-in works within this distance of the school pin. 150 m covers most campuses and phone GPS error.": "स्कूल के पिन से इतनी दूरी के अंदर चेक-इन होता है। 150 मीटर ज़्यादातर परिसरों और फ़ोन GPS की गलती के लिए काफ़ी है।",
    "Location not set: check-in by time only": "लोकेशन नहीं दी गई: चेक-इन केवल समय से",
    "View on map": "नक्शे पर देखें",
    "Teacher check-in starts at this time. There is no early check-in. A later check-in shows how many minutes late.": "शिक्षक चेक-इन इसी समय से शुरू होता है। समय से पहले चेक-इन नहीं होता। देर से आने पर कितने मिनट देर हुई, वह दिखता है।",
    "Early check-out (more than 1 hour before school closing) is sent on WhatsApp.": "जल्दी चेक-आउट (स्कूल बंद होने से 1 घंटे पहले से पहले) व्हाट्सएप पर भेजा जाता है।",
    "Early check-out (more than 1 hour before school closing) is sent to the same group.": "जल्दी चेक-आउट (स्कूल बंद होने से 1 घंटे पहले से पहले) उसी ग्रुप पर भेजा जाता है।",
    "Check-out near or after school closing time is saved on your attendance. It is not sent on WhatsApp.": "स्कूल बंद होने के आसपास या बाद का चेक-आउट हाजिरी में दर्ज होता है। यह व्हाट्सएप पर नहीं भेजा जाता।",
    "Check-out after school closing time is saved on your attendance. It is not sent on WhatsApp.": "स्कूल बंद होने के बाद चेक-आउट हाजिरी में दर्ज होता है। यह व्हाट्सएप पर नहीं भेजा जाता।",
    "Check-in is not allowed after this time. A missed check-out is saved 2 hours later.": "इस समय के बाद चेक-इन नहीं हो सकता। छूटा हुआ चेक-आउट 2 घंटे बाद अपने आप दर्ज होता है।",
    "Student": "विद्यार्थी", "Subject": "विषय", "Roll": "रोल", "Status": "स्थिति", "Amount": "राशि", "Total": "कुल", "Due": "बकाया", "Paid": "भुगतान किया",
    "Overdue": "समय सीमा पार", "Pending": "लंबित", "Approved": "स्वीकृत", "Rejected": "अस्वीकृत", "Completed": "पूर्ण", "Upcoming": "आगामी",
    "Classwork (CW)": "कक्षा कार्य (CW)", "Homework (HW)": "गृह कार्य (HW)", "WhatsApp Preview": "व्हाट्सएप पूर्वावलोकन", "The WhatsApp message appears here.": "व्हाट्सएप संदेश यहाँ दिखेगा।",
    "Sibling of": "किसका भाई-बहन", "Unknown": "अज्ञात", "Yes": "हाँ", "Sibling": "भाई-बहन", "Siblings": "भाई-बहन", "1 month": "1 महीना",
    "Leave Unknown to match the same father and address. A match is saved as Yes.": "अज्ञात छोड़ने पर एक ही पिता और पता मिलाया जाता है। मिलान होने पर हाँ सेव होता है।",
    "A student cannot be a sibling of themselves": "विद्यार्थी अपना भाई-बहन नहीं हो सकता",
    "Choose a student from the sibling list": "भाई-बहन की सूची से विद्यार्थी चुनें",
    "Total Fees": "कुल फीस", "Balance Due": "शेष बकाया", "Total due": "कुल बकाया", "Tuition fee due": "ट्यूशन फीस बकाया", "Other fee due": "अन्य फीस बकाया", "Pay Online": "ऑनलाइन भुगतान", "Scan and pay": "स्कैन करके भुगतान करें",
    "Dues (month-wise)": "बकाया (महीने के अनुसार)", "Total Charged": "कुल लगाई गई फीस", "No charges yet.": "अभी कोई फीस नहीं लगाई गई।", "Pay by Scanner": "स्कैनर से भुगतान करें",
    "Scan with PhonePe, Google Pay or Paytm, then enter the transaction ID.": "PhonePe, Google Pay या Paytm से स्कैन करें, फिर ट्रांजैक्शन आईडी लिखें।",
    "Scanner is not set for this school.": "इस स्कूल का स्कैनर सेट नहीं है।",
    "I have paid": "मैंने भुगतान कर दिया", "All Fee Items": "सभी फीस मदें", "Payment Done": "भुगतान हो गया", "Send to Accountant": "लेखाकार को भेजें",
    "Online Payments I reported": "मैंने जो ऑनलाइन भुगतान बताया", "You have not reported a payment yet.": "आपने अभी कोई भुगतान नहीं बताया।", "Not received": "प्राप्त नहीं हुआ", "Paid on / via": "भुगतान तिथि / माध्यम",
    "Today's Classes": "आज की कक्षाएं", "Homework Due": "बाकी गृह कार्य", "Latest Notices": "नई सूचनाएं", "Upcoming Exams": "आगामी परीक्षाएं",
    "Apply Leave": "छुट्टी के लिए आवेदन", "Pay Fees": "फीस भरें", "Report Card": "रिपोर्ट कार्ड", "Holistic Progress Card": "समग्र प्रगति कार्ड",
    "Admit Card": "प्रवेश पत्र", "Record Fee": "फीस दर्ज करें", "Collect": "जमा करें", "Students": "विद्यार्थी", "Students Left": "छोड़ चुके विद्यार्थी", "No students have left.": "कोई विद्यार्थी स्कूल नहीं छोड़ चुका।", "My Students": "मेरे विद्यार्थी", "My Teachers": "मेरे शिक्षक", "No students yet.": "अभी कोई विद्यार्थी नहीं।", "You are not a class teacher.": "आप किसी कक्षा के कक्षा शिक्षक नहीं हैं।", "You are not the class teacher of this class": "आप इस कक्षा के कक्षा शिक्षक नहीं हैं।", "Working Days": "कार्य दिवस",
    "Change Password ": "पासवर्ड बदलें", "Current password": "वर्तमान पासवर्ड", "New password": "नया पासवर्ड", "Confirm new password": "नया पासवर्ड दोबारा",
    "Update Password": "पासवर्ड अपडेट करें", "At least 5 characters": "कम से कम 5 अक्षर",
    "Login ID is generated automatically. Default password: s@123": "लॉग इन आईडी अपने आप बनती है। डिफ़ॉल्ट पासवर्ड: s@123",
    "Reset password to s@123?": "पासवर्ड s@123 पर रीसेट करें?",
    "Default password: t@123": "डिफ़ॉल्ट पासवर्ड: t@123",
    "Reset password to t@123?": "पासवर्ड t@123 पर रीसेट करें?",
    "New password must be at least 5 characters": "नया पासवर्ड कम से कम 5 अक्षर का होना चाहिए",
    "Admission No.": "प्रवेश संख्या", "Date of Admission": "प्रवेश तिथि", "User ID": "यूज़र आईडी",
    "Last digits of the User ID, such as 001": "यूज़र आईडी के अंतिम अंक, जैसे 001",
    "Admission No. is required": "प्रवेश संख्या आवश्यक है",
    "Date of Admission is required": "प्रवेश तिथि आवश्यक है",
    "Joining date is required": "जॉइनिंग तिथि आवश्यक है",
    "Joining date": "जॉइनिंग तिथि", "Joining Date": "जॉइनिंग तिथि",
    "Admission No. must be a number such as 001 or 002": "प्रवेश संख्या 001 या 002 जैसी संख्या होनी चाहिए",
    "Date of Admission must be a date (YYYY-MM-DD)": "प्रवेश तिथि YYYY-MM-DD रूप में होनी चाहिए",
    "User ID is the school code, S, the year from Date of Admission, and this number. Default password: s@123": "यूज़र आईडी में विद्यालय कोड, S, प्रवेश तिथि का वर्ष और यह नंबर होता है। डिफ़ॉल्ट पासवर्ड: s@123",
    "User ID is the school code, T, and this number. Default password: t@123": "यूज़र आईडी में विद्यालय कोड, T और यह नंबर होता है। डिफ़ॉल्ट पासवर्ड: t@123",
    "User ID is the school code, P, and this number. Default password: p@123": "यूज़र आईडी में विद्यालय कोड, P और यह नंबर होता है। डिफ़ॉल्ट पासवर्ड: p@123",
    "User ID is the school code, A, and this number. Default password: a@123": "यूज़र आईडी में विद्यालय कोड, A और यह नंबर होता है। डिफ़ॉल्ट पासवर्ड: a@123",
    "Notices & Circulars": "सूचनाएं और परिपत्र", "Upcoming Events": "आगामी कार्यक्रम", "Holidays": "छुट्टियां",
    "Student Details": "विद्यार्थी विवरण", "Parents & Contact": "अभिभावक और संपर्क", "Request Update": "बदलाव का अनुरोध", "Photo": "फोटो",
    "Teacher Details": "शिक्षक विवरण", "Principal Details": "प्रधानाचार्य विवरण", "Accountant Details": "लेखाकार विवरण", "Contact": "संपर्क",
    "Request Contact Update": "संपर्क बदलाव का अनुरोध", "Send Request": "अनुरोध भेजें",
    "The school office will verify and update your record.": "विद्यालय कार्यालय जाँच कर आपका रिकॉर्ड अपडेट करेगा।",
    "Principal profile changes": "प्रधानाचार्य की प्रोफ़ाइल बदलाव", "Profile Changes": "प्रोफ़ाइल बदलाव",
    "No profile change requests from the principal.": "प्रधानाचार्य की ओर से कोई प्रोफ़ाइल बदलाव अनुरोध नहीं है।",
    "Person": "व्यक्ति",
    "Choose photo": "फोटो चुनें", "School icon": "स्कूल आइकन",
    "Weekly Timetable": "साप्ताहिक समय सारणी", "Lunch": "भोजन अवकाश", "Paused": "रुका हुआ", "Not on Saturday": "शनिवार को नहीं", "Timing": "समय", "Teachers Timetable": "शिक्षक समय सारणी", "Add Period": "पीरियड जोड़ें", "Edit Period": "पीरियड बदलें",
    "All teachers": "सभी शिक्षक", "Single day": "एक दिन", "No HW/CW posted for this selection.": "इस चयन के लिए कोई HW/CW नहीं भेजा गया।", "Teacher": "शिक्षक", "Day": "दिन", "Period": "पीरियड", "Start time": "आरंभ समय", "End time": "अंत समय",
    "No periods yet. Add the first one.": "अभी कोई पीरियड नहीं है। पहला जोड़ें।",
    "No periods for this teacher yet. Add the first one.": "इस शिक्षक का अभी कोई पीरियड नहीं है। पहला जोड़ें।",
    "Students see the periods of their own class.": "विद्यार्थी अपनी कक्षा के पीरियड देखते हैं।",
    "Subjects come from the class. Add them under Classes.": "विषय कक्षा से आते हैं। उन्हें कक्षाएं में जोड़ें।",
    "No subjects on this class": "इस कक्षा में कोई विषय नहीं",
    "Add subjects on this class first, under Classes": "पहले इस कक्षा के विषय कक्षाएं में जोड़ें",
    "Add a teacher first.": "पहले एक शिक्षक जोड़ें।", "Add a class first.": "पहले एक कक्षा जोड़ें।",
    "Select a subject": "विषय चुनें",
    "Fee Receipts": "फीस रसीदें", "Fee Defaulters": "फीस डिफ़ॉल्टर", "Search": "खोजें",
    "Student / Parent Login": "विद्यार्थी / अभिभावक लॉग इन", "Teacher Login": "शिक्षक लॉग इन", "Principal Login": "प्रधानाचार्य लॉग इन",
    "Accountant Login": "लेखाकार लॉग इन", "Password": "पासवर्ड", "Admission Number": "प्रवेश संख्या", "Employee ID": "कर्मचारी आईडी",
    "Forgot password?": "पासवर्ड भूल गए?", "School Portal": "विद्यालय पोर्टल", "School Management Portal (ERP)": "विद्यालय प्रबंधन पोर्टल (ईआरपी)", "RV Smart ERP": "आरवी स्मार्ट ईआरपी", "Staff Login": "स्टाफ लॉग इन",
    "About & Features": "परिचय और सुविधाएँ", "Privacy Policy": "गोपनीयता नीति", "Contact Us": "संपर्क करें", "Get it on Google Play": "Google Play पर पाएँ",
    "Send Temporary Password": "अस्थायी पासवर्ड भेजें",
    "Enter your User ID. If an email is registered, a temporary password will be sent to it.": "अपनी यूज़र आईडी लिखें। यदि ईमेल दर्ज है, तो उस पर अस्थायी पासवर्ड भेजा जाएगा।",
    "Your session has ended. Please log in again.": "आपका सत्र समाप्त हो गया है। कृपया फिर से लॉग इन करें।",
    "Incorrect User ID or password": "यूज़र आईडी या पासवर्ड गलत है",
    "If the User ID is registered with an email address, a temporary password has been sent. Otherwise please contact the school office.": "यदि यह यूज़र आईडी किसी ईमेल पते के साथ दर्ज है, तो अस्थायी पासवर्ड भेज दिया गया है। अन्यथा कृपया विद्यालय कार्यालय से संपर्क करें।",
    "Cannot reach the school server. Check your internet connection and try again.": "विद्यालय सर्वर तक पहुँच नहीं हो पा रही। अपना इंटरनेट कनेक्शन जाँचें और फिर कोशिश करें।",
    "Session expired": "सत्र समाप्त हो गया",
    "Classes": "कक्षाएं", "Add Class": "कक्षा जोड़ें", "Principal": "प्रधानाचार्य", "Add Principal": "प्रधानाचार्य जोड़ें",
    "Bus Routes": "बस रूट", "Add Bus Route": "बस रूट जोड़ें", "No bus routes yet. Add the first route.": "अभी कोई बस रूट नहीं है। पहला रूट जोड़ें।",
    "Route name": "रूट का नाम", "Bus number": "बस नंबर", "Bus No.": "बस नंबर", "Driver name": "चालक का नाम", "Driver": "चालक",
    "Driver phone": "चालक का फ़ोन", "Attendant": "अटेंडेंट", "Morning pickup starts": "सुबह पिकअप शुरू", "Afternoon drop starts": "दोपहर ड्रॉप शुरू",
    "Monthly fee (Rs)": "मासिक फीस (रु.)", "Monthly fee": "मासिक फीस", "Stops & Timings": "स्टॉप और समय", "Add stop": "स्टॉप जोड़ें",
    "Stop": "स्टॉप", "Pickup": "पिकअप", "Drop": "ड्रॉप", "Route": "रूट",
    "Add or edit a bus route under People. Fee changes apply to months billed from now on. Already billed months are not changed.": "बस रूट लोग में जोड़ें या बदलें। फीस बदलाव आगे बनने वाले महीनों पर लागू होता है। पहले से बने महीने नहीं बदलते।",
    "Leave a stop blank to skip it. Fee changes apply to months billed from now on.": "खाली स्टॉप छोड़ दिया जाता है। फीस बदलाव आगे बनने वाले महीनों पर लागू होता है।",
    "Route name is required": "रूट का नाम आवश्यक है", "Bus number is required": "बस नंबर आवश्यक है",
    "Each stop needs a name": "हर स्टॉप का नाम आवश्यक है", "A route can have at most 40 stops": "एक रूट में अधिक से अधिक 40 स्टॉप हो सकते हैं",
    "Route not found": "रूट नहीं मिला", "Monthly fee must be a number": "मासिक फीस एक संख्या होनी चाहिए",
    "Schools": "विद्यालय", "Add School": "विद्यालय जोड़ें", "Accountants": "लेखाकार", "Add Accountant": "लेखाकार जोड़ें",
    "Manage": "प्रबंधन", "Admin Portal": "एडमिन पोर्टल", "Reset password": "पासवर्ड रीसेट करें", "Remove": "हटाएं",
    "User ID": "यूज़र आईडी", "User ID:": "यूज़र आईडी:", "password:": "पासवर्ड:", "Login with your User ID": "अपनी यूज़र आईडी से लॉग इन करें", "Back to login": "लॉग इन पर वापस",
    "Attendance Today": "आज की उपस्थिति", "Homework to Review": "जांच के लिए गृह कार्य", "Ungraded submissions": "बिना ग्रेड वाले",
    "Leave Requests": "छुट्टी अनुरोध", "Awaiting your approval": "आपकी स्वीकृति बाकी", "HW/CW Today": "आज का HW/CW", "Full timetable": "पूरी समय सारणी",
    "All": "सभी", "All students": "सभी विद्यार्थी", "Enter Marks": "अंक दर्ज करें", "Next": "अगला", "Next period:": "अगला पीरियड:",
    "No more periods today.": "आज और कोई पीरियड नहीं।", "No classes today.": "आज कोई कक्षा नहीं।",
    "Your Upcoming Online Classes": "आपकी आगामी ऑनलाइन कक्षाएं", "Start": "शुरू करें",
    "Recent Messages": "हाल के संदेश", "Inbox": "इनबॉक्स", "Calendar": "कैलेंडर", "Homework Pending": "बाकी गृह कार्य", "Fee Due": "फीस बकाया",
    "Last Result": "पिछला परिणाम", "Nothing overdue": "कुछ भी लंबित नहीं", "View all": "सभी देखें", "Datesheet": "डेटशीट",
    "Schedule Exam": "परीक्षा निर्धारित करें", "Edit exam": "परीक्षा बदलें", "Edit": "बदलें", "Add class": "कक्षा जोड़ें", "Add paper": "पेपर जोड़ें", "Remove class": "कक्षा हटाएं", "Select class": "कक्षा चुनें", "Select subject": "विषय चुनें", "Other subject": "अन्य विषय", "Type the subject": "विषय लिखें",
    "Also for these classes. Same dates, subjects and times. Their students see this datesheet too.": "इन कक्षाओं के लिए भी। वही तारीख, विषय और समय। उन कक्षाओं के विद्यार्थी भी यह डेटशीट देखेंगे।",
    "Every other class already has its own datesheet.": "बाकी हर कक्षा की अपनी डेटशीट है।",
    "A class needs at least one paper": "एक कक्षा में कम से कम एक पेपर होना चाहिए",
    "Add at least one class": "कम से कम एक कक्षा जोड़ें",
    "Each paper needs a date, subject and time": "हर पेपर की तारीख, विषय और समय लिखें",
    "Type the subject when it is not in the class list": "विषय कक्षा की सूची में नहीं है, तो विषय लिखें",
    "Each paper needs a time": "हर पेपर का समय लिखें",
    "Add at least one class datesheet": "कम से कम एक कक्षा की डेटशीट जोड़ें",
    "A class datesheet can have at most 60 papers": "एक कक्षा की डेटशीट में अधिक से अधिक 60 पेपर हो सकते हैं",
    "Maximum marks must be between 1 and 1000": "अधिकतम अंक 1 से 1000 के बीच होने चाहिए",
    "No datesheet.": "कोई डेटशीट नहीं।",
    "Pick a class, then add each paper. The subject list is that class. Choose Other and type the name when the paper is not on the class list. Every student in a class you add sees this datesheet on the dashboard and under Exams Dates.": "कक्षा चुनें, फिर हर पेपर जोड़ें। विषय उस कक्षा के हैं। सूची में न हो तो Other चुनकर नाम लिखें। जिस कक्षा को जोड़ेंगे, उसके हर विद्यार्थी को डैशबोर्ड और परीक्षा तिथियों में यह डेटशीट दिखेगी।",
    "Upcoming Online Classes": "आगामी ऑनलाइन कक्षाएं", "Join": "जुड़ें", "Collected Today": "आज जमा", "This Month": "इस महीने",
    "Total Dues": "कुल बकाया", "2+ Months Pending": "2+ महीने बाकी", "Class-wise Dues": "कक्षा अनुसार बकाया", "Fee Rules": "फीस नियम",
    "Recent Receipts": "हाल की रसीदें", "All receipts": "सभी रसीदें", "Students Present": "उपस्थित विद्यार्थी", "Teachers Present": "उपस्थित शिक्षक",
    "Pending Approvals": "लंबित स्वीकृतियां", "Upcoming": "आगामी", "Open": "खोलें", "Submit Teacher Attendance": "शिक्षक उपस्थिति जमा करें",
    "Update & Send": "अपडेट करें और भेजें", "Save to Queue": "कतार में सहेजें", "Queued": "कतार में", "Your Entry": "आपकी प्रविष्टि",
    "Queued WhatsApp Message": "कतार में व्हाट्सएप संदेश", "No WhatsApp group": "कोई व्हाट्सएप समूह नहीं", "Not sent": "नहीं भेजा",
    "Type CW / HW to see your part of the message here.": "संदेश में अपना भाग देखने के लिए CW / HW लिखें।",
    "Type CW or HW to see your part. An empty box is sent as *NO CW* or *NO HW*.": "CW या HW लिखें। खाली बॉक्स *NO CW* या *NO HW* के रूप में भेजा जाता है।",
    "Leave CW or HW empty to send NO CW or NO HW in bold": "CW या HW खाली छोड़ें तो मोटे अक्षरों में NO CW या NO HW जाएगा",
    "A subject in today's exam time sends Exam is going instead of NO CW and NO HW.": "आज की परीक्षा के समय वाला विषय NO CW और NO HW की जगह Exam is going भेजेगा।",
    "View & Send": "देखें और भेजें",
    "Post": "पोस्ट करें",
    "View & Send now": "देखें और अभी भेजें",
    "WhatsApp Message": "व्हाट्सएप संदेश",
    "Same as the email above: who it is for, the subject and the message. This one is previewed, then sent on WhatsApp.": "ऊपर वाले ईमेल जैसा: किसे भेजना है, विषय और संदेश। इसे पहले देखें, फिर व्हाट्सएप पर भेजें।",
    "View & Send reminder": "देखें और रिमाइंडर भेजें",
    "View & Send reminder to all": "देखें और सभी को रिमाइंडर भेजें",
    "View & Send fee reminder": "देखें और फीस रिमाइंडर भेजें",
    "Add this to every message": "हर संदेश में यह जोड़ें",
    "Send selected": "चुने हुए को भेजें",
    "Check all": "सभी चुनें",
    "No WhatsApp number": "व्हाट्सएप नंबर नहीं",
    "From date": "आरंभ तिथि",
    "To date": "अंतिम तिथि",
    "Same as From date for one day. Pick a later To date when a festival or holiday lasts longer.": "एक दिन के लिए दोनों तिथियाँ एक जैसी रखें। त्योहार या छुट्टी कई दिन की हो तो अंतिम तिथि आगे चुनें।",
    "No WhatsApp group set": "व्हाट्सएप ग्रुप सेट नहीं है",
    "WhatsApp group name:": "व्हाट्सएप ग्रुप का नाम:",
    "Message will go to WhatsApp group name:": "संदेश इस व्हाट्सएप ग्रुप पर जाएगा। व्हाट्सएप ग्रुप का नाम:",
    "No WhatsApp group set for teachers.": "शिक्षकों का व्हाट्सएप ग्रुप सेट नहीं है।",
    "WhatsApp group name": "व्हाट्सएप ग्रुप का नाम",
    "Also send on WhatsApp?": "व्हाट्सएप पर भी भेजें?",
    "WhatsApp group name for everyone": "सबके लिए व्हाट्सएप ग्रुप का नाम",
    "WhatsApp group name for teachers": "शिक्षकों के लिए व्हाट्सएप ग्रुप का नाम",
    "WhatsApp group name for fee receipts": "फीस रसीद के लिए व्हाट्सएप ग्रुप का नाम",
    "WhatsApp group name for expenses": "खर्च के लिए व्हाट्सएप ग्रुप का नाम",
    "Every expense added or changed on Expenses Report, and every salary paid there, is sent to this group.": "खर्च रिपोर्ट पर जोड़ा या बदला गया हर खर्च, और वहाँ दिया गया हर वेतन, इस ग्रुप पर भेजा जाता है।",
    "Every expense recorded on Expenses Report": "खर्च रिपोर्ट पर दर्ज हर खर्च",
    "Expenses": "खर्च",
    "Class WhatsApp Groups": "कक्षा व्हाट्सएप ग्रुप", "Other WhatsApp Groups": "अन्य व्हाट्सएप ग्रुप", "Used for": "किसके लिए", "Total Rebate": "कुल छूट",
    "Add class WhatsApp group": "कक्षा का व्हाट्सएप ग्रुप जोड़ें", "Edit class WhatsApp group": "कक्षा का व्हाट्सएप ग्रुप बदलें",
    "Add WhatsApp group": "व्हाट्सएप ग्रुप जोड़ें", "Edit WhatsApp group": "व्हाट्सएप ग्रुप बदलें",
    "Exact name in WhatsApp. The school number must be a member of the group.": "व्हाट्सएप में वही नाम लिखें। विद्यालय का नंबर उस ग्रुप का सदस्य होना चाहिए।",
    "School-wide groups. The school number must be a member of each group.": "पूरे विद्यालय के ग्रुप। विद्यालय का नंबर हर ग्रुप का सदस्य होना चाहिए।",
    "WhatsApp group name is required": "व्हाट्सएप ग्रुप का नाम आवश्यक है",
    "Name is required": "नाम आवश्यक है",
    "Remove this WhatsApp group?": "यह व्हाट्सएप ग्रुप हटाएँ?",
    "This group is used by the school and cannot be removed": "यह ग्रुप विद्यालय के काम आता है, इसे हटाया नहीं जा सकता",
    "WhatsApp group not found": "व्हाट्सएप ग्रुप नहीं मिला",
    "WhatsApp group removed": "व्हाट्सएप ग्रुप हटा दिया गया",
    "Select at least one person.": "कम से कम एक व्यक्ति चुनें।",
    "A selected message is empty.": "एक चुना हुआ संदेश खाली है।",
    "Nobody with dues matches this message.": "इस संदेश के लिए बकाया वाला कोई नहीं है।",
    "Uncheck anyone you do not want to message. Edit a message to change it for that family only.": "जिसे संदेश नहीं भेजना हो, उसका निशान हटा दें। किसी परिवार का संदेश बदलने के लिए उसे संपादित करें।",
    "Optional. Added before the school signature.": "वैकल्पिक। विद्यालय के हस्ताक्षर से पहले जोड़ा जाएगा।", "Posted for this date": "इस तारीख को भेजा गया", "Preview": "पूर्वावलोकन", "Receipt preview": "रसीद पूर्वावलोकन", "Submit & Generate Receipt": "जमा करें और रसीद बनाएं",
    "1. Select dues being paid": "1. जमा हो रहा बकाया चुनें", "3. Payment details": "3. भुगतान विवरण", "Payment details": "भुगतान विवरण", "Add item": "मद जोड़ें",
    "Item": "मद", "Description": "विवरण", "Rate": "दर", "Rebate": "छूट", "PAID": "भुगतान", "Other Fee": "अन्य फीस", "Rate (Rs)": "दर (रु.)",
    "Teacher Salary (monthly)": "शिक्षक वेतन (मासिक)", "Teachers Names": "शिक्षकों के नाम", "Monthly Amount": "मासिक राशि", "Last Amount paid": "अंतिम भुगतान राशि",
    "Expenses Report": "खर्च रिपोर्ट", "Bus expenses": "बस के खर्च", "School infrastructure expenses": "विद्यालय की व्यवस्था के खर्च",
    "Event expenses": "कार्यक्रम के खर्च", "People Expense": "लोगों का खर्च", "Other expenses": "अन्य खर्च", "Other expenses (monthly)": "अन्य खर्च (मासिक)", "Other people expenses": "अन्य खर्च", "Other staff": "अन्य स्टाफ", "Total dues": "कुल बकाया", "Name": "नाम", "Name:": "नाम:",
    "Add staff": "स्टाफ जोड़ें", "Edit staff": "स्टाफ बदलें", "Designation": "पद", "Designation is required": "पद आवश्यक है",
    "Driver, guard, sweeper and other staff log in with the User ID shown here. Starting passwords are d@123 for a driver, g@123 for a guard, sw@123 for a sweeper and o@123 for other staff, until they change it. Their check-in and check-out go to the teachers WhatsApp group.": "ड्राइवर, गार्ड, सफाईकर्मी और अन्य स्टाफ यहाँ दिखी यूज़र आईडी से लॉग इन करते हैं। शुरू का पासवर्ड ड्राइवर के लिए d@123, गार्ड के लिए g@123, सफाईकर्मी के लिए sw@123 और अन्य स्टाफ के लिए o@123 है, जब तक वे इसे बदल न दें। उनका चेक-इन और चेक-आउट शिक्षकों के व्हाट्सएप ग्रुप पर जाता है।",
    "Address is required": "पता आवश्यक है", "Purpose of visit": "आने का उद्देश्य", "Purpose of visit is required": "आने का उद्देश्य आवश्यक है",
    "Person name": "व्यक्ति का नाम", "Campus register": "कैंपस रजिस्टर", "Staff Portal": "स्टाफ पोर्टल", "Inside": "अंदर", "Left": "चले गए",
    "This person has salary slips, so they cannot be deleted": "इस व्यक्ति की वेतन पर्ची है, इसलिए इन्हें हटाया नहीं जा सकता",
    "Total expenses": "कुल खर्च", "Add expense": "खर्च जोड़ें", "Edit expense": "खर्च बदलें",
    "Expense": "खर्च", "Particular": "मद", "Event": "कार्यक्रम", "Bus": "बस", "Not for one bus": "किसी एक बस के लिए नहीं",
    "All months": "सभी महीने", "Amount (Rs)": "राशि (रु.)",
    "No bus expenses for this month.": "इस महीने बस का कोई खर्च नहीं।", "No bus expenses yet.": "अभी बस का कोई खर्च नहीं।",
    "No infrastructure expenses for this month.": "इस महीने व्यवस्था का कोई खर्च नहीं।", "No infrastructure expenses yet.": "अभी व्यवस्था का कोई खर्च नहीं।",
    "No event expenses for this month.": "इस महीने कार्यक्रम का कोई खर्च नहीं।", "No event expenses yet.": "अभी कार्यक्रम का कोई खर्च नहीं।",
    "No other expenses for this month.": "इस महीने कोई अन्य खर्च नहीं।", "No other expenses yet.": "अभी कोई अन्य खर्च नहीं।",
    "No monthly expenses for this month.": "इस महीने कोई मासिक खर्च नहीं।", "No monthly expenses yet.": "अभी कोई मासिक खर्च नहीं।",
    "No other people expenses for this month.": "इस महीने कोई अन्य खर्च नहीं।", "No other people expenses yet.": "अभी कोई अन्य खर्च नहीं।",
    "e.g. Petrol, Diesel, tyre": "जैसे पेट्रोल, डीजल, टायर", "e.g. Electricity, furniture, repair": "जैसे बिजली, फर्नीचर, मरम्मत",
    "e.g. Annual day, sports day": "जैसे वार्षिक समारोह, खेल दिवस",
    "e.g. Stationery, medicine, miscellaneous": "जैसे स्टेशनरी, दवा, अन्य",
    "e.g. Modem, electric bill, bus EMI": "जैसे मॉडेम, बिजली बिल, बस ईएमआई",
    "From month": "किस महीने से", "Per month": "हर महीने", "Add monthly expense": "मासिक खर्च जोड़ें", "Edit monthly expense": "मासिक खर्च बदलें",
    "Counted every month from this month.": "इस महीने से हर महीने गिना जाएगा।",
    "Fixed bills such as modem, electric bill and bus EMI. Each amount is counted every month from its start month. Adding or changing one sends it to the expenses WhatsApp group.": "मॉडेम, बिजली बिल और बस ईएमआई जैसे तय खर्च। हर राशि अपने शुरू के महीने से हर महीने गिनी जाती है। जोड़ने या बदलने पर यह खर्च वाले व्हाट्सएप ग्रुप पर भेजा जाता है।",
    "Record petrol, diesel and other bus costs, school infrastructure costs, event costs, and other expenses. Other expenses (monthly) are fixed bills such as modem, electric bill and bus EMI, counted every month from the start month. People Expense is salary paid to teachers, the guard, the driver and the sweeper. Those totals follow the month above. Each new expense, each change, and each salary payment is sent to the expenses WhatsApp group.": "पेट्रोल, डीजल और बस के अन्य खर्च, विद्यालय की व्यवस्था, कार्यक्रम और अन्य खर्च यहाँ लिखें। अन्य खर्च (मासिक) मॉडेम, बिजली बिल और बस ईएमआई जैसे तय बिल हैं, जो शुरू के महीने से हर महीने गिने जाते हैं। लोगों का खर्च शिक्षक, गार्ड, ड्राइवर और सफाईकर्मी को दिया गया वेतन है। ये कुल ऊपर चुने महीने के हैं। हर नया खर्च, हर बदलाव और हर वेतन भुगतान खर्च वाले व्हाट्सएप ग्रुप पर भेजा जाता है।",
    "No other staff.": "कोई अन्य स्टाफ नहीं।",
    "Delete this expense?": "यह खर्च हटाएँ?", "Delete this monthly expense?": "यह मासिक खर्च हटाएँ?",
    "Expense added": "खर्च जोड़ दिया गया", "Expense updated": "खर्च बदल दिया गया", "Expense removed": "खर्च हटा दिया गया",
    "Receipt removed. Dues are updated.": "रसीद हटा दी गई। बकाया अपडेट हो गया।",
    "Salary slip removed. Dues are updated.": "वेतन पर्ची हटा दी गई। बकाया अपडेट हो गया।",
    "Delete receipt": "रसीद हटाएँ", "Delete salary slip": "वेतन पर्ची हटाएँ",
    "Monthly expense added": "मासिक खर्च जोड़ दिया गया", "Monthly expense updated": "मासिक खर्च बदल दिया गया", "Monthly expense removed": "मासिक खर्च हटा दिया गया",
    "Monthly expense not found": "मासिक खर्च नहीं मिला", "From month cannot be in the future": "शुरू का महीना भविष्य का नहीं हो सकता",
    "Particular is required": "मद आवश्यक है", "Amount must be more than 0": "राशि 0 से अधिक होनी चाहिए", "Date is required": "तारीख आवश्यक है",
    "Date cannot be in the future": "तारीख भविष्य की नहीं हो सकती", "Bus route not found": "बस रूट नहीं मिला", "Expense not found": "खर्च नहीं मिला",
    "None.": "कोई नहीं।",
    "Pay": "भुगतान करें", "Slips": "पर्चियां", "Joined on": "शामिल हुए", "Joined on cannot be after this month": "शामिल होने का महीना इस महीने के बाद नहीं हो सकता", "Set monthly amount": "मासिक राशि लिखें",
    "Salary month": "वेतन का महीना", "Salary (Rs)": "वेतन (रु.)", "Other amount (Rs)": "अन्य राशि (रु.)", "Other for": "अन्य किस लिए",
    "Deduction (Rs)": "कटौती (रु.)", "Deduction for": "कटौती किस लिए", "Paid on": "भुगतान तिथि", "Net pay:": "कुल देय:", "Net Pay": "कुल देय",
    "Pay & Generate Slip": "भुगतान करें और पर्ची बनाएं", "No salary slips yet.": "अभी कोई वेतन पर्ची नहीं।", "No active teachers.": "कोई सक्रिय शिक्षक नहीं।",
    "Earnings": "आय", "Deductions": "कटौतियां", "Head": "मद",
    "All classes": "सभी कक्षाएं", "When": "कब", "Frequency": "आवृत्ति", "Quarterly": "तिमाही", "Diary": "डायरी",
    "Date given by parent": "अभिभावक द्वारा भुगतान तिथि", "Paid by": "भुगतानकर्ता", "Mode": "माध्यम", "Given to (received by)": "प्राप्तकर्ता",
    "Note": "टिप्पणी", "Previous Receipts": "पिछली रसीदें", "Pending months": "बाकी महीने", "Last paid": "अंतिम भुगतान", "Dues": "बकाया", "Item Dues": "मद का बकाया",
    "Father": "पिता", "Mother": "माता", "Mobile": "मोबाइल",
    "10 digit mobile": "10 अंकों का मोबाइल",
    "Enter a 10 digit mobile number, without +91": "बिना +91 के 10 अंकों का मोबाइल नंबर लिखें",
    "Name cannot contain a number": "नाम में अंक नहीं हो सकता",
    "Name is required": "नाम आवश्यक है",
    "Enter a valid email address": "सही ईमेल पता लिखें",
    "Admission No. must be a number such as 001 or 002": "प्रवेश संख्या 001 या 002 जैसी संख्या होनी चाहिए",
    "Date of Admission is not a valid date": "प्रवेश तिथि सही नहीं है",
    "Joining date is not a valid date": "जॉइनिंग तिथि सही नहीं है",
    "10 digits each, separated by commas. Do not add +91.": "हर नंबर 10 अंक का हो, अल्पविराम से अलग। +91 न जोड़ें।",
    "Monday": "सोमवार", "Tuesday": "मंगलवार", "Wednesday": "बुधवार", "Thursday": "गुरुवार", "Friday": "शुक्रवार", "Saturday": "शनिवार", "Sunday": "रविवार",
  };
  const TITLES = {
    "Login | RV Smart ERP": "लॉग इन | आरवी स्मार्ट ईआरपी",
    "About & Features | School Management Portal (ERP)": "परिचय और सुविधाएँ | विद्यालय प्रबंधन पोर्टल (ईआरपी)",
    "Privacy Policy | School Management Portal (ERP)": "गोपनीयता नीति | विद्यालय प्रबंधन पोर्टल (ईआरपी)",
    "Contact Us | School Management Portal (ERP)": "संपर्क करें | विद्यालय प्रबंधन पोर्टल (ईआरपी)",
  };
  const PATTERNS = [
    [/^Your location is not exact enough \(about (.+?)\)\. Turn on GPS \/ precise location, go near an open area and tap Check again\. If this device .+$/,
      (m, about) => `आपकी लोकेशन सटीक नहीं है (लगभग ${about})। GPS / सटीक लोकेशन चालू करें, खुली जगह के पास जाएँ और फिर से जाँचें दबाएँ। ${GEO_HELP_HI}`],
    [/^You are about (.+) from the school\. Check-In opens when you are inside the school campus\.$/, "आप स्कूल से लगभग $1 दूर हैं। स्कूल परिसर के अंदर आने पर चेक-इन खुलेगा।"],
    [/^Your location is not exact enough \(about (.+?)\)\. Turn on GPS \/ precise location and try again, or check in from your mobile phone\.$/, "आपकी लोकेशन सटीक नहीं है (लगभग $1)। GPS / सटीक लोकेशन चालू करके फिर कोशिश करें, या अपने मोबाइल फ़ोन से चेक-इन करें।"],
    [/^You are about (.+) from the school\. Check-in works only inside the school campus\.$/, "आप स्कूल से लगभग $1 दूर हैं। चेक-इन केवल स्कूल परिसर के अंदर होता है।"],
    [/^Check-in inside (\d+) m of the school ·$/, "स्कूल से $1 मीटर के अंदर चेक-इन ·"],
    [/^(\d+) students$/, "$1 विद्यार्थी"],
    [/^(\d+) months$/, "$1 महीने"],
    [/^Good (morning|afternoon|evening), (.+)$/, (m, part, name) => `${{ morning: "सुप्रभात", afternoon: "नमस्कार", evening: "शुभ संध्या" }[part]}, ${name}`],
    [/^Today's (Classes|Schedule) \((\w+)\)$/, (m, what, day) => `आज ${what === "Classes" ? "की कक्षाएं" : "का कार्यक्रम"} (${HI[day] || day})`],
    [/^(\d+) present$/, "$1 उपस्थित"],
    [/^(\d+) absent$/, "$1 अनुपस्थित"],
    [/^(\d+) of (\d+) classes posted$/, "$1 / $2 कक्षाओं का HW/CW भेजा गया"],
    [/^(\d+) of (\d+) class-days posted$/, "$1 / $2 कक्षा-दिवसों का HW/CW भेजा गया"],
    [/^(\d+) HW\/CW posts by (.+)$/, "$2 द्वारा $1 HW/CW भेजे गए"],
    [/^Sent (\d{1,2}:\d{2} [AP]M)$/, "$1 पर भेजा"],
    [/^Queued, sends after (.+)$/, "कतार में, $1 के बाद भेजा जाएगा"],
    [/^User ID (\S+) is already used$/, "यूज़र आईडी $1 पहले से है"],
    [/^Admission No\. (\S+) is already used$/, "प्रवेश संख्या $1 पहले से है"],
    [/^Admission No\. (\S+) is already used by another (student|teacher|principal|accountant)$/, (m, num, who) => `प्रवेश संख्या ${num} किसी अन्य ${{ student: "विद्यार्थी", teacher: "शिक्षक", principal: "प्रधानाचार्य", accountant: "लेखाकार" }[who]} के पास पहले से है`],
    [/^A route named (.+) already exists$/, "रूट $1 पहले से है"],
    [/^(.+) has (\d+) student\(s\)\. Move them to another route or own transport first\.$/, "$1 पर $2 विद्यार्थी हैं। पहले उन्हें दूसरे रूट या अपने परिवहन पर भेजें।"],
    [/^1 stop$/, "1 स्टॉप"],
    [/^(\d+) stops$/, "$1 स्टॉप"],
    [/^Teachers (.+) · Other staff (.+)$/, "शिक्षक $1 · अन्य स्टाफ $2"],
    [/^Per month (.+)$/, "हर महीने $1"],
  ];

  function translateText(text) {
    const trimmed = text.trim();
    if (!trimmed) return null;
    if (HI[trimmed]) return text.replace(trimmed, HI[trimmed]);
    for (const [re, rep] of PATTERNS) {
      if (re.test(trimmed)) return text.replace(trimmed, trimmed.replace(re, rep));
    }
    return null;
  }

  function inHindiCopy(node) {
    const el = node.nodeType === 1 ? node : node.parentElement;
    return !!(el && el.closest && el.closest(".hi-copy"));
  }

  function translate(root) {
    if (root.nodeType === 1 && inHindiCopy(root)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        if (inHindiCopy(n)) return NodeFilter.FILTER_REJECT;
        return n.parentElement && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentElement.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      const t = translateText(n.nodeValue);
      if (t !== null && t !== n.nodeValue) n.nodeValue = t;
    });
    if (root.querySelectorAll) {
      root.querySelectorAll("[placeholder],[title]").forEach((el) => {
        ["placeholder", "title"].forEach((a) => {
          const v = el.getAttribute(a);
          const t = v && translateText(v);
          if (t && t !== v) el.setAttribute(a, t);
        });
      });
    }
  }

  function addToggle() {
    const bars = document.querySelectorAll(".top-actions, .lang-slot");
    bars.forEach((bar) => {
      if (bar.querySelector(".lang-btn")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-light btn-sm lang-btn";
      btn.textContent = lang === "hi" ? "English" : "हिंदी";
      btn.title = lang === "hi" ? "Switch to English" : "हिंदी में देखें";
      btn.addEventListener("click", () => {
        localStorage.setItem(KEY, lang === "hi" ? "en" : "hi");
        location.reload();
      });
      bar.prepend(btn);
    });
  }

  function applyLangBlocks() {
    const hi = lang === "hi";
    document.querySelectorAll(".en-copy").forEach((el) => { el.hidden = hi; });
    document.querySelectorAll(".hi-copy").forEach((el) => { el.hidden = !hi; });
    document.querySelectorAll(".en-copy [id], .hi-copy [id]").forEach((el) => {
      const base = el.id.replace(/-hi$/, "");
      const inHi = !!el.closest(".hi-copy");
      el.id = (hi === inHi) ? base : base + "-off";
    });
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }

  function start() {
    addToggle();
    applyLangBlocks();
    if (lang === "hi") {
      document.documentElement.lang = "hi";
      document.documentElement.classList.add("lang-hi");
      if (TITLES[document.title]) document.title = TITLES[document.title];
      translate(document.body);
    }
    new MutationObserver((mutations) => {
      addToggle();
      if (lang !== "hi") return;
      mutations.forEach((m) => m.addedNodes.forEach((n) => {
        if (n.nodeType === 1) translate(n);
        else if (n.nodeType === 3) {
          if (inHindiCopy(n)) return;
          const t = translateText(n.nodeValue);
          if (t !== null && t !== n.nodeValue) n.nodeValue = t;
        }
      }));
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
  window.MPS_LANG = lang;
})();
