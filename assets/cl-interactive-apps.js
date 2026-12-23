(function(){
  'use strict';
  var CL = window.CYBERLID;
  if(!CL) return;
  var d = document, en = CL.en, esc = CL.esc, copyText = CL.copyText, toast = CL.toast;

  /* ---------- Pure-JS RFC 1321 MD5 (for local file/text checksum verification) ---------- */
  function md5Bytes(bytes){
    function rotl(x,n){ return (x<<n)|(x>>>(32-n)); }
    function add(x,y){ var l=(x&0xffff)+(y&0xffff), m=(x>>16)+(y>>16)+(l>>16); return (m<<16)|(l&0xffff); }
    var len=bytes.length, n=((len+8)>>6)+1, blks=new Int32Array(n*16), i;
    for(i=0;i<len;i++) blks[i>>2]|=bytes[i]<<((i%4)*8);
    blks[len>>2]|=0x80<<((len%4)*8);
    blks[n*16-2]=len*8;
    var a=1732584193, b=-271733879, c=-1732584194, dd=271733878;
    var S=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
    var K=new Int32Array(64);
    for(i=0;i<64;i++) K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)|0;
    for(i=0;i<blks.length;i+=16){
      var oa=a, ob=b, oc=c, od=dd;
      for(var j=0;j<64;j++){
        var f, g;
        if(j<16){ f=(b&c)|((~b)&dd); g=j; }
        else if(j<32){ f=(dd&b)|((~dd)&c); g=(5*j+1)%16; }
        else if(j<48){ f=b^c^dd; g=(3*j+5)%16; }
        else{ f=c^(b|(~dd)); g=(7*j)%16; }
        var tmp=dd; dd=c; c=b;
        var s=S[((j>>4)*4)+(j%4)];
        b=add(b, rotl(add(add(a,f), add(K[j], blks[i+g])), s));
        a=tmp;
      }
      a=add(a,oa); b=add(b,ob); c=add(c,oc); dd=add(dd,od);
    }
    var res='', arr=[a,b,c,dd];
    for(i=0;i<4;i++){
      for(var k=0;k<4;k++) res+=('0'+((arr[i]>>(k*8))&255).toString(16)).slice(-2);
    }
    return res;
  }

  /* ---------- Data: Cyber Tools Directory ---------- */
  var CYBER_TOOLS = [
    { name:'Nmap', cat:'network', lic:'Open Source', url:'https://nmap.org/', cmd:'nmap -sV -sC -O target.local',
      ar:'أشهر أداة لفحص الشبكات واكتشاف المنافذ والخدمات والأنظمة عبر حزم الشبكة.',
      en:'Industry-standard network scanner for host discovery, port scanning, and service/OS detection.',
      use_ar:'تدقيق الشبكات، جرد الخدمات المفتوحة، فحص الجدران النارية.', use_en:'Network inventory, open port auditing, NSE vulnerability checks.' },
    { name:'Wireshark', cat:'network', lic:'Open Source', url:'https://www.wireshark.org/', cmd:'tshark -i eth0 -Y "tls || dns"',
      ar:'محلل بروتوكولات الشبكة المتقدم لفحص الحزم وتشخيص الأعطال والتسلل الشبكي.',
      en:'Deep packet inspection and network protocol analyzer for traffic forensics and troubleshooting.',
      use_ar:'تحليل حركة المرور، كشف الاتصالات المشبوهة، تصحيح البروتوكولات.', use_en:'Packet forensics, anomaly hunting, protocol debugging.' },
    { name:'Burp Suite', cat:'web', lic:'Freemium', url:'https://portswigger.net/burp', cmd:'burpsuite',
      ar:'منصة متكاملة لاختبار أمان تطبيقات الويب واعتراض طلبات HTTP/HTTPS وتعديلها.',
      en:'Leading web application security testing proxy, repeater, and vulnerability scanner.',
      use_ar:'فحص ثغرات الويب، اختبار المصادقة، تحليل واجهات API.', use_en:'Web app pentesting, API fuzzing, HTTP traffic interception.' },
    { name:'Nuclei', cat:'web', lic:'Open Source', url:'https://github.com/projectdiscovery/nuclei', cmd:'nuclei -u https://example.com -severity high,critical',
      ar:'ماسح ثغرات سريع يعتمد على قوالب YAML لاكتشاف الثغرات وسوء التهيئة في الويب.',
      en:'Fast YAML template-based vulnerability scanner for web apps, APIs, and cloud assets.',
      use_ar:'فحص الثغرات المعروفة CVE، كشف ملفات الإعداد المكشوفة.', use_en:'CVE scanning, misconfiguration detection, CI security gates.' },
    { name:'Gobuster', cat:'web', lic:'Open Source', url:'https://github.com/OJ/gobuster', cmd:'gobuster dir -u https://example.com -w common.txt',
      ar:'أداة سريعة بلغة Go لاكتشاف المسارات المخفية والنطاقات الفرعية في المواقع.',
      en:'High-speed Go directory, DNS subdomain, and virtual host brute-forcing tool.',
      use_ar:'اكتشاف المسارات المخفية، تعداد النطاقات الفرعية.', use_en:'Hidden path discovery, DNS subdomain enumeration.' },
    { name:'SQLmap', cat:'web', lic:'Open Source', url:'https://sqlmap.org/', cmd:'sqlmap -u "https://target/item?id=1" --batch --dbs',
      ar:'أداة مؤتمتة لاكتشاف واختبار ثغرات حقن قواعد البيانات SQL Injection.',
      en:'Automated SQL injection detection and database security auditing tool.',
      use_ar:'اختبار نماذج الإدخال، تقييم حصانة قواعد البيانات.', use_en:'SQL injection auditing and database hardening validation.' },
    { name:'Metasploit Framework', cat:'exploit', lic:'Open Source', url:'https://www.metasploit.com/', cmd:'msfconsole -q',
      ar:'إطار عمل شامل لاختبار الاختراق والتحقق من قابلية استغلال الثغرات الأمنية.',
      en:'Modular penetration testing framework for exploit verification and post-exploitation labs.',
      use_ar:'التحقق من الثغرات في بيئات الاختبار، محاكاة الهجمات.', use_en:'Authorized exploit validation, red-team lab simulation.' },
    { name:'Aircrack-ng', cat:'wireless', lic:'Open Source', url:'https://www.aircrack-ng.org/', cmd:'airmon-ng start wlan0',
      ar:'حزمة متكاملة لتدقيق أمان شبكات الواي فاي وتحليل الحزم اللاسلكية.',
      en:'Complete suite for Wi-Fi network auditing, packet capture, and WPA/WPA2 key testing.',
      use_ar:'تقييم قوة كلمات مرور الواي فاي، مراقبة الشبكات اللاسلكية.', use_en:'Wireless security auditing, handshake capture, WPA auditing.' },
    { name:'Bettercap', cat:'wireless', lic:'Open Source', url:'https://www.bettercap.org/', cmd:'sudo bettercap -iface eth0',
      ar:'أداة حديثة لمراقبة الشبكات المحلية، البلوتوث، والشبكات اللاسلكية.',
      en:'Swiss army knife for Wi-Fi, BLE, and local network security monitoring.',
      use_ar:'تحليل حركة الشبكة المحلية، اختبار عزل الأجهزة.', use_en:'LAN traffic auditing, BLE inspection, wireless recon.' },
    { name:'Hashcat', cat:'password', lic:'Open Source', url:'https://hashcat.net/hashcat/', cmd:'hashcat -m 1000 hashes.txt wordlist.txt',
      ar:'أسرع أداة تدقيق كلمات المرور باستخدام معالجات الرسوميات GPU.',
      en:'GPU-accelerated password auditing and hash recovery utility.',
      use_ar:'اختبار قوة سياسات كلمات المرور، استعادة التجزئات.', use_en:'Password strength auditing and policy compliance testing.' },
    { name:'John the Ripper', cat:'password', lic:'Open Source', url:'https://www.openwall.com/john/', cmd:'john --wordlist=rockyou.txt hashes.txt',
      ar:'أداة كلاسيكية مرنة لاختبار قوة كلمات المرور ودعم عشرات خوارزميات التشفير.',
      en:'Flexible password security auditor supporting hundreds of hash and cipher formats.',
      use_ar:'فحص كلمات المرور الضعيفة في الأنظمة والنسخ المشفرة.', use_en:'Weak credential detection across archives and shadow files.' },
    { name:'Hydra', cat:'password', lic:'Open Source', url:'https://github.com/vanhauser-thc/thc-hydra', cmd:'hydra -l admin -P pass.txt ssh://192.168.1.10',
      ar:'أداة اختبار قوة المصادقة عبر الشبكة لبروتوكولات SSH وFTP وHTTP وغيرها.',
      en:'Fast parallelized login auditing tool supporting dozens of network protocols.',
      use_ar:'اختبار مقاومة خدمات الدخول لهجمات التخمين وتفعيل الحظر.', use_en:'Credential resilience testing and rate-limit verification.' },
    { name:'Subfinder', cat:'osint', lic:'Open Source', url:'https://github.com/projectdiscovery/subfinder', cmd:'subfinder -d example.com -silent',
      ar:'أداة استطلاع سلبي لاكتشاف النطاقات الفرعية باستخدام مصادر عامة متعددة.',
      en:'Passive subdomain discovery tool aggregating public OSINT data sources.',
      use_ar:'رسم خريطة سطح الهجوم الخارجي، استطلاع النطاقات.', use_en:'Attack surface mapping and passive DNS reconnaissance.' },
    { name:'Amass', cat:'osint', lic:'Open Source', url:'https://github.com/owasp-amass/amass', cmd:'amass enum -passive -d example.com',
      ar:'مشروع OWASP لرسم خرائط البنية التحتية والنطاقات ومصادر الاستخبارات المفتوحة.',
      en:'OWASP infrastructure mapping and OSINT attack surface discovery engine.',
      use_ar:'تحليل الأصول الخارجية وربط الشبكات ASNs.', use_en:'External asset mapping and ASN network graphing.' },
    { name:'Autopsy', cat:'forensics', lic:'Open Source', url:'https://www.autopsy.com/', cmd:'autopsy',
      ar:'منصة رسومية للتحقيق الجنائي الرقمي وتحليل الأقراص الصلبة واستخراج الأدلة.',
      en:'Digital forensics platform for disk image inspection, timeline analysis, and artifact recovery.',
      use_ar:'التحقيق الجنائي الرقمي، استعادة الملفات المحذوفة، تحليل السجلات.', use_en:'Incident response disk analysis and artifact triage.' },
    { name:'Volatility 3', cat:'forensics', lic:'Open Source', url:'https://www.volatilityfoundation.org/', cmd:'vol -f mem.raw windows.pslist',
      ar:'إطار عمل لتحليل الذاكرة العشوائية RAM واكتشاف البرمجيات الخبيثة المخفية.',
      en:'Advanced memory forensics framework for extracting processes and malware from RAM dumps.',
      use_ar:'تحليل البرمجيات الخبيثة في الذاكرة، الاستجابة للحوادث.', use_en:'RAM dump forensics and rootkit/malware hunting.' },
    { name:'OpenVPN', cat:'privacy', lic:'Open Source', url:'https://openvpn.net/', cmd:'openvpn --config client.ovpn',
      ar:'بروتوكول VPN مفتوح المصدر لتشفير الاتصال وحماية الخصوصية عبر الشبكات العامة.',
      en:'Battle-tested open-source VPN protocol for encrypted network tunneling.',
      use_ar:'تأمين الاتصال عن بُعد، حماية الخصوصية في الشبكات العامة.', use_en:'Encrypted remote access and secure traffic tunneling.' },
    { name:'Tor / Anonsurf', cat:'privacy', lic:'Open Source', url:'https://www.torproject.org/', cmd:'sudo anonsurf start',
      ar:'توجيه الاتصال عبر شبكة Tor لتعزيز الخصوصية ومنع التتبع الشبكي.',
      en:'Onion-routed anonymity layer shielding network traffic against traffic analysis.',
      use_ar:'حماية الخصوصية، البحث الأمني الآمن.', use_en:'Privacy protection and anonymized security research.' }
  ];

  /* ---------- Data: AI Tools Directory (All 7 Requested Categories) ---------- */
  var AI_CATS = [
    { key:'all', ar:'الكل', en:'All' },
    { key:'writing', ar:'الكتابة', en:'AI Writing' },
    { key:'coding', ar:'البرمجة', en:'AI Coding' },
    { key:'image', ar:'توليد الصور', en:'AI Image Generation' },
    { key:'video', ar:'الفيديو', en:'AI Video' },
    { key:'audio', ar:'الصوتيات', en:'AI Audio' },
    { key:'productivity', ar:'الإنتاجية', en:'AI Productivity' },
    { key:'research', ar:'البحث العلمي', en:'AI Research' }
  ];
  var AI_TOOLS = [
    { name:'Claude', cat:'writing', tier:'Freemium', url:'https://claude.ai/', q:'claude',
      ar:'نموذج متقدم للكتابة التحليلية، تلخيص المستندات الطويلة وصياغة المحتوى التقني بدقة.',
      en:'High-reasoning assistant excelling at technical writing, analysis, and long-context drafting.' },
    { name:'ChatGPT', cat:'writing', tier:'Freemium', url:'https://chatgpt.com/', q:'chatgpt',
      ar:'مساعد ذكي متعدد المهام لصياغة المقالات، الترجمة، العصف الذهني وتحليل النصوص.',
      en:'Versatile conversational AI for drafting, editing, brainstorming, and structured writing.' },
    { name:'Notion AI', cat:'writing', tier:'Paid', url:'https://www.notion.so/product/ai', q:'notion',
      ar:'مساعد كتابة وتنظيم مدمج لتحويل الملاحظات إلى ملخصات وتوثيق منسق.',
      en:'Workspace writing assistant for summarizing notes, editing docs, and structuring wikis.' },
    { name:'Aider', cat:'coding', tier:'Open Source', url:'https://aider.chat/', q:'aider',
      ar:'أداة سطر أوامر مفتوحة المصدر للبرمجة الزوجية عبر Git مع النماذج السحابية والمحلية.',
      en:'Open-source terminal AI pair programmer with automatic Git commits and multi-file edits.' },
    { name:'Cursor', cat:'coding', tier:'Freemium', url:'https://www.cursor.com/', q:'cursor',
      ar:'محرر كود مبني على VS Code مع فهم عميق للمشروع وتعديل ذكي عبر عدة ملفات.',
      en:'AI-native code editor with codebase indexing, inline diffs, and agentic edits.' },
    { name:'GitHub Copilot', cat:'coding', tier:'Freemium', url:'https://github.com/features/copilot', q:'copilot',
      ar:'إكمال تلقائي ذكي ومساعد برمجي مدمج في بيئات التطوير وسير عمل GitHub.',
      en:'Integrated AI coding assistant for inline completions, PR reviews, and chat.' },
    { name:'Flux (Black Forest Labs)', cat:'image', tier:'Open Source', url:'https://blackforestlabs.ai/', q:'flux',
      ar:'نموذج مفتوح الوزن عالي الجودة لتوليد الصور الواقعية وفهم النصوص داخل التصميم.',
      en:'State-of-the-art open-weights image generation model with strong typography rendering.' },
    { name:'Midjourney', cat:'image', tier:'Paid', url:'https://www.midjourney.com/', q:'midjourney',
      ar:'منصة رائدة لتوليد الأعمال الفنية والصور السينمائية عالية التفاصيل.',
      en:'Premier creative image generation platform known for artistic lighting and composition.' },
    { name:'ComfyUI', cat:'image', tier:'Open Source', url:'https://github.com/comfyanonymous/ComfyUI', q:'comfyui',
      ar:'واجهة عقد مرئية لتشغيل نماذج توليد الصور محليًا مع تحكم دقيق في كل خطوة.',
      en:'Node-based local workflow studio for Flux, Stable Diffusion, and custom pipelines.' },
    { name:'Runway Gen', cat:'video', tier:'Freemium', url:'https://runwayml.com/', q:'runway',
      ar:'استوديو متكامل لتوليد الفيديوهات من النصوص والصور مع أدوات تحرير سينمائية.',
      en:'Generative video creation suite for text-to-video, motion brush, and film editing.' },
    { name:'Kling AI', cat:'video', tier:'Freemium', url:'https://klingai.com/', q:'kling',
      ar:'نموذج توليد فيديو عالي الدقة بحركة واقعية ومتماسكة للمشاهد الطويلة.',
      en:'High-motion fidelity AI video generator supporting realistic physics and camera control.' },
    { name:'HeyGen', cat:'video', tier:'Freemium', url:'https://www.heygen.com/', q:'heygen',
      ar:'إنتاج فيديوهات تقديمية ومترجمة آليًا مع مزامنة دقيقة لحركة الشفاه.',
      en:'AI avatar video production and multilingual dubbing with synchronized lip motion.' },
    { name:'Whisper (OpenAI)', cat:'audio', tier:'Open Source', url:'https://github.com/openai/whisper', q:'whisper',
      ar:'نموذج مفتوح المصدر لتفريغ الصوتيات والترجمة بدقة ممتازة للغة العربية والإنجليزية.',
      en:'Open-source multilingual speech recognition and transcription model running locally.' },
    { name:'ElevenLabs', cat:'audio', tier:'Freemium', url:'https://elevenlabs.io/', q:'elevenlabs',
      ar:'توليد أصوات بشرية طبيعية متعددة اللغات والدبلجة الفورية للمحتوى المرئي.',
      en:'Lifelike AI voice synthesis, dubbing, and sound effects studio.' },
    { name:'Suno', cat:'audio', tier:'Freemium', url:'https://suno.com/', q:'suno',
      ar:'إنشاء مقاطع موسيقية ومؤثرات صوتية كاملة من وصف نصي بسيط.',
      en:'Text-to-music studio generating full vocals, instrumentation, and audio tracks.' },
    { name:'Ollama', cat:'productivity', tier:'Open Source', url:'https://ollama.com/', q:'ollama',
      ar:'تشغيل نماذج الذكاء الاصطناعي الكبيرة محليًا على جهازك بخصوصية تامة وسطر أوامر بسيط.',
      en:'Run open LLMs locally with one command for complete privacy and offline productivity.' },
    { name:'NotebookLM', cat:'productivity', tier:'Freemium', url:'https://notebooklm.google.com/', q:'notebooklm',
      ar:'دفتر ملاحظات ذكي يحول ملفات PDF ومصادرك إلى ملخصات ومناقشات صوتية موثقة.',
      en:'Source-grounded research notebook turning docs and PDFs into cited briefs and audio.' },
    { name:'n8n AI', cat:'productivity', tier:'Open Source', url:'https://n8n.io/', q:'n8n',
      ar:'أتمتة سير العمل وربط وكلاء الذكاء الاصطناعي مع مئات التطبيقات والخدمات.',
      en:'Fair-code workflow automation platform with native AI agent and LLM nodes.' },
    { name:'Perplexity', cat:'research', tier:'Freemium', url:'https://www.perplexity.ai/', q:'perplexity',
      ar:'محرك بحث مدعوم بالذكاء الاصطناعي يقدّم إجابات موثقة بالمصادر والروابط الحية.',
      en:'Answer engine combining real-time web retrieval with inline citations.' },
    { name:'Elicit', cat:'research', tier:'Freemium', url:'https://elicit.com/', q:'elicit',
      ar:'مساعد بحثي لاستخلاص البيانات ومقارنة الأوراق العلمية المحكّمة بسرعة.',
      en:'Academic research assistant automating literature review and paper data extraction.' },
    { name:'Semantic Scholar', cat:'research', tier:'Open Source', url:'https://www.semanticscholar.org/', q:'scholar',
      ar:'محرك بحث أكاديمي ذكي لاستكشاف الأوراق البحثية وتحليل الاقتباسات.',
      en:'AI-powered scientific literature discovery engine with citation graphs and TLDRs.' }
  ];

  /* ---------- Data: Learning Hub (All 6 Requested Tracks) ---------- */
  var LEARNING_PATHS = [
    { id:'python', title_ar:'مسار Python', title_en:'Python Path', label:'بايثون', altLabel:'Python', level_ar:'مبتدئ → متقدم', level_en:'Beginner → Advanced',
      desc_ar:'من الأساسيات والتعامل مع الملفات إلى الأتمتة وكتابة أدوات الشبكات والبيانات.',
      desc_en:'From syntax fundamentals to automation, scripting, data parsing, and security tooling.',
      steps:[
        { id:'py1', ar:'الأساسيات: المتغيرات، القوائم، القواميس والحلقات', en:'Core syntax: variables, lists, dicts, loops & comprehensions' },
        { id:'py2', ar:'الدوال، إدارة الحزم pip والبيئات الافتراضية venv', en:'Functions, modules, pip & virtual environments' },
        { id:'py3', ar:'التعامل مع الملفات JSON/CSV والطلبات HTTP', en:'File I/O, JSON/CSV parsing & HTTP API requests' },
        { id:'py4', ar:'أتمتة المهام وبناء أدوات سطر الأوامر CLI', en:'Automation scripts & building CLI developer utilities' }
      ]
    },
    { id:'linux', title_ar:'مسار Linux', title_en:'Linux Path', label:'لينكس', altLabel:'Linux', level_ar:'مبتدئ → إداري', level_en:'Beginner → SysAdmin',
      desc_ar:'إتقان الطرفية، إدارة الصلاحيات، الخدمات، توزيعات الأمن والشبكات في لينكس.',
      desc_en:'Master the Linux shell, permissions, systemd services, networking, and security distros.',
      steps:[
        { id:'lx1', ar:'هيكل الملفات والتنقل وإدارة النصوص grep/awk/sed', en:'Filesystem hierarchy, navigation & text streams (grep/awk/sed)' },
        { id:'lx2', ar:'المستخدمون والصلاحيات chmod/chown والعمليات', en:'Users, permissions (chmod/chown), processes & signals' },
        { id:'lx3', ar:'إدارة الحزم والخدمات systemd والجدار الناري ufw', en:'Package managers, systemd services & firewalling (ufw/nftables)' },
        { id:'lx4', ar:'برمجة Bash Shell وإعداد بيئة Kali / Ubuntu', en:'Bash shell scripting & hardening Debian/Kali setups' }
      ]
    },
    { id:'cyber', title_ar:'مسار الأمن السيبراني', title_en:'Cybersecurity Path', label:'اختبار الاختراق', altLabel:'Cyber', level_ar:'تأسيسي → تطبيقي', level_en:'Foundations → Practical',
      desc_ar:'من أساسيات الحماية والاستطلاع إلى اختبار تطبيقات الويب وتحليل الحوادث.',
      desc_en:'Progress from security fundamentals and recon to web testing and incident response.',
      steps:[
        { id:'cb1', ar:'نموذج الثالوث CIA وإدارة المخاطر وأمن الأنظمة', en:'CIA triad, threat modeling & operating system hardening' },
        { id:'cb2', ar:'الاستطلاع الشبكي وفحص المنافذ باستخدام Nmap', en:'Network reconnaissance & port/service auditing with Nmap' },
        { id:'cb3', ar:'ثغرات OWASP Top 10 (XSS / SQLi / SSRF) وطرق الوقاية', en:'OWASP Top 10 vulnerabilities (XSS/SQLi/Auth) & remediation' },
        { id:'cb4', ar:'تحليل السجلات والحزم Wireshark والاستجابة للحوادث', en:'Packet analysis in Wireshark & incident forensics' }
      ]
    },
    { id:'ai', title_ar:'مسار الذكاء الاصطناعي', title_en:'Artificial Intelligence Path', label:'AI & ML', altLabel:'الذكاء الاصطناعي', level_ar:'مفاهيم → تطبيق', level_en:'Concepts → Applied AI',
      desc_ar:'فهم النماذج اللغوية، هندسة الأوامر، وتشغيل النماذج محليًا وتطوير الوكلاء.',
      desc_en:'Understand LLMs, prompt engineering, local inference with Ollama, and AI coding workflows.',
      steps:[
        { id:'ai1', ar:'مفاهيم تعلم الآلة والشبكات العصبية والرموز Tokens', en:'ML foundations, transformers, embeddings & tokenization' },
        { id:'ai2', ar:'هندسة الأوامر الفعالة وتقنيات الاسترجاع RAG', en:'Prompt engineering, context framing & RAG architectures' },
        { id:'ai3', ar:'تشغيل النماذج محليًا عبر Ollama و Whisper', en:'Running open models locally with Ollama & Whisper' },
        { id:'ai4', ar:'بناء أدوات الإنتاجية والبرمجة بمساعدة Aider و APIs', en:'AI coding workflows with Aider & structured tool calling' }
      ]
    },
    { id:'programming', title_ar:'مسار البرمجة والتطوير', title_en:'Programming Path', label:'Programming', altLabel:'هندسة عكسية', level_ar:'مبتدئ → مهندس برمجيات', level_en:'Beginner → Builder',
      desc_ar:'أسس هندسة البرمجيات، Git، واجهات البرمجة APIs، وبناء المشاريع النظيفة.',
      desc_en:'Software engineering fundamentals, Git version control, APIs, testing, and architecture.',
      steps:[
        { id:'pr1', ar:'هياكل البيانات والخوارزميات الأساسية وحل المشكلات', en:'Data structures, algorithmic thinking & clean code principles' },
        { id:'pr2', ar:'إدارة الإصدارات Git و GitHub وسير العمل الجماعي', en:'Git branching, pull requests & collaborative workflows' },
        { id:'pr3', ar:'تطوير الويب الحديث HTML/CSS/JS وواجهات REST/JSON', en:'Web foundations, REST APIs, JSON & secure auth flows' },
        { id:'pr4', ar:'الاختبار الآلي، تصحيح الأخطاء والأمن البرمجي', en:'Automated testing, debugging & secure coding practices' }
      ]
    },
    { id:'networking', title_ar:'مسار الشبكات', title_en:'Networking Path', label:'فحص الشبكات', altLabel:'nmap', level_ar:'أساسي → متقدم', level_en:'Core → Diagnostic',
      desc_ar:'بروتوكولات TCP/IP، عنونة IPv4/CIDR، DNS/HTTP، والتشخيص الشبكي العملي.',
      desc_en:'TCP/IP stack, IPv4/CIDR subnetting, DNS/TLS handshakes, and packet diagnostics.',
      steps:[
        { id:'nw1', ar:'نموذج OSI وطبقات TCP/IP والفرق بين TCP و UDP', en:'OSI & TCP/IP models, ports, TCP 3-way handshake vs UDP' },
        { id:'nw2', ar:'عنونة IPv4/IPv6 وحساب الشبكات الفرعية Subnetting/CIDR', en:'IPv4/IPv6 addressing & CIDR subnet mask calculations' },
        { id:'nw3', ar:'بروتوكولات DNS و DHCP و HTTP/TLS وشهادات التشفير', en:'DNS resolution, DHCP, HTTP/2 & TLS certificate verification' },
        { id:'nw4', ar:'تشخيص الشبكة باستخدام ss و traceroute و Wireshark', en:'Diagnostics with ss, ip, traceroute, tcpdump & Wireshark' }
      ]
    },
    { id:'websec', title_ar:'مسار أمن تطبيقات الويب (OWASP)', title_en:'Web Security & OWASP Path', label:'فحص المواقع', altLabel:'Web Security', level_ar:'متوسط → متقدم', level_en:'Intermediate → Advanced',
      desc_ar:'اكتشاف وفهم ثغرات تطبيقات الويب الحديثة XSS وSQLi وSSRF وكيفية سدها برمجيًا.',
      desc_en:'Master OWASP Top 10 web vulnerabilities (XSS, SQLi, CSRF, SSRF) and secure remediation.',
      steps:[
        { id:'ws1', ar:'بنية طلبات HTTP/HTTPS والكوكيز والجلسات وCORS', en:'HTTP/HTTPS anatomy, cookies, sessions, JWT & CORS policies' },
        { id:'ws2', ar:'استطلاع الويب واكتشاف المسارات المخفية بـ Gobuster وBurp', en:'Web enumeration, directory discovery & Burp Suite proxy' },
        { id:'ws3', ar:'ثغرات الحقن SQL Injection وXSS وكيفية الوقاية منها', en:'SQL Injection, XSS & parameterized query remediation' },
        { id:'ws4', ar:'أتمتة فحص الثغرات باستخدام Nuclei وتقارير التدقيق', en:'Automated template scanning with Nuclei & vulnerability reporting' }
      ]
    },
    { id:'forensics', title_ar:'مسار التحقيق الجنائي الرقمي (DFIR)', title_en:'Digital Forensics & DFIR Path', label:'التحقيق الجنائي الرقمي', altLabel:'Forensics', level_ar:'متوسط → متقدم', level_en:'Intermediate → Specialist',
      desc_ar:'جمع الأدلة الرقمية، تحليل الذاكرة RAM، وفحص الأقراص والسجلات للاستجابة للحوادث.',
      desc_en:'Evidence preservation, RAM dump analysis, disk forensics, and incident response.',
      steps:[
        { id:'df1', ar:'مبادئ سلسلة الحفظ والتحقق من التجزئة SHA-256 للأدلة', en:'Chain of custody, forensic imaging & SHA-256 integrity hashing' },
        { id:'df2', ar:'تحليل الذاكرة العشوائية RAM عبر Volatility 3', en:'Memory forensics & hidden process hunting with Volatility 3' },
        { id:'df3', ar:'فحص الأقراص والملفات المحذوفة باستخدام Autopsy', en:'Disk timeline inspection & artifact recovery in Autopsy' },
        { id:'df4', ar:'تحليل سجلات الشبكة والنظام لكشف مؤشرات الاختراق IoCs', en:'Network pcap & system log correlation for IoC hunting' }
      ]
    },
    { id:'osint', title_ar:'مسار الاستخبارات مفتوحة المصدر (OSINT)', title_en:'OSINT & Reconnaissance Path', label:'جمع المعلومات', altLabel:'OSINT', level_ar:'مبتدئ → متقدم', level_en:'Beginner → Analyst',
      desc_ar:'جمع المعلومات من المصادر العامة، رسم خرائط النطاقات، وتحليل البنية التحتية السلبية.',
      desc_en:'Open-source intelligence gathering, passive DNS mapping, and attack surface recon.',
      steps:[
        { id:'os1', ar:'منهجية OSINT والبحث المتقدم Google Dorks', en:'OSINT methodology & advanced search operators (Google Dorks)' },
        { id:'os2', ar:'تعداد النطاقات الفرعية وسجلات DNS بـ Subfinder وAmass', en:'Passive subdomain & ASN mapping with Subfinder and Amass' },
        { id:'os3', ar:'تحليل الخدمات المكشوفة عبر Shodan وبيانات الشهادات', en:'Exposed service discovery via Shodan & Certificate Transparency' },
        { id:'os4', ar:'حفظ الخصوصية التشغيلية OPSEC أثناء جمع المعلومات', en:'Operational security (OPSEC) & responsible reporting' }
      ]
    },
    { id:'wireless', title_ar:'مسار أمن الشبكات اللاسلكية (Wi-Fi)', title_en:'Wireless & Wi-Fi Security Path', label:'اختراق الواي فاي', altLabel:'Wireless', level_ar:'متوسط → متقدم', level_en:'Intermediate → Practical',
      desc_ar:'آليات تشفير WPA2/WPA3، وضع المراقبة، وتحليل الحزم اللاسلكية وتأمين نقاط الوصول.',
      desc_en:'Wi-Fi protocols, monitor mode, WPA2/WPA3 auditing, and wireless network hardening.',
      steps:[
        { id:'wl1', ar:'معمارية 802.11 ودعم Monitor Mode وحقن الحزم', en:'802.11 frames, Monitor Mode & packet injection testing' },
        { id:'wl2', ar:'تدقيق المصادقة وتحليل المصافحة عبر Aircrack-ng', en:'4-way handshake capture & WPA auditing with Aircrack-ng' },
        { id:'wl3', ar:'كشف نقاط الوصول المزيفة Rogue AP وهجمات التصيد', en:'Detecting Evil Twin / Rogue APs & Bettercap monitoring' },
        { id:'wl4', ar:'تأمين الشبكات اللاسلكية بـ WPA3 وعزل الشبكات VLAN', en:'Hardening Wi-Fi with WPA3-SAE, PMF & guest VLAN isolation' }
      ]
    },
    { id:'android', title_ar:'مسار أندرويد وTermux والهندسة العكسية', title_en:'Android, Termux & Reverse Engineering', label:'اندرويد', altLabel:'Android', level_ar:'مبتدئ → متقدم', level_en:'Beginner → Reverse Engineer',
      desc_ar:'بناء بيئة أدوات في Termux، فحص حزم APK، وأساسيات تحليل تطبيقات أندرويد.',
      desc_en:'Setting up Termux toolchains, inspecting APK packages, and Android app security analysis.',
      steps:[
        { id:'an1', ar:'تهيئة بيئة Termux وإدارة الحزم والأدوات الأساسية', en:'Configuring Termux environment, storage & core CLI packages' },
        { id:'an2', ar:'تشريح بنية ملفات APK باستخدام Apktool وJadx', en:'Decompiling APK manifests & bytecode with Apktool & Jadx' },
        { id:'an3', ar:'فحص الأذونات ومفاتيح التوقيع واكتشاف السلوك المشبوه', en:'Auditing Android permissions, API endpoints & hardcoded secrets' },
        { id:'an4', ar:'التحليل الديناميكي ومراقبة الاتصالات عبر Frida وProxy', en:'Dynamic instrumentation with Frida & HTTPS traffic inspection' }
      ]
    },
    { id:'devsecops', title_ar:'مسار DevSecOps وDocker وGit', title_en:'DevSecOps, Docker & Git Path', label:'Tools', altLabel:'DevSecOps', level_ar:'متوسط → متقدم', level_en:'Intermediate → Engineer',
      desc_ar:'تأمين دورة التطوير البرمجي، إدارة الحاويات، فحص الاعتماديات وأتمتة الفحص الأمني.',
      desc_en:'Securing CI/CD pipelines, container hardening, secret scanning, and Git workflows.',
      steps:[
        { id:'ds1', ar:'أفضل ممارسات Git ومنع تسرب المفاتيح والأسرار', en:'Secure Git workflows, .gitignore hygiene & secret scanning' },
        { id:'ds2', ar:'بناء حاويات Docker آمنة بأقل صلاحيات Non-Root', en:'Minimal Dockerfiles, multi-stage builds & non-root containers' },
        { id:'ds3', ar:'فحص الثغرات في الحزم والصور البرمجية تلقائيًا', en:'Dependency auditing & container image vulnerability scanning' },
        { id:'ds4', ar:'أتمتة جدران الحماية وخدمات Linux في بيئات الإنتاج', en:'Hardening production Linux hosts with UFW, SSH keys & Fail2ban' }
      ]
    }
  ];

  /* ---------- Data: Linux Commands Library (45+ essential commands) ---------- */
  var LINUX_CMDS = [
    { cmd:'ls -lah', cat:'files', ar:'عرض الملفات مع المخفية والأحجام المقروءة', en:'List all files including hidden ones with human sizes' },
    { cmd:'find /var/log -name "*.log" -mtime -2', cat:'files', ar:'البحث عن ملفات السجلات المعدلة خلال آخر يومين', en:'Find log files modified within the last 2 days' },
    { cmd:'tar -czvf backup.tar.gz folder/', cat:'files', ar:'ضغط مجلد بصيغة tar.gz', en:'Compress directory into a gzipped tar archive' },
    { cmd:'tar -xzvf backup.tar.gz -C /tmp/', cat:'files', ar:'فك ضغط أرشيف tar.gz إلى مسار محدد', en:'Extract tar.gz archive into a target directory' },
    { cmd:'rsync -avz --progress src/ user@host:/dest/', cat:'files', ar:'مزامنة ونقل الملفات بكفاءة مع إظهار التقدم', en:'Efficiently sync files locally or over SSH with progress' },
    { cmd:'du -sh * | sort -hr', cat:'files', ar:'عرض أحجام المجلدات وترتيبها من الأكبر', en:'Show directory disk usage sorted largest first' },
    { cmd:'df -hT', cat:'files', ar:'عرض المساحة المتاحة ونوع نظام الملفات للأقراص', en:'Display filesystem disk space usage and types' },
    { cmd:'ln -s /target/path link_name', cat:'files', ar:'إنشاء رابط رمزي Symlink لملف أو مجلد', en:'Create a symbolic link to a target path' },
    { cmd:'grep -rnI "pattern" /path/', cat:'text', ar:'البحث النصي داخل المجلدات مع رقم السطر وتجاهل الثنائيات', en:'Recursive search with line numbers skipping binary files' },
    { cmd:'awk \'{print $1, $4}\' access.log', cat:'text', ar:'استخراج أعمدة محددة من السجلات والملفات النصية', en:'Extract specific columns from logs or structured text' },
    { cmd:'sed -i \'s/old/new/g\' file.conf', cat:'text', ar:'استبدال نص داخل ملف مباشرة عبر الطرفية', en:'Find and replace text in-place inside a file' },
    { cmd:'tail -f /var/log/syslog', cat:'text', ar:'متابعة السجلات بشكل حي لحظة بلحظة', en:'Follow live appended lines in a log file' },
    { cmd:'jq \'.items[] | {name, id}\' data.json', cat:'text', ar:'استعلام وتنسيق بيانات JSON في الطرفية', en:'Query and filter JSON structures from the shell' },
    { cmd:'sort file.txt | uniq -c | sort -nr', cat:'text', ar:'حساب تكرار الأسطر وترتيب الأكثر تكرارًا', en:'Count duplicate lines and sort by frequency' },
    { cmd:'chmod 600 ~/.ssh/id_ed25519', cat:'perm', ar:'تقييد صلاحيات المفتاح الخاص للمالك فقط', en:'Restrict SSH private key permissions to owner read/write' },
    { cmd:'chmod +x script.sh', cat:'perm', ar:'منح صلاحية التنفيذ لملف برمجي', en:'Make a shell script executable' },
    { cmd:'chown -R www-data:www-data /var/www/', cat:'perm', ar:'تغيير ملكية المجلد ومحتوياته للمستخدم والمجموعة', en:'Recursively change file owner and group' },
    { cmd:'sudo visudo', cat:'perm', ar:'تعديل صلاحيات sudo بأمان مع التحقق من الصيغة', en:'Safely edit sudoers rules with syntax validation' },
    { cmd:'id && groups', cat:'perm', ar:'عرض معرف المستخدم الحالي والمجموعات المنتمي لها', en:'Print current user UID, GID, and group memberships' },
    { cmd:'ip -c addr show', cat:'net', ar:'عرض واجهات الشبكة وعناوين IP بالألوان', en:'Show network interfaces and IP addresses with color' },
    { cmd:'ss -tulpn', cat:'net', ar:'عرض المنافذ المفتوحة والعمليات المستمعة TCP/UDP', en:'List listening TCP/UDP sockets and owning processes' },
    { cmd:'curl -I -L https://example.com', cat:'net', ar:'فحص ترويسات HTTP ومتابعة إعادة التوجيه', en:'Inspect HTTP response headers and follow redirects' },
    { cmd:'dig +short A example.com', cat:'net', ar:'استعلام سجلات DNS مباشرة وبشكل مختصر', en:'Query DNS A records cleanly' },
    { cmd:'mtr -rw example.com', cat:'net', ar:'تتبع مسار الشبكة وقياس فقدان الحزم وزمن الاستجابة', en:'Combined traceroute and ping loss diagnostics' },
    { cmd:'ssh -i key.pem -p 2222 user@host', cat:'net', ar:'الاتصال الآمن عبر SSH باستخدام مفتاح ومنفذ مخصص', en:'Connect via SSH using identity key and custom port' },
    { cmd:'scp -P 22 file.zip user@host:/tmp/', cat:'net', ar:'نسخ ملف بشكل مشفر عبر SSH', en:'Securely copy files to a remote host over SSH' },
    { cmd:'sudo tcpdump -i eth0 port 443 -nn', cat:'sec', ar:'التقاط حزم الشبكة على منفذ محدد من الطرفية', en:'Capture network packets on port 443 without DNS lookup' },
    { cmd:'nmap -sV -Pn --top-ports 100 target', cat:'sec', ar:'فحص أشهر 100 منفذ وتحديد إصدارات الخدمات', en:'Scan top 100 ports and fingerprint running services' },
    { cmd:'ufw status verbose', cat:'sec', ar:'التحقق من حالة قواعد جدار الحماية UFW', en:'Inspect active Uncomplicated Firewall (UFW) rules' },
    { cmd:'openssl s_client -connect host:443', cat:'sec', ar:'فحص شهادة TLS/SSL وتفاصيل التشفير للخادم', en:'Inspect remote TLS certificate chain and handshake' },
    { cmd:'sha256sum image.iso', cat:'sec', ar:'حساب بصمة SHA-256 للتحقق من سلامة الملفات', en:'Verify file integrity using SHA-256 checksum' },
    { cmd:'fail2ban-client status sshd', cat:'sec', ar:'فحص عناوين IP المحظورة من محاولات الدخول الفاشلة', en:'Check banned IPs protecting SSH via Fail2ban' },
    { cmd:'ps aux --sort=-%mem | head -n 15', cat:'sys', ar:'عرض أعلى 15 عملية استهلاكًا للذاكرة', en:'Show top 15 processes sorted by memory usage' },
    { cmd:'htop', cat:'sys', ar:'مراقبة استهلاك المعالج والذاكرة والعمليات تفاعليًا', en:'Interactive real-time CPU, RAM, and process monitor' },
    { cmd:'systemctl status nginx --no-pager', cat:'sys', ar:'فحص حالة خدمة النظام وسجلاتها الأخيرة', en:'Inspect systemd service status and recent logs' },
    { cmd:'journalctl -u ssh -n 50 --no-pager', cat:'sys', ar:'عرض آخر 50 سطرًا من سجل خدمة معينة', en:'Read last 50 journal logs for a systemd unit' },
    { cmd:'crontab -e', cat:'sys', ar:'تعديل المهام المجدولة للمستخدم الحالي', en:'Edit scheduled cron jobs for current user' },
    { cmd:'uname -a && lsb_release -a', cat:'sys', ar:'عرض إصدار نواة لينكس وتوزيعة النظام', en:'Print Linux kernel version and distribution details' },
    { cmd:'git status -sb', cat:'dev', ar:'عرض حالة التعديلات والفرع الحالي باختصار', en:'Show compact Git working tree status and branch' },
    { cmd:'git log --oneline --graph -n 15', cat:'dev', ar:'عرض سجل الالتزامات على شكل شجرة مختصرة', en:'Display compact graphical commit history' },
    { cmd:'docker ps -a', cat:'dev', ar:'عرض جميع حاويات Docker النشطة والمتوقفة', en:'List all running and stopped Docker containers' },
    { cmd:'docker logs -f --tail 100 container', cat:'dev', ar:'متابعة سجلات حاوية Docker بشكل مباشر', en:'Follow last 100 lines of a container log' },
    { cmd:'python3 -m http.server 8000', cat:'dev', ar:'تشغيل خادم ملفات HTTP محلي سريع للتجربة', en:'Serve current directory over a local HTTP server' },
    { cmd:'tmux new -s work', cat:'dev', ar:'فتح جلسة طرفية دائمة قابلة للفصل والعودة', en:'Start a persistent named tmux terminal session' }
  ];

  /* ---------- Renderers for Section 4 Directories ---------- */
  function renderCyberTools(mount){
    var cats = [
      { k:'all', ar:'الكل', en:'All' },
      { k:'network', ar:'فحص الشبكات', en:'Network' },
      { k:'web', ar:'أمن الويب', en:'Web Security' },
      { k:'wireless', ar:'الواي فاي واللاسلكي', en:'Wireless' },
      { k:'password', ar:'كلمات المرور', en:'Passwords' },
      { k:'osint', ar:'الاستطلاع OSINT', en:'OSINT' },
      { k:'forensics', ar:'التحقيق الجنائي', en:'Forensics' },
      { k:'privacy', ar:'الخصوصية', en:'Privacy' },
      { k:'exploit', ar:'أطر الاختبار', en:'Frameworks' }
    ];
    var state = { cat:'all', q:'' };
    mount.innerHTML =
      "<div class='cl-hero-banner'><span class='eyebrow'>CYBER TOOLS DIRECTORY</span><h1>" + esc(en ? 'Cybersecurity & Networking Tools' : 'دليل أدوات الأمن السيبراني والشبكات') + "</h1>" +
      "<p>" + esc(en ? 'Curated toolkit for authorized security testing, network diagnostics, forensics, and privacy protection.' : 'موسوعة منظمة لأهم أدوات الفحص الشبكي، اختبار اختراق الويب، التحقيق الجنائي الرقمي وحماية الخصوصية.') + "</p></div>" +
      "<div class='cl-toolbar'><input class='cl-input' id='ct-search' placeholder='" + esc(en ? 'Search tool, command, or use case…' : 'ابحث باسم الأداة، الأمر، أو الاستخدام…') + "' type='search'/></div>" +
      "<div class='cl-filter-row' id='ct-cats'>" + cats.map(function(c){ return "<button class='tab-pill" + (c.k === 'all' ? ' on' : '') + "' data-k='" + c.k + "' type='button'>" + esc(en ? c.en : c.ar) + "</button>"; }).join('') + "</div>" +
      "<div class='cl-grid' id='ct-grid'></div>";

    var grid = mount.querySelector('#ct-grid');
    function draw(){
      var ql = state.q.toLowerCase();
      var list = CYBER_TOOLS.filter(function(t){
        if(state.cat !== 'all' && t.cat !== state.cat) return false;
        if(!ql) return true;
        return (t.name + ' ' + t.cmd + ' ' + t.ar + ' ' + t.en + ' ' + t.use_ar + ' ' + t.use_en).toLowerCase().indexOf(ql) !== -1;
      });
      if(!list.length){
        grid.innerHTML = "<div class='sg-empty' style='grid-column:1/-1'>" + esc(en ? 'No matching cybersecurity tools found.' : 'لا توجد أدوات مطابقة لبحثك.') + "</div>";
        return;
      }
      grid.innerHTML = list.map(function(t){
        return "<article class='cl-card'><div class='cl-card-head'><h3>" + esc(t.name) + "</h3><span class='cl-badge'>" + esc(t.lic) + "</span></div>" +
          "<p style='color:var(--soft);font-size:14px'>" + esc(en ? t.en : t.ar) + "</p>" +
          "<p style='color:var(--muted);font-size:13px'><strong style='color:var(--cyan)'>" + esc(en ? 'Use cases: ' : 'الاستخدام: ') + "</strong>" + esc(en ? t.use_en : t.use_ar) + "</p>" +
          "<div class='cl-cmd'><code>" + esc(t.cmd) + "</code><button class='copy-code ct-copy' data-cmd='" + esc(t.cmd) + "' type='button'>" + esc(en ? 'Copy' : 'نسخ') + "</button></div>" +
          "<div class='cl-card-foot'><a class='btn sm cyan' href='" + esc(t.url) + "' rel='noopener noreferrer' target='_blank'>" + esc(en ? 'Official Site' : 'الموقع الرسمي') + "</a>" +
          "<a class='btn sm' href='/search?q=" + encodeURIComponent(t.name.split(' ')[0]) + "'>" + esc(en ? 'Guides' : 'شروحات') + "</a></div></article>";
      }).join('');
    }
    mount.querySelector('#ct-search').addEventListener('input', function(e){ state.q = e.target.value.trim(); draw(); });
    mount.querySelector('#ct-cats').addEventListener('click', function(e){
      var b = e.target.closest('button[data-k]'); if(!b) return;
      state.cat = b.getAttribute('data-k');
      [].forEach.call(mount.querySelectorAll('#ct-cats button'), function(x){ x.classList.toggle('on', x === b); });
      draw();
    });
    mount.addEventListener('click', function(e){
      var cp = e.target.closest('.ct-copy');
      if(cp) copyText(cp.getAttribute('data-cmd'), cp, en ? 'Copied' : 'تم النسخ');
    });
    draw();
  }

  function renderAiTools(mount){
    var state = { cat:'all', q:'' };
    mount.innerHTML =
      "<div class='cl-hero-banner'><span class='eyebrow'>AI TOOLS DIRECTORY</span><h1>" + esc(en ? 'Curated AI Tools Directory' : 'دليل أدوات الذكاء الاصطناعي') + "</h1>" +
      "<p>" + esc(en ? 'Explore vetted AI tools organized across 7 specialized categories: Writing, Coding, Image, Video, Audio, Productivity, and Research.' : 'دليل تفاعلي لأفضل أدوات الذكاء الاصطناعي المصنفة في 7 مجالات: الكتابة، البرمجة، الصور، الفيديو، الصوتيات، الإنتاجية والبحث العلمي.') + "</p></div>" +
      "<div class='cl-toolbar'><input class='cl-input' id='ai-search' placeholder='" + esc(en ? 'Search AI tools (e.g. Ollama, Aider, Flux, Whisper)…' : 'ابحث عن أداة ذكاء اصطناعي (مثل Ollama، Aider، Whisper)…') + "' type='search'/></div>" +
      "<div class='cl-filter-row' id='ai-cats'>" + AI_CATS.map(function(c){ return "<button class='tab-pill" + (c.key === 'all' ? ' on' : '') + "' data-k='" + c.key + "' type='button'>" + esc(en ? c.en : c.ar) + "</button>"; }).join('') + "</div>" +
      "<div class='cl-grid' id='ai-grid'></div>";

    var grid = mount.querySelector('#ai-grid');
    function draw(){
      var ql = state.q.toLowerCase();
      var list = AI_TOOLS.filter(function(t){
        if(state.cat !== 'all' && t.cat !== state.cat) return false;
        if(!ql) return true;
        return (t.name + ' ' + t.cat + ' ' + t.tier + ' ' + t.ar + ' ' + t.en).toLowerCase().indexOf(ql) !== -1;
      });
      if(!list.length){
        grid.innerHTML = "<div class='sg-empty' style='grid-column:1/-1'>" + esc(en ? 'No AI tools match this filter.' : 'لا توجد أدوات ذكاء اصطناعي مطابقة.') + "</div>";
        return;
      }
      grid.innerHTML = list.map(function(t){
        var catObj = AI_CATS.filter(function(c){ return c.key === t.cat; })[0] || {};
        var badgeCls = t.tier === 'Open Source' ? 'green' : (t.tier === 'Paid' ? 'pink' : '');
        return "<article class='cl-card'><div class='cl-card-head'><div><span style='font-size:11.5px;color:var(--cyan);font-weight:700'>" + esc(en ? catObj.en : catObj.ar) + "</span><h3>" + esc(t.name) + "</h3></div>" +
          "<span class='cl-badge " + badgeCls + "'>" + esc(t.tier) + "</span></div>" +
          "<p style='color:var(--soft);font-size:14px'>" + esc(en ? t.en : t.ar) + "</p>" +
          "<div class='cl-card-foot'><a class='btn sm cyan' href='" + esc(t.url) + "' rel='noopener noreferrer' target='_blank'>" + esc(en ? 'Visit Tool' : 'فتح الأداة') + "</a>" +
          "<a class='btn sm' href='/search?q=" + encodeURIComponent(t.q) + "'>" + esc(en ? 'Tutorials' : 'شروحات') + "</a></div></article>";
      }).join('');
    }
    mount.querySelector('#ai-search').addEventListener('input', function(e){ state.q = e.target.value.trim(); draw(); });
    mount.querySelector('#ai-cats').addEventListener('click', function(e){
      var b = e.target.closest('button[data-k]'); if(!b) return;
      state.cat = b.getAttribute('data-k');
      [].forEach.call(mount.querySelectorAll('#ai-cats button'), function(x){ x.classList.toggle('on', x === b); });
      draw();
    });
    draw();
  }

  function renderLearningHub(mount){
    var PROG_KEY = 'cl-learning-progress-v1';
    var doneMap = CL.lsGet(PROG_KEY, {});
    var hashTrack = (location.hash || '').replace(/^#/, '');
    var activeId = LEARNING_PATHS.some(function(p){ return p.id === hashTrack; }) ? hashTrack : LEARNING_PATHS[0].id;
    mount.innerHTML =
      "<div class='cl-hero-banner'><span class='eyebrow'>LEARNING HUB</span><h1>" + esc(en ? 'Structured Learning Paths (12 Tracks)' : 'مركز التعلم — 12 مسارًا تعليميًا متخصصًا') + "</h1>" +
      "<p>" + esc(en ? 'Interactive roadmaps across Python, Linux, Cybersecurity, AI, Web Security, DFIR, OSINT, Wireless, Android & DevSecOps — track progress locally and jump straight into CYBERLID guides.' : 'مسارات تعليمية متكاملة تغطي بايثون، لينكس، الأمن السيبراني، الذكاء الاصطناعي، أمن الويب، التحقيق الجنائي، OSINT، الواي فاي، أندرويد وDevSecOps مع تتبع التقدم محليًا.') + "</p></div>" +
      "<div class='cl-filter-row' id='lh-tabs'>" + LEARNING_PATHS.map(function(p){
        return "<button class='tab-pill" + (p.id === activeId ? ' on' : '') + "' data-id='" + p.id + "' type='button'>" + esc(en ? p.title_en : p.title_ar) + "</button>";
      }).join('') + "</div>" +
      "<div id='lh-view'></div><section class='sec'><div class='sec-head'><div><span class='eyebrow'>RELATED TUTORIALS</span><h2>" + esc(en ? 'Articles for This Track' : 'دروس ومقالات هذا المسار') + "</h2></div><a class='more' id='lh-more' href='#'>" + esc(en ? 'Browse category' : 'تصفح القسم') + "</a></div><div class='post-grid' id='lh-posts'></div></section>";

    function drawTrack(){
      var p = LEARNING_PATHS.filter(function(x){ return x.id === activeId; })[0];
      var view = mount.querySelector('#lh-view'), pGrid = mount.querySelector('#lh-posts'), moreA = mount.querySelector('#lh-more');
      var doneCount = p.steps.filter(function(s){ return !!doneMap[s.id]; }).length;
      var pct = Math.round((doneCount / p.steps.length) * 100);
      view.innerHTML =
        "<div class='tool-panel'><div class='cl-card-head' style='margin-bottom:10px'><div><span class='cl-badge'>" + esc(en ? p.level_en : p.level_ar) + "</span>" +
        "<h2 style='margin-top:8px'>" + esc(en ? p.title_en : p.title_ar) + "</h2><p style='color:var(--muted);margin-top:4px'>" + esc(en ? p.desc_en : p.desc_ar) + "</p></div>" +
        "<strong style='color:var(--cyan);font-size:18px'>" + pct + "%</strong></div>" +
        "<div class='progress-bar' style='margin-bottom:16px'><span style='width:" + pct + "%'></span></div>" +
        "<div style='display:grid;gap:10px'>" + p.steps.map(function(s, i){
          var ck = !!doneMap[s.id];
          return "<label class='path-step" + (ck ? ' done' : '') + "'><input type='checkbox' data-step='" + s.id + "'" + (ck ? ' checked="checked"' : '') + "/><div><strong>0" + (i + 1) + ". " + esc(en ? s.en : s.ar) + "</strong></div></label>";
        }).join('') + "</div></div>";

      if(moreA) moreA.href = '/search/label/' + encodeURIComponent(en ? p.altLabel : p.label) + (en ? '?lang=en' : '');
      pGrid.innerHTML = "<div class='skel-card'></div><div class='skel-card'></div><div class='skel-card'></div>";
      Promise.all([
        CL.fetchFeed((en ? '/feeds/posts/summary/-/English/' : '/feeds/posts/summary/-/') + encodeURIComponent(en ? p.altLabel : p.label) + '?alt=json&max-results=4'),
        CL.fetchFeed('/feeds/posts/summary/-/' + encodeURIComponent(p.altLabel) + '?alt=json&max-results=4')
      ]).then(function(rs){
        var seen = {}, items = [];
        rs.forEach(function(r){
          ((r && r.feed && r.feed.entry) || []).forEach(function(e){
            var u = ''; for(var i = 0; i < (e.link || []).length; i++){ if(e.link[i].rel === 'alternate') u = e.link[i].href; }
            var hasEn = (e.category || []).some(function(c){ return c.term === 'English'; });
            if(!en && hasEn) return;
            if(en && !hasEn) return;
            if(u && !seen[u]){ seen[u] = true; items.push(e); }
          });
        });
        pGrid.innerHTML = '';
        if(!items.length){ pGrid.innerHTML = "<div class='sg-empty' style='grid-column:1/-1'>" + esc(en ? 'New path guides coming soon.' : 'يتم إضافة مقالات هذا المسار تباعًا.') + "</div>"; return; }
        items.slice(0, 6).forEach(function(e){ pGrid.appendChild(CL.buildCardFromEntry(e)); });
        CL.dates(pGrid); CL.syncBookmarkButtons();
      });
    }

    mount.querySelector('#lh-tabs').addEventListener('click', function(e){
      var b = e.target.closest('button[data-id]'); if(!b) return;
      activeId = b.getAttribute('data-id');
      [].forEach.call(mount.querySelectorAll('#lh-tabs button'), function(x){ x.classList.toggle('on', x === b); });
      drawTrack();
    });
    mount.addEventListener('change', function(e){
      var cb = e.target.closest('input[data-step]'); if(!cb) return;
      doneMap[cb.getAttribute('data-step')] = cb.checked;
      CL.lsSet(PROG_KEY, doneMap);
      drawTrack();
    });
    drawTrack();
  }

  function renderTechRadar(mount){
    var RADAR_ITEMS = [
      { ring:'Adopt', area:'AI', name:'Local LLM Inference (Ollama)', ar:'تشغيل النماذج اللغوية محليًا لخصوصية البيانات وتكلفة الصفر.', en:'Private, zero-API-cost local LLM inference on developer workstations.', q:'ollama' },
      { ring:'Adopt', area:'Security', name:'Wireshark & Nmap Automation', ar:'أتمتة تدقيق الشبكات وتحليل الحزم في بيئات DevSecOps.', en:'Automated packet forensics and continuous network surface auditing.', q:'nmap' },
      { ring:'Trial', area:'Dev', name:'Agentic CLI Coding (Aider)', ar:'دمج وكلاء البرمجة مباشرة مع Git لرفع سرعة التطوير والمراجعة.', en:'Terminal-native AI pair programming tightly integrated with Git diffs.', q:'aider' },
      { ring:'Trial', area:'Linux', name:'Kali Linux 2026 Rolling', ar:'أحدث أدوات اختبار الاختراق وبيئات سطح المكتب المحدثة.', en:'Updated penetration testing toolchains and modern desktop stacks.', q:'kali' },
      { ring:'Assess', area:'AI Audio', name:'Multilingual Whisper Pipelines', ar:'تفريغ وترجمة المحتوى الصوتي العربي والإنجليزي بدقة عالية محليًا.', en:'High-accuracy bilingual Arabic/English speech pipelines on local GPUs.', q:'whisper' },
      { ring:'Watch', area:'Crypto', name:'Post-Quantum TLS Readiness', ar:'الاستعداد لخوارزميات التشفير المقاومة للحوسبة الكمية.', en:'Preparing TLS infrastructure and key exchange for quantum-safe standards.', q:'TLS' }
    ];
    mount.innerHTML =
      "<div class='cl-hero-banner'><span class='eyebrow'>TECH RADAR</span><h1>" + esc(en ? 'Technology Radar & Live Updates' : 'رادار التقنية وأحدث التطورات') + "</h1>" +
      "<p>" + esc(en ? 'Track emerging AI models, Linux releases, cybersecurity advisories, and developer tools curated by CYBERLID.' : 'رصد مستمر لأحدث تقنيات الذكاء الاصطناعي، إصدارات لينكس، مستجدات الأمن السيبراني وأدوات المطورين.') + "</p></div>" +
      "<div class='cl-grid' style='margin-bottom:32px'>" + RADAR_ITEMS.map(function(r){
        var bCls = r.ring === 'Adopt' ? 'green' : (r.ring === 'Watch' ? 'pink' : '');
        return "<article class='cl-card'><div class='cl-card-head'><span class='cl-badge " + bCls + "'>" + esc(r.ring) + "</span><span style='font-size:12px;color:var(--muted)'>" + esc(r.area) + "</span></div>" +
          "<h3>" + esc(r.name) + "</h3><p style='color:var(--soft);font-size:14px'>" + esc(en ? r.en : r.ar) + "</p>" +
          "<div class='cl-card-foot'><a class='btn sm cyan' href='/search?q=" + encodeURIComponent(r.q) + "'>" + esc(en ? 'Related Coverage' : 'تغطية ذات صلة') + "</a></div></article>";
      }).join('') + "</div>" +
      "<div class='sec-head'><div><span class='eyebrow'>DISPATCHES</span><h2>" + esc(en ? 'Latest Platform Releases & News' : 'أحدث المقالات والتحديثات') + "</h2></div><a class='more' href='/search/label/Tech%20News'>" + esc(en ? 'Tech News Label' : 'تصنيف الأخبار') + "</a></div>" +
      "<div class='post-grid' id='tr-posts'><div class='skel-card'></div><div class='skel-card'></div><div class='skel-card'></div></div>";

    var trGrid = mount.querySelector('#tr-posts');
    CL.fetchFeed('/feeds/posts/summary?alt=json&max-results=9').then(function(j){
      var es = (j && j.feed && j.feed.entry) || [];
      trGrid.innerHTML = '';
      if(!es.length){ trGrid.innerHTML = "<div class='sg-empty' style='grid-column:1/-1'>" + esc(en ? 'No dispatches loaded.' : 'لا توجد أخبار محملة حاليًا.') + "</div>"; return; }
      es.forEach(function(e){ trGrid.appendChild(CL.buildCardFromEntry(e)); });
      CL.dates(trGrid); CL.syncBookmarkButtons();
    });
  }

  /* ---------- Interactive Browser Tools Suite (All 8 Tools — Upgraded) ---------- */
  function renderInteractiveTools(mount){
    var dir = en ? 'ltr' : 'rtl';
    mount.setAttribute('dir', dir);
    var bc = d.querySelector('.breadcrumbs [aria-current="page"]');
    if(bc && !en && /^tools$/i.test((bc.textContent || '').trim())) bc.textContent = 'أدوات المطور';

    var bdi = function(s){ return "<span dir='ltr' style='unicode-bidi:isolate'>" + esc(s) + "</span>"; };
    var cpBtn = function(id, label){
      return "<button class='copy-code tool-out-copy' id='" + id + "' type='button'>" + esc(label || (en ? 'Copy' : 'نسخ')) + "</button>";
    };
    var TOOLS = [
      { id:'password', icon:'i-key', ar:'مولد كلمات المرور', en:'Password Generator' },
      { id:'hash', icon:'i-hash', ar:'مولد Hash', en:'Hash Generator' },
      { id:'json', icon:'i-braces', ar:'منسّق JSON', en:'JSON Formatter' },
      { id:'base64', icon:'i-code', ar:'تشفير Base64', en:'Base64 Codec' },
      { id:'regex', icon:'i-target', ar:'فاحص Regex', en:'Regex Tester' },
      { id:'ip', icon:'i-globe', ar:'فاحص IP والشبكات', en:'IP & CIDR' },
      { id:'linux', icon:'i-terminal', ar:'أوامر لينكس', en:'Linux Commands' },
      { id:'dev', icon:'i-wrench', ar:'أدوات المطورين', en:'Dev Utilities' }
    ];
    var hashId = (location.hash || '').replace(/^#/, '');
    var active = TOOLS.some(function(t){ return t.id === hashId; }) ? hashId : 'password';

    var heroDesc = en
      ? "8 fast, privacy-first browser utilities. All cryptographic and parsing operations run locally using Web Crypto API (only the optional Geo/ASN button in the IP tool contacts an external service)."
      : "8 أدوات متصفح سريعة ومجانية للمطورين ومختصي الأمن. تتم جميع العمليات محليًا داخل متصفحك عبر " + bdi('Web Crypto API') + " دون إرسال بياناتك (باستثناء زر " + bdi('Geo/ASN') + " الاختياري في أداة " + bdi('IP') + ").";

    mount.innerHTML =
      "<div class='cl-hero-banner' dir='" + dir + "'><span class='eyebrow'>INTERACTIVE TOOLS LAB</span><h1>" + esc(en ? 'Browser Security & Developer Tools' : 'مختبر الأدوات التفاعلية للمطورين والأمن') + "</h1>" +
      "<p>" + heroDesc + "</p></div>" +
      "<div class='tool-tabs' id='it-tabs' role='tablist' dir='" + dir + "'>" + TOOLS.map(function(t){
        var lbl = en ? esc(t.en) : t.ar.replace(/([A-Za-z0-9]+)/g, function(m){ return "<span dir='ltr' style='unicode-bidi:isolate'>" + m + "</span>"; });
        return "<button aria-selected='" + (t.id === active ? 'true' : 'false') + "' class='tool-tab" + (t.id === active ? ' on' : '') + "' data-tool='" + t.id + "' role='tab' type='button'><svg aria-hidden='true' class='ic'><use href='#" + t.icon + "'/></svg><span>" + lbl + "</span></button>";
      }).join('') + "</div>" +
      "<div class='tool-panel' id='it-panel' dir='" + dir + "'></div>";

    var panel = mount.querySelector('#it-panel');
    var pwHistory = [];

    function flashCopy(txt, btn){
      copyText(txt, btn, en ? 'Copied ✓' : 'تم النسخ ✓');
      toast(en ? 'Copied to clipboard' : 'تم النسخ إلى الحافظة ✓');
    }

    function drawTool(id){
      active = id;
      try{ history.replaceState(null, '', '#' + id); }catch(e){}
      [].forEach.call(mount.querySelectorAll('#it-tabs .tool-tab'), function(b){
        var on = b.getAttribute('data-tool') === id;
        b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
      });

      if(id === 'password') drawPassword();
      else if(id === 'hash') drawHash();
      else if(id === 'json') drawJson();
      else if(id === 'base64') drawBase64();
      else if(id === 'regex') drawRegex();
      else if(id === 'ip') drawIp();
      else if(id === 'linux') drawLinux();
      else drawDev();
    }

    /* 1. Password Generator (synced passphrase slider + presets + session history) */
    function drawPassword(){
      var WORDS = ['cyber','vault','kernel','matrix','cipher','quantum','beacon','shield','proxy','node','packet','vector','delta','cobalt','linux','orbit','photon','pulse','token','radar','vertex','nova','spark','echo','armor','bridge','cluster','crypto','daemon','fiber','gateway','harbor','horizon','index','logic','module','nebula','optic','portal','prefix','python','router','sandbox','sector','signal','socket','stream','subnet','switch','syntax'];
      panel.innerHTML =
        "<h2>" + esc(en ? 'Cryptographic Password & Passphrase Generator' : 'مولد كلمات المرور والعبارات السرية') + "</h2>" +
        "<div class='tool-out-wrap'><div class='tool-out' id='pw-out' style='font-size:17px;letter-spacing:.6px'></div>" + cpBtn('pw-cp-in') + "</div>" +
        "<div class='meter'><i id='pw-meter'></i></div><div id='pw-info' style='margin-top:8px;font-size:13px;color:var(--soft)'></div>" +
        "<div class='tool-actions'>" +
          "<button class='btn primary' id='pw-gen' type='button'>" + esc(en ? 'Generate New' : 'توليد جديد') + "</button>" +
          "<button class='btn cyan' id='pw-copy' type='button'>" + esc(en ? 'Copy Password' : 'نسخ كلمة المرور') + "</button>" +
          "<button class='btn sm' id='pw-p20' type='button'>" + esc(en ? 'Strong (20)' : 'قوي 20') + "</button>" +
          "<button class='btn sm' id='pw-p32' type='button'>" + esc(en ? 'Ultra (32)' : 'فائق 32') + "</button>" +
          "<button class='btn sm' id='pw-pp6' type='button'>" + esc(en ? '6-Word Phrase' : 'عبارة 6 كلمات') + "</button>" +
        "</div>" +
        "<div class='tool-row' style='margin-top:12px'>" +
          "<div><label class='field-lbl' for='pw-len' id='pw-len-lbl'>" + esc(en ? 'Password length: ' : 'طول كلمة المرور: ') + "<b id='pw-len-v'>20</b></label>" +
          "<input id='pw-len' max='64' min='8' style='width:100%' type='range' value='20'/></div>" +
          "<div style='display:flex;flex-wrap:wrap;gap:12px;align-items:center'>" +
            "<label><input checked='checked' id='pw-up' type='checkbox'/> <span dir='ltr'>A-Z</span></label>" +
            "<label><input checked='checked' id='pw-lo' type='checkbox'/> <span dir='ltr'>a-z</span></label>" +
            "<label><input checked='checked' id='pw-num' type='checkbox'/> <span dir='ltr'>0-9</span></label>" +
            "<label><input checked='checked' id='pw-sym' type='checkbox'/> <span dir='ltr'>!@#$</span></label>" +
            "<label><input id='pw-amb' type='checkbox'/> " + esc(en ? 'Exclude similar (0O1lI)' : 'استبعاد المتشابهة') + "</label>" +
            "<label><input id='pw-phrase' type='checkbox'/> " + esc(en ? 'Passphrase mode' : 'وضع العبارة السرية') + "</label>" +
          "</div>" +
        "</div>" +
        "<div id='pw-hist-wrap' style='margin-top:16px'></div>";

      var slider = panel.querySelector('#pw-len');
      var phraseCb = panel.querySelector('#pw-phrase');
      var lenLbl = panel.querySelector('#pw-len-lbl');

      function rndInt(max){
        var arr = new Uint32Array(1);
        var limit = Math.floor(0x100000000 / max) * max;
        do{ crypto.getRandomValues(arr); }while(arr[0] >= limit);
        return arr[0] % max;
      }
      function syncSliderMode(){
        if(phraseCb.checked){
          slider.min = '4'; slider.max = '12';
          var v = +slider.value;
          if(v < 4 || v > 12) slider.value = '6';
          lenLbl.innerHTML = esc(en ? 'Word count: ' : 'عدد الكلمات: ') + "<b id='pw-len-v'>" + slider.value + "</b>";
        }else{
          slider.min = '8'; slider.max = '64';
          var v2 = +slider.value;
          if(v2 < 8 || v2 > 64) slider.value = '20';
          lenLbl.innerHTML = esc(en ? 'Password length: ' : 'طول كلمة المرور: ') + "<b id='pw-len-v'>" + slider.value + "</b>";
        }
      }
      function renderHist(){
        var hw = panel.querySelector('#pw-hist-wrap');
        if(!pwHistory.length){ hw.innerHTML = ''; return; }
        hw.innerHTML = "<div class='field-lbl' style='margin-bottom:6px'>" + esc(en ? 'Recent generated (session only)' : 'آخر ما تم توليده (في الذاكرة فقط)') + "</div>" +
          "<div class='pw-hist'>" + pwHistory.map(function(h, i){
            return "<div class='pw-hist-item'><span>" + esc(h) + "</span><button class='copy-code pw-hcp' data-i='" + i + "' type='button'>" + esc(en ? 'Copy' : 'نسخ') + "</button></div>";
          }).join('') + "</div>";
      }
      function gen(){
        var phrase = phraseCb.checked;
        var len = +slider.value;
        var lv = panel.querySelector('#pw-len-v');
        if(lv) lv.textContent = String(len);
        var out = '', entropy = 0;
        if(phrase){
          var chosen = [];
          for(var i = 0; i < len; i++) chosen.push(WORDS[rndInt(WORDS.length)]);
          out = chosen.join('-') + '-' + (10 + rndInt(89));
          entropy = Math.round(len * Math.log2(WORDS.length) + Math.log2(90));
        }else{
          var sets = [];
          var noAmb = panel.querySelector('#pw-amb').checked;
          var clean = function(s){ return noAmb ? s.replace(/[0O1lI]/g, '') : s; };
          if(panel.querySelector('#pw-up').checked) sets.push(clean('ABCDEFGHIJKLMNOPQRSTUVWXYZ'));
          if(panel.querySelector('#pw-lo').checked) sets.push(clean('abcdefghijklmnopqrstuvwxyz'));
          if(panel.querySelector('#pw-num').checked) sets.push(clean('0123456789'));
          if(panel.querySelector('#pw-sym').checked) sets.push('!@#$%^&*()-_=+[]{}');
          if(!sets.length) sets.push('abcdefghijklmnopqrstuvwxyz0123456789');
          var pool = sets.join(''), chars = [];
          sets.forEach(function(st){ chars.push(st[rndInt(st.length)]); });
          while(chars.length < len) chars.push(pool[rndInt(pool.length)]);
          for(var j = chars.length - 1; j > 0; j--){ var k = rndInt(j + 1), tmp = chars[j]; chars[j] = chars[k]; chars[k] = tmp; }
          out = chars.join('');
          entropy = Math.round(len * Math.log2(pool.length));
        }
        panel.querySelector('#pw-out').textContent = out;
        if(pwHistory[0] !== out){ pwHistory.unshift(out); if(pwHistory.length > 5) pwHistory.pop(); }
        renderHist();
        var pct = Math.min(100, Math.round((entropy / 128) * 100));
        var bar = panel.querySelector('#pw-meter');
        bar.style.width = pct + '%';
        bar.style.background = entropy >= 80 ? 'var(--green)' : (entropy >= 55 ? 'var(--amber)' : 'var(--red)');
        var tier = entropy >= 80 ? (en ? 'Very Strong' : 'قوية جدًا') : (entropy >= 55 ? (en ? 'Strong' : 'قوية') : (en ? 'Moderate' : 'متوسطة'));
        panel.querySelector('#pw-info').innerHTML = esc(en ? 'Estimated Entropy: ' : 'الإنتروبيا المقدّرة: ') + bdi(entropy + ' bits') + ' — <strong>' + esc(tier) + '</strong>';
      }
      phraseCb.addEventListener('change', function(){ syncSliderMode(); gen(); });
      slider.addEventListener('input', gen);
      panel.querySelector('#pw-gen').addEventListener('click', gen);
      ['pw-up','pw-lo','pw-num','pw-sym','pw-amb'].forEach(function(x){ panel.querySelector('#' + x).addEventListener('change', gen); });
      panel.querySelector('#pw-p20').addEventListener('click', function(){ phraseCb.checked = false; syncSliderMode(); slider.value = '20'; gen(); });
      panel.querySelector('#pw-p32').addEventListener('click', function(){ phraseCb.checked = false; syncSliderMode(); slider.value = '32'; gen(); });
      panel.querySelector('#pw-pp6').addEventListener('click', function(){ phraseCb.checked = true; syncSliderMode(); slider.value = '6'; gen(); });
      panel.querySelector('#pw-copy').addEventListener('click', function(){ flashCopy(panel.querySelector('#pw-out').textContent, this); });
      panel.querySelector('#pw-cp-in').addEventListener('click', function(){ flashCopy(panel.querySelector('#pw-out').textContent, this); });
      panel.querySelector('#pw-hist-wrap').addEventListener('click', function(e){
        var b = e.target.closest('.pw-hcp');
        if(b) flashCopy(pwHistory[+b.getAttribute('data-i')], b);
      });
      syncSliderMode();
      gen();
    }

    /* 2. Hash Generator (drag-drop file zone + copy all + clean dark rows) */
    function drawHash(){
      panel.innerHTML =
        "<h2>" + esc(en ? 'Hash Generator & File Checksum Verifier' : 'مولد التجزئة والتحقق من الملفات') + "</h2>" +
        "<label class='field-lbl' for='hg-in'>" + esc(en ? 'Input text' : 'النص المراد حساب التجزئة له') + "</label>" +
        "<textarea class='cl-textarea' id='hg-in' dir='auto' placeholder='" + esc(en ? 'Enter text or drop a file below...' : 'أدخل النص أو اسحب ملفاً بالأسفل...') + "' style='min-height:105px'>CYBERLID 3.0</textarea>" +
        "<div class='cl-dropzone' id='hg-dz'>" +
          "<div><label class='cl-file-label' for='hg-file'>" + esc(en ? '📁 Choose Local File' : '📁 اختيار ملف محلي') + "</label>" +
          "<input class='cl-file-input' accept='*/*' id='hg-file' type='file'/>" +
          "<span id='hg-fname' style='margin-inline-start:10px;font-size:12.5px;color:var(--muted)'>" + esc(en ? 'Or drag & drop here (max 150 MB)' : 'أو اسحب وأفلت الملف هنا (حتى 150 MB)') + "</span></div>" +
          "<div style='display:flex;gap:10px;align-items:center;flex-wrap:wrap'>" +
            "<label style='display:inline-flex;align-items:center;gap:6px;font-size:13px'><input id='hg-up' type='checkbox'/> " + esc(en ? 'Uppercase' : 'أحرف كبيرة') + "</label>" +
            "<button class='btn sm cyan' id='hg-cp-all' type='button'>" + esc(en ? 'Copy All' : 'نسخ الكل') + "</button>" +
          "</div>" +
        "</div>" +
        "<div style='display:grid;gap:10px;margin-top:12px' id='hg-res'></div>" +
        "<div style='margin-top:14px'><label class='field-lbl' for='hg-cmp'>" + esc(en ? 'Verify against expected hash (optional)' : 'مقارنة مع قيمة') + (en ? '' : ' ' + bdi('Hash') + ' متوقعة (اختياري)') + "</label>" +
        "<input class='cl-input mono' id='hg-cmp' dir='ltr' placeholder='" + esc(en ? 'Paste SHA-256 / MD5 hash to compare...' : 'الصق قيمة SHA-256 أو MD5 للمقارنة...') + "' type='text'/><div id='hg-cmp-msg'></div></div>";

      var latestHashes = {}, latestList = [];
      function toHex(buf){
        return [].slice.call(new Uint8Array(buf)).map(function(b){ return ('0' + b.toString(16)).slice(-2); }).join('');
      }
      function computeBytes(uint8){
        var up = panel.querySelector('#hg-up').checked;
        var md5 = md5Bytes(uint8);
        var algos = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];
        var subtle = window.crypto && window.crypto.subtle;
        var prom = subtle
          ? Promise.all(algos.map(function(a){ return subtle.digest(a, uint8); }))
          : Promise.resolve(null);
        prom.then(function(bufs){
          var rows = [{ name:'MD5', val: md5 }];
          if(bufs){
            algos.forEach(function(a, i){ rows.push({ name:a, val:toHex(bufs[i]) }); });
          }else{
            rows.push({ name:'SHA-256+', val: en ? 'Requires HTTPS or localhost' : 'يتطلب HTTPS أو localhost' });
          }
          latestHashes = {}; latestList = [];
          panel.querySelector('#hg-res').innerHTML = rows.map(function(r){
            var v = up ? r.val.toUpperCase() : r.val;
            latestHashes[r.name] = v.toLowerCase();
            latestList.push(r.name + ': ' + v);
            return "<div class='cl-cmd'><strong style='min-width:78px'>" + esc(r.name) + "</strong><code>" + esc(v) + "</code><button class='copy-code hg-cp' data-v='" + esc(v) + "' type='button'>" + esc(en ? 'Copy' : 'نسخ') + "</button></div>";
          }).join('');
          verifyCompare();
        });
      }
      function verifyCompare(){
        var target = panel.querySelector('#hg-cmp').value.trim().toLowerCase();
        var msg = panel.querySelector('#hg-cmp-msg');
        if(!target){ msg.innerHTML = ''; return; }
        var hit = Object.keys(latestHashes).filter(function(k){ return latestHashes[k] === target; });
        msg.innerHTML = hit.length
          ? "<div class='tool-alert ok'>" + (en ? esc('Exact match: ' + hit[0]) : 'تطابق تام مع ' + bdi(hit[0]) + ' ✓') + "</div>"
          : "<div class='tool-alert err'>" + esc(en ? 'No match against computed hashes.' : 'لا يوجد تطابق مع أي من القيم المحسوبة.') + "</div>";
      }
      function handleFile(f){
        if(!f) return;
        if(f.size > 150 * 1024 * 1024){ toast(en ? 'File too large (max 150 MB)' : 'الملف كبير جداً (الحد 150 MB)'); return; }
        panel.querySelector('#hg-fname').textContent = f.name + ' (' + (f.size / 1024).toFixed(1) + ' KB)';
        f.arrayBuffer().then(function(buf){ computeBytes(new Uint8Array(buf)); toast((en ? 'Hashed file: ' : 'تم حساب الملف محليًا: ') + f.name); });
      }
      function runText(){ computeBytes(new TextEncoder().encode(panel.querySelector('#hg-in').value)); }
      var dz = panel.querySelector('#hg-dz');
      dz.addEventListener('dragover', function(e){ e.preventDefault(); dz.classList.add('drag'); });
      dz.addEventListener('dragleave', function(){ dz.classList.remove('drag'); });
      dz.addEventListener('drop', function(e){ e.preventDefault(); dz.classList.remove('drag'); handleFile(e.dataTransfer.files && e.dataTransfer.files[0]); });
      panel.querySelector('#hg-in').addEventListener('input', runText);
      panel.querySelector('#hg-up').addEventListener('change', runText);
      panel.querySelector('#hg-cmp').addEventListener('input', verifyCompare);
      panel.querySelector('#hg-file').addEventListener('change', function(e){ handleFile(e.target.files && e.target.files[0]); });
      panel.querySelector('#hg-cp-all').addEventListener('click', function(){ flashCopy(latestList.join('\n'), this); });
      panel.querySelector('#hg-res').addEventListener('click', function(e){
        var b = e.target.closest('.hg-cp'); if(b) flashCopy(b.getAttribute('data-v'), b);
      });
      runText();
    }

    /* 3. JSON Formatter (live stats + Escape/Unescape + revokeObjectURL fix) */
    function drawJson(){
      var SAMPLE = '{"platform":"CYBERLID","version":3,"topics":["AI","Cybersecurity","Linux"],"bilingual":true,"meta":{"author":"cyberlid","year":2026}}';
      panel.innerHTML =
        "<h2>" + (en ? esc('JSON Formatter, Minifier & Validator') : 'منسّق وفاحص ' + bdi('JSON')) + "</h2>" +
        "<div class='tool-actions'>" +
          "<button class='btn primary' id='js-fmt' type='button'>" + esc(en ? 'Format (2 Spaces)' : 'تنسيق جميل') + "</button>" +
          "<button class='btn' id='js-min' type='button'>" + (en ? 'Minify' : 'ضغط ' + bdi('Minify')) + "</button>" +
          "<button class='btn' id='js-sort' type='button'>" + esc(en ? 'Sort Keys' : 'ترتيب المفاتيح') + "</button>" +
          "<button class='btn' id='js-esc' type='button'>" + esc(en ? 'Escape' : 'تهريب النص') + "</button>" +
          "<button class='btn' id='js-unesc' type='button'>" + esc(en ? 'Unescape' : 'فك التهريب') + "</button>" +
          "<button class='btn cyan' id='js-cp' type='button'>" + esc(en ? 'Copy' : 'نسخ') + "</button>" +
          "<button class='btn' id='js-dl' type='button'>" + (en ? 'Download .json' : 'تنزيل ' + bdi('.json')) + "</button>" +
          "<button class='btn' id='js-smp' type='button'>" + esc(en ? 'Sample' : 'عينة') + "</button>" +
          "<button class='btn ghost' id='js-clr' type='button'>" + esc(en ? 'Clear' : 'مسح') + "</button>" +
        "</div>" +
        "<textarea class='cl-textarea' id='js-io' aria-label='JSON input' dir='ltr' style='min-height:240px'>" + esc(SAMPLE) + "</textarea>" +
        "<div class='cl-stat-row' id='js-stats'></div>" +
        "<div id='js-msg'></div>";

      var io = panel.querySelector('#js-io'), msg = panel.querySelector('#js-msg'), stEl = panel.querySelector('#js-stats');
      function countKeys(o){
        if(Array.isArray(o)) return o.reduce(function(s, x){ return s + countKeys(x); }, 0);
        if(o && typeof o === 'object'){
          var ks = Object.keys(o);
          return ks.length + ks.reduce(function(s, k){ return s + countKeys(o[k]); }, 0);
        }
        return 0;
      }
      function sortObj(o){
        if(Array.isArray(o)) return o.map(sortObj);
        if(o && typeof o === 'object'){
          var res = {}; Object.keys(o).sort().forEach(function(k){ res[k] = sortObj(o[k]); });
          return res;
        }
        return o;
      }
      function updateStats(parsed){
        var bytes = new Blob([io.value]).size;
        var lines = io.value ? io.value.split('\n').length : 0;
        var kc = parsed !== undefined ? countKeys(parsed) : '—';
        stEl.innerHTML =
          "<span class='cl-chip'>" + esc(en ? 'Size: ' : 'الحجم: ') + bdi(bytes + ' B') + "</span>" +
          "<span class='cl-chip'>" + esc(en ? 'Lines: ' : 'الأسطر: ') + bdi(lines) + "</span>" +
          "<span class='cl-chip'>" + esc(en ? 'Keys: ' : 'المفاتيح: ') + bdi(kc) + "</span>";
      }
      function run(mode){
        try{
          var parsed = JSON.parse(io.value);
          if(mode === 'sort') parsed = sortObj(parsed);
          io.value = mode === 'min' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
          updateStats(parsed);
          msg.innerHTML = "<div class='tool-alert ok'>" + (en ? esc('Valid JSON ✓') : bdi('JSON') + ' سليم تماماً ✓') + "</div>";
        }catch(err){
          updateStats(undefined);
          msg.innerHTML = "<div class='tool-alert err'>" + esc((en ? 'Syntax Error: ' : 'خطأ في الصياغة: ') + err.message) + "</div>";
        }
      }
      panel.querySelector('#js-fmt').addEventListener('click', function(){ run('fmt'); });
      panel.querySelector('#js-min').addEventListener('click', function(){ run('min'); });
      panel.querySelector('#js-sort').addEventListener('click', function(){ run('sort'); });
      panel.querySelector('#js-esc').addEventListener('click', function(){ io.value = JSON.stringify(io.value); updateStats(undefined); });
      panel.querySelector('#js-unesc').addEventListener('click', function(){
        try{ io.value = JSON.parse(io.value); run('fmt'); }catch(e){ msg.innerHTML = "<div class='tool-alert err'>" + esc(en ? 'Input is not a JSON-escaped string.' : 'النص ليس سلسلة مهربة بصيغة JSON.') + "</div>"; }
      });
      panel.querySelector('#js-cp').addEventListener('click', function(){ flashCopy(io.value, this); });
      panel.querySelector('#js-dl').addEventListener('click', function(){
        var blob = new Blob([io.value], { type:'application/json' });
        var url = URL.createObjectURL(blob);
        var a = d.createElement('a'); a.href = url; a.download = 'formatted.json'; a.click();
        setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
      });
      panel.querySelector('#js-smp').addEventListener('click', function(){ io.value = SAMPLE; run('fmt'); });
      panel.querySelector('#js-clr').addEventListener('click', function(){ io.value = ''; msg.innerHTML = ''; updateStats(undefined); });
      run('fmt');
    }

    /* 4. Base64 Encoder / Decoder (auto-dir Arabic, swap, file Data URI, live toggle) */
    function drawBase64(){
      panel.innerHTML =
        "<h2>" + (en ? esc('UTF-8 Base64 Encoder & Decoder') : 'ترميز وفك ' + bdi('Base64') + ' (يدعم العربية)') + "</h2>" +
        "<div class='tool-row'>" +
          "<div><label class='field-lbl' for='b64-in'>" + esc(en ? 'Plain Text' : 'النص الأصلي') + "</label>" +
          "<textarea class='cl-textarea auto-dir' id='b64-in' dir='auto'>CYBERLID — الأمن السيبراني والذكاء الاصطناعي</textarea></div>" +
          "<div><label class='field-lbl' for='b64-out'>" + (en ? 'Base64 Output' : 'نتيجة ' + bdi('Base64')) + "</label>" +
          "<textarea class='cl-textarea' id='b64-out' dir='ltr'></textarea></div>" +
        "</div>" +
        "<div class='tool-actions'>" +
          "<button class='btn primary' id='b64-enc' type='button'>" + esc(en ? 'Encode →' : 'ترميز ←') + "</button>" +
          "<button class='btn cyan' id='b64-dec' type='button'>" + esc(en ? '← Decode' : '→ فك الترميز') + "</button>" +
          "<button class='btn' id='b64-cp-out' type='button'>" + esc(en ? 'Copy Output' : 'نسخ النتيجة') + "</button>" +
          "<button class='btn' id='b64-cp-in' type='button'>" + esc(en ? 'Copy Text' : 'نسخ النص') + "</button>" +
          "<label class='cl-file-label' for='b64-file'>" + esc(en ? '📎 File → Data URI' : '📎 ملف ← Data URI') + "</label>" +
          "<input class='cl-file-input' id='b64-file' type='file'/>" +
          "<label style='display:inline-flex;align-items:center;gap:6px;font-size:13px'><input id='b64-url' type='checkbox'/> " + (en ? 'URL-Safe (-_)' : 'آمن للروابط ' + bdi('URL-Safe')) + "</label>" +
          "<label style='display:inline-flex;align-items:center;gap:6px;font-size:13px'><input checked='checked' id='b64-live' type='checkbox'/> " + esc(en ? 'Live encode' : 'ترميز تلقائي') + "</label>" +
          "<button class='btn ghost' id='b64-clr' type='button'>" + esc(en ? 'Clear' : 'مسح') + "</button>" +
        "</div>" +
        "<div id='b64-msg'></div>";

      var inp = panel.querySelector('#b64-in'), out = panel.querySelector('#b64-out'), msg = panel.querySelector('#b64-msg');
      function encode(){
        try{
          var bytes = new TextEncoder().encode(inp.value);
          var bin = ''; bytes.forEach(function(b){ bin += String.fromCharCode(b); });
          var b64 = btoa(bin);
          if(panel.querySelector('#b64-url').checked) b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
          out.value = b64;
          msg.innerHTML = "<div class='tool-alert ok'>" + esc(en ? 'Encoded successfully ✓' : 'تم الترميز بنجاح ✓') + " (" + bdi(b64.length + ' chars') + ")</div>";
        }catch(e){ msg.innerHTML = "<div class='tool-alert err'>" + esc(e.message) + "</div>"; }
      }
      function decode(){
        try{
          var raw = out.value.trim().replace(/^data:[^;]+;base64,/, '').replace(/-/g, '+').replace(/_/g, '/');
          while(raw.length % 4) raw += '=';
          var bin = atob(raw), bytes = new Uint8Array(bin.length);
          for(var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          inp.value = new TextDecoder().decode(bytes);
          msg.innerHTML = "<div class='tool-alert ok'>" + esc(en ? 'Decoded UTF-8 text successfully ✓' : 'تم فك الترميز بنجاح ✓') + "</div>";
        }catch(e){ msg.innerHTML = "<div class='tool-alert err'>" + esc(en ? 'Invalid Base64 input.' : 'نص Base64 غير صالح.') + "</div>"; }
      }
      inp.addEventListener('input', function(){ if(panel.querySelector('#b64-live').checked) encode(); });
      panel.querySelector('#b64-url').addEventListener('change', encode);
      panel.querySelector('#b64-enc').addEventListener('click', encode);
      panel.querySelector('#b64-dec').addEventListener('click', decode);
      panel.querySelector('#b64-cp-out').addEventListener('click', function(){ flashCopy(out.value, this); });
      panel.querySelector('#b64-cp-in').addEventListener('click', function(){ flashCopy(inp.value, this); });
      panel.querySelector('#b64-clr').addEventListener('click', function(){ inp.value = ''; out.value = ''; msg.innerHTML = ''; });
      panel.querySelector('#b64-file').addEventListener('change', function(e){
        var f = e.target.files && e.target.files[0]; if(!f) return;
        if(f.size > 5 * 1024 * 1024){ toast(en ? 'Max 5 MB for Data URI' : 'الحد الأقصى 5 MB لتحويل Data URI'); return; }
        var rd = new FileReader();
        rd.onload = function(){ out.value = String(rd.result || ''); msg.innerHTML = "<div class='tool-alert ok'>" + esc((en ? 'Converted file: ' : 'تم تحويل الملف: ') + f.name) + "</div>"; };
        rd.readAsDataURL(f);
      });
      encode();
    }

    /* 5. Regex Tester (proper grid ratio + capture groups + 8 presets + copy matches) */
    function drawRegex(){
      var PRESETS = [
        { name:'IPv4', pat:'\\b(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\b', flags:'g', sample:'Server 192.168.1.10 connected to DNS 8.8.8.8 (invalid: 999.1.2.3)' },
        { name:'Email', pat:'([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})', flags:'g', sample:'Contact sec@cyberlid.cv or admin@example.org for reports.' },
        { name:'URL', pat:'https?://[\\w.-]+(?:/[^\\s]*)?', flags:'gi', sample:'Visit https://www.cyberlid.cv/p/tools.html and http://example.org/docs' },
        { name:'CVE ID', pat:'CVE-\\d{4}-\\d{4,7}', flags:'gi', sample:'Patched CVE-2025-12345 and monitoring CVE-2026-0412.' },
        { name:'SHA-256', pat:'\\b[a-fA-F0-9]{64}\\b', flags:'g', sample:'sha256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' },
        { name:'JWT', pat:'eyJ[A-Za-z0-9_-]+\\.eyJ[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]*', flags:'g', sample:'Token: eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJjeWJlcmxpZCJ9.sig123' },
        { name:'Arabic', pat:'[\\u0600-\\u06FF]+', flags:'g', sample:'مرحبا بك في منصة CYBERLID للأمن السيبراني' }
      ];
      panel.innerHTML =
        "<h2>" + (en ? esc('Regular Expression Tester') : 'فاحص التعابير النمطية ' + bdi('Regex')) + "</h2>" +
        "<div class='cl-filter-row' id='rx-presets'>" + PRESETS.map(function(p, i){ return "<button class='tab-pill" + (i === 0 ? ' on' : '') + "' data-p='" + i + "' type='button'>" + esc(p.name) + "</button>"; }).join('') + "</div>" +
        "<div class='regex-grid'>" +
          "<div><label class='field-lbl' for='rx-pat'>" + esc(en ? 'Pattern' : 'التعبير النمطي') + "</label><input class='cl-input mono' id='rx-pat' dir='ltr' type='text' value='" + esc(PRESETS[0].pat) + "'/></div>" +
          "<div><label class='field-lbl' for='rx-flg'>" + (en ? esc('Flags') : 'الأعلام ' + bdi('Flags')) + "</label><input class='cl-input mono' id='rx-flg' dir='ltr' type='text' value='g'/></div>" +
        "</div>" +
        "<label class='field-lbl' for='rx-txt' style='margin-top:12px'>" + esc(en ? 'Test String' : 'النص التجريبي') + "</label>" +
        "<textarea class='cl-textarea' id='rx-txt' dir='auto' style='min-height:110px'>" + esc(PRESETS[0].sample) + "</textarea>" +
        "<div class='tool-card-head' style='margin-top:12px'><label class='field-lbl' style='margin:0'>" + esc(en ? 'Highlighted Matches' : 'التطابقات المميّزة') + "</label>" +
        "<button class='btn sm cyan' id='rx-cp-all' type='button'>" + esc(en ? 'Copy Matches' : 'نسخ التطابقات') + "</button></div>" +
        "<div class='regex-hl' id='rx-hl' style='margin-top:6px'></div>" +
        "<div id='rx-msg' style='margin-top:10px'></div>" +
        "<div class='rx-match-list' id='rx-list'></div>";

      var patEl = panel.querySelector('#rx-pat'), flgEl = panel.querySelector('#rx-flg'), txtEl = panel.querySelector('#rx-txt'), hlEl = panel.querySelector('#rx-hl'), msgEl = panel.querySelector('#rx-msg'), listEl = panel.querySelector('#rx-list');
      var lastMatches = [];
      function run(){
        lastMatches = [];
        try{
          var f = flgEl.value.replace(/[^gimsuyd]/g, '');
          var re = new RegExp(patEl.value, f);
          var text = txtEl.value, out = '', count = 0, lastIdx = 0;
          if(!patEl.value){ hlEl.textContent = text; msgEl.innerHTML = ''; listEl.innerHTML = ''; return; }
          var rows = [];
          if(f.indexOf('g') === -1){
            var m = re.exec(text);
            if(m){
              count = 1; lastMatches.push(m[0]);
              rows.push({ idx: m.index, full: m[0], groups: m.slice(1) });
              out = esc(text.slice(0, m.index)) + '<mark>' + esc(m[0]) + '</mark>' + esc(text.slice(m.index + m[0].length));
            }else{ out = esc(text); }
          }else{
            var m2;
            while((m2 = re.exec(text)) !== null && count < 200){
              out += esc(text.slice(lastIdx, m2.index)) + '<mark>' + esc(m2[0]) + '</mark>';
              lastIdx = m2.index + m2[0].length;
              lastMatches.push(m2[0]);
              rows.push({ idx: m2.index, full: m2[0], groups: m2.slice(1) });
              count++;
              if(m2[0].length === 0) re.lastIndex++;
            }
            out += esc(text.slice(lastIdx));
          }
          hlEl.innerHTML = out;
          msgEl.innerHTML = "<div class='tool-alert ok'>" + esc((en ? 'Matches found: ' : 'عدد التطابقات: ') + count) + "</div>";
          listEl.innerHTML = rows.slice(0, 25).map(function(r, i){
            var grp = r.groups.filter(function(g){ return g !== undefined; }).map(function(g, gi){ return '<b>$' + (gi + 1) + ':</b> ' + esc(g); }).join(' · ');
            return "<div class='rx-match-item'><span class='cl-badge'>#" + (i + 1) + " @" + r.idx + "</span><code>" + esc(r.full) + "</code>" + (grp ? "<span style='color:var(--muted)'>" + grp + "</span>" : '') + "</div>";
          }).join('');
        }catch(err){
          hlEl.textContent = txtEl.value; listEl.innerHTML = '';
          msgEl.innerHTML = "<div class='tool-alert err'>" + esc(err.message) + "</div>";
        }
      }
      panel.querySelector('#rx-presets').addEventListener('click', function(e){
        var b = e.target.closest('button[data-p]'); if(!b) return;
        [].forEach.call(panel.querySelectorAll('#rx-presets button'), function(x){ x.classList.toggle('on', x === b); });
        var p = PRESETS[+b.getAttribute('data-p')];
        patEl.value = p.pat; flgEl.value = p.flags; txtEl.value = p.sample; run();
      });
      panel.querySelector('#rx-cp-all').addEventListener('click', function(){ flashCopy(lastMatches.join('\n'), this); });
      [patEl, flgEl, txtEl].forEach(function(el){ el.addEventListener('input', run); });
      run();
    }

    /* 6. IP Information & Subnet Calculator (CIDR presets + wildcard + binary + timeout) */
    function drawIp(){
      panel.innerHTML =
        "<h2>" + (en ? esc('IP Analyzer, Subnet Calculator & Geo/ASN Lookup') : 'فاحص ' + bdi('IP') + ' وحاسبة الشبكات الفرعية ' + bdi('CIDR')) + "</h2>" +
        "<div class='cl-filter-row' id='ip-cidrs'>" + ['/8','/16','/24','/26','/28','/30','/32'].map(function(c){ return "<button class='tab-pill' data-c='" + c + "' type='button' dir='ltr'>" + c + "</button>"; }).join('') + "</div>" +
        "<div class='tool-row'>" +
          "<div><label class='field-lbl' for='ip-in'>" + (en ? esc('IPv4 / CIDR or IPv6') : 'أدخل عنوان ' + bdi('IPv4 / CIDR') + ' أو ' + bdi('IPv6')) + "</label>" +
          "<input class='cl-input mono' id='ip-in' dir='ltr' placeholder='192.168.10.25/24 or 1.1.1.1' type='text' value='192.168.10.25/24'/></div>" +
          "<div style='display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap'>" +
            "<button class='btn primary' id='ip-calc' type='button'>" + esc(en ? 'Analyze Locally' : 'تحليل محلي') + "</button>" +
            "<button class='btn cyan' id='ip-pub' type='button'>" + (en ? esc('Public Geo/ASN') : 'استعلام عام ' + bdi('Geo/ASN')) + "</button>" +
            "<button class='btn' id='ip-cp' type='button'>" + esc(en ? 'Copy Summary' : 'نسخ الملخص') + "</button>" +
          "</div>" +
        "</div>" +
        "<div id='ip-local' style='margin-top:14px'></div><div id='ip-remote' style='margin-top:12px'></div>";

      var lastSummary = '';
      function ipToInt(ip){
        var pts = ip.split('.');
        if(pts.length !== 4) return null;
        var num = 0;
        for(var i = 0; i < 4; i++){
          if(!/^\d+$/.test(pts[i])) return null;
          var n = +pts[i];
          if(n < 0 || n > 255) return null;
          num = (num << 8) | n;
        }
        return num >>> 0;
      }
      function intToIp(n){ return [(n>>>24)&255, (n>>>16)&255, (n>>>8)&255, n&255].join('.'); }
      function intToBin(n){ return [(n>>>24)&255, (n>>>16)&255, (n>>>8)&255, n&255].map(function(x){ return ('00000000' + x.toString(2)).slice(-8); }).join('.'); }
      function classifyV4(ip){
        var n = ipToInt(ip);
        if((n >>> 24) === 10 || ((n >>> 20) === ((172<<4)|1)) || ((n >>> 16) === ((192<<8)|168))) return 'Private (RFC 1918)';
        if((n >>> 24) === 127) return 'Loopback (127.0.0.0/8)';
        if((n >>> 22) === ((100<<2)|1)) return 'CGNAT (RFC 6598)';
        if((n >>> 16) === ((169<<8)|254)) return 'Link-Local (APIPA)';
        if((n >>> 28) === 14) return 'Multicast (Class D)';
        return 'Public Routable IPv4';
      }
      function analyzeLocal(){
        var raw = panel.querySelector('#ip-in').value.trim();
        var box = panel.querySelector('#ip-local');
        if(raw.indexOf(':') !== -1){
          var validV6 = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/.test(raw.split('/')[0]);
          lastSummary = raw;
          box.innerHTML = validV6
            ? "<div class='tool-alert ok'>Valid IPv6 format · " + esc(/^fe80:/i.test(raw) ? 'Link-Local' : (/^fc|^fd/i.test(raw) ? 'Unique Local (ULA)' : (/^::1$/.test(raw) ? 'Loopback' : 'Global / Unicast'))) + "</div>"
            : "<div class='tool-alert err'>" + esc(en ? 'Invalid IPv6 address.' : 'عنوان IPv6 غير صالح.') + "</div>";
          return null;
        }
        var parts = raw.split('/'), ip = parts[0], cidr = parts[1] !== undefined ? +parts[1] : 24;
        var ipInt = ipToInt(ip);
        if(ipInt === null || isNaN(cidr) || cidr < 0 || cidr > 32){
          box.innerHTML = "<div class='tool-alert err'>" + esc(en ? 'Enter a valid IPv4 address or CIDR (e.g. 10.0.0.5/24).' : 'أدخل عنوان IPv4 صحيحًا أو مع قناع CIDR مثل 10.0.0.5/24.') + "</div>";
          return null;
        }
        var mask = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
        var wild = (~mask) >>> 0;
        var net = (ipInt & mask) >>> 0;
        var bcast = (net | wild) >>> 0;
        var hosts = cidr >= 31 ? (cidr === 32 ? 1 : 2) : Math.pow(2, 32 - cidr) - 2;
        var firstH = cidr >= 31 ? net : (net + 1) >>> 0;
        var lastH = cidr >= 31 ? bcast : (bcast - 1) >>> 0;
        lastSummary = 'IP: ' + ip + '/' + cidr + '\nScope: ' + classifyV4(ip) + '\nNetwork: ' + intToIp(net) + '/' + cidr + '\nNetmask: ' + intToIp(mask) + '\nWildcard: ' + intToIp(wild) + '\nBroadcast: ' + intToIp(bcast) + '\nRange: ' + intToIp(firstH) + ' - ' + intToIp(lastH) + '\nUsable Hosts: ' + hosts.toLocaleString();
        box.innerHTML = "<div class='cl-grid-2'>" +
          "<div class='tool-out'><b>Scope:</b> " + esc(classifyV4(ip)) + "\n<b>Network:</b> " + esc(intToIp(net) + '/' + cidr) + "\n<b>Netmask:</b> " + esc(intToIp(mask)) + "\n<b>Wildcard:</b> " + esc(intToIp(wild)) + "</div>" +
          "<div class='tool-out'><b>Broadcast:</b> " + esc(intToIp(bcast)) + "\n<b>Host Range:</b> " + esc(intToIp(firstH) + ' - ' + intToIp(lastH)) + "\n<b>Usable Hosts:</b> " + esc(hosts.toLocaleString()) + "\n<b>Binary Mask:</b> " + esc(intToBin(mask)) + "</div></div>";
        return ip;
      }
      panel.querySelector('#ip-cidrs').addEventListener('click', function(e){
        var b = e.target.closest('button[data-c]'); if(!b) return;
        var inp = panel.querySelector('#ip-in');
        var baseIp = (inp.value.trim().split('/')[0] || '192.168.10.25');
        inp.value = baseIp + b.getAttribute('data-c');
        analyzeLocal();
      });
      panel.querySelector('#ip-in').addEventListener('keydown', function(e){ if(e.key === 'Enter') analyzeLocal(); });
      panel.querySelector('#ip-calc').addEventListener('click', analyzeLocal);
      panel.querySelector('#ip-cp').addEventListener('click', function(){ flashCopy(lastSummary, this); });
      panel.querySelector('#ip-pub').addEventListener('click', function(){
        var ip = analyzeLocal() || '';
        var rem = panel.querySelector('#ip-remote');
        if(ip && classifyV4(ip) !== 'Public Routable IPv4'){
          rem.innerHTML = "<div class='tool-alert ok'>" + esc(en ? 'Private/reserved IP — external lookup skipped. Enter a public IP to query.' : 'العنوان خاص/محجوز — تم تخطي الاستعلام الخارجي. أدخل عنوانًا عامًا.') + "</div>";
          return;
        }
        rem.innerHTML = "<div class='sg-state'>" + esc(en ? 'Querying public IP endpoint…' : 'جارٍ الاستعلام من المزود العام…') + "</div>";
        var ctrl = window.AbortController ? new AbortController() : null;
        var tm = ctrl ? setTimeout(function(){ ctrl.abort(); }, 8000) : null;
        fetch('https://ipwho.is/' + encodeURIComponent(ip), ctrl ? { signal: ctrl.signal } : {}).then(function(r){ return r.json(); }).then(function(d){
          if(tm) clearTimeout(tm);
          if(!d || d.success === false){ rem.innerHTML = "<div class='tool-alert err'>" + esc((d && d.message) || 'Lookup unavailable.') + "</div>"; return; }
          rem.innerHTML = "<div class='tool-out'><b>IP:</b> " + esc(d.ip) + " · <b>Country:</b> " + esc(d.country + ' (' + d.country_code + ')') +
            "\n<b>City / Region:</b> " + esc((d.city || '') + ', ' + (d.region || '')) + "\n<b>ASN / ISP:</b> " + esc((d.connection && (d.connection.asn + ' · ' + d.connection.isp)) || '-') + "</div>";
        }).catch(function(){
          if(tm) clearTimeout(tm);
          rem.innerHTML = "<div class='tool-alert err'>" + esc(en ? 'Public lookup timed out or blocked. Local CIDR analyzer works offline.' : 'انتهت مهلة الاستعلام الخارجي أو تم حجبه. التحليل المحلي يعمل بدون إنترنت.') + "</div>";
        });
      });
      analyzeLocal();
    }

    /* 7. Linux Commands Library (live count + BiDi isolation + crisp #0f172a pills) */
    function drawLinux(){
      var cats = [
        { k:'all', ar:'الكل', en:'All' }, { k:'files', ar:'الملفات والأقراص', en:'Files & Disk' },
        { k:'text', ar:'النصوص والسجلات', en:'Text & Logs' }, { k:'perm', ar:'الصلاحيات', en:'Permissions' },
        { k:'net', ar:'الشبكات', en:'Networking' }, { k:'sec', ar:'الأمن والفحص', en:'Security' },
        { k:'sys', ar:'النظام والخدمات', en:'System' }, { k:'dev', ar:'التطوير و Git', en:'Dev & Containers' }
      ];
      var cat = 'all', q = '';
      var isoEn = function(txt){
        return esc(txt).replace(/([A-Za-z][A-Za-z0-9._/\-]*)/g, "<span dir='ltr' style='unicode-bidi:isolate'>$1</span>");
      };
      panel.innerHTML =
        "<div class='tool-card-head'><h2>" + esc(en ? 'Linux Commands Library' : 'مكتبة أوامر لينكس التفاعلية') + "</h2><span class='cl-badge' id='lx-count'></span></div>" +
        "<div class='cl-toolbar' style='margin-top:8px'><input class='cl-input' id='lx-q' dir='" + dir + "' placeholder='" + esc(en ? 'Filter commands (ss, chmod, nmap, grep, tar)...' : 'ابحث عن أمر أو وظيفة مثل nmap أو chmod أو tar...') + "' type='search'/></div>" +
        "<div class='cl-filter-row' id='lx-cats'>" + cats.map(function(c){
          var lbl = en ? esc(c.en) : isoEn(c.ar);
          return "<button class='tab-pill" + (c.k === 'all' ? ' on' : '') + "' data-k='" + c.k + "' type='button'>" + lbl + "</button>";
        }).join('') + "</div>" +
        "<div class='cl-grid-2' id='lx-grid'></div>";
      var g = panel.querySelector('#lx-grid'), cntEl = panel.querySelector('#lx-count');
      function render(){
        var ql = q.toLowerCase();
        var list = LINUX_CMDS.filter(function(c){
          if(cat !== 'all' && c.cat !== cat) return false;
          return !ql || (c.cmd + ' ' + c.ar + ' ' + c.en).toLowerCase().indexOf(ql) !== -1;
        });
        cntEl.textContent = en ? (list.length + ' / ' + LINUX_CMDS.length + ' cmds') : (list.length + ' من ' + LINUX_CMDS.length + ' أمر');
        g.innerHTML = list.length ? list.map(function(c){
          return "<div class='cl-card' style='padding:15px'><p style='font-size:13.5px;color:var(--soft)'>" + (en ? esc(c.en) : isoEn(c.ar)) + "</p>" +
            "<div class='cl-cmd'><code>" + esc(c.cmd) + "</code><button class='copy-code lx-cp' data-c='" + esc(c.cmd) + "' type='button'>" + esc(en ? 'Copy' : 'نسخ') + "</button></div></div>";
        }).join('') : "<div class='sg-empty' style='grid-column:1/-1'>" + esc(en ? 'No commands match.' : 'لا توجد أوامر مطابقة.') + "</div>";
      }
      panel.querySelector('#lx-q').addEventListener('input', function(e){ q = e.target.value.trim(); render(); });
      panel.querySelector('#lx-cats').addEventListener('click', function(e){
        var b = e.target.closest('button[data-k]'); if(!b) return;
        cat = b.getAttribute('data-k');
        [].forEach.call(panel.querySelectorAll('#lx-cats button'), function(x){ x.classList.toggle('on', x === b); });
        render();
      });
      g.addEventListener('click', function(e){ var b = e.target.closest('.lx-cp'); if(b) flashCopy(b.getAttribute('data-c'), b); });
      render();
    }

    /* 8. Developer Utilities (Copy on ALL 4 + JWT exp check + query parser + Arabic-safe slug + camelCase) */
    function drawDev(){
      panel.innerHTML =
        "<h2>" + esc(en ? 'Developer Utilities Workbench' : 'حقيبة أدوات المطورين') + "</h2>" +
        "<div class='cl-grid-2'>" +
          /* URL Tool */
          "<div class='cl-card'><h3>" + (en ? esc('URL Encoder / Decoder') : 'ترميز وفك الروابط ' + bdi('URL')) + "</h3>" +
          "<textarea class='cl-textarea' id='dv-url' dir='ltr' style='min-height:85px'>https://www.cyberlid.cv/search?q=الأمن السيبراني&lang=ar</textarea>" +
          "<div class='tool-actions'>" +
            "<button class='btn sm primary' id='dv-ue' type='button'>" + esc(en ? 'Encode' : 'ترميز') + "</button>" +
            "<button class='btn sm cyan' id='dv-ud' type='button'>" + esc(en ? 'Decode' : 'فك الترميز') + "</button>" +
            "<button class='btn sm' id='dv-ucp' type='button'>" + esc(en ? 'Copy' : 'نسخ') + "</button>" +
            "<button class='btn sm ghost' id='dv-uclr' type='button'>" + esc(en ? 'Clear' : 'مسح') + "</button>" +
          "</div><div class='dv-kv' id='dv-uqp'></div></div>" +
          /* Epoch Tool */
          "<div class='cl-card'><h3>" + (en ? esc('Unix Timestamp Converter') : 'محوّل الطابع الزمني ' + bdi('Epoch')) + "</h3>" +
          "<input class='cl-input mono' id='dv-ts' dir='ltr' type='text'/>" +
          "<div class='tool-actions'>" +
            "<button class='btn sm primary' id='dv-ts-now' type='button'>" + esc(en ? 'Now (s)' : 'الآن (ثانية)') + "</button>" +
            "<button class='btn sm' id='dv-ts-ms' type='button'>" + esc(en ? 'Now (ms)' : 'الآن (ms)') + "</button>" +
            "<button class='btn sm cyan' id='dv-ts-go' type='button'>" + esc(en ? 'Convert' : 'تحويل') + "</button>" +
          "</div><div class='tool-out-wrap'><div class='tool-out' id='dv-ts-out'></div>" + cpBtn('dv-ts-cp') + "</div></div>" +
          /* JWT Tool */
          "<div class='cl-card'><h3>" + (en ? esc('JWT Payload Inspector') : 'فاحص رموز ' + bdi('JWT') + ' محلياً') + "</h3>" +
          "<textarea class='cl-textarea' id='dv-jwt' dir='ltr' placeholder='" + esc(en ? 'Paste JWT (header.payload.signature)' : 'الصق رمز JWT (header.payload.sig)') + "' style='min-height:85px'>eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjeWJlcmxpZCIsInJvbGUiOiJyZWFkZXIiLCJpYXQiOjE3OTgwMzAwMDAsImV4cCI6MTk5ODAzMDAwMH0.sig</textarea>" +
          "<div id='dv-jwt-badge' style='margin-top:6px'></div>" +
          "<div class='tool-out-wrap'><div class='tool-out' id='dv-jwt-out'></div>" + cpBtn('dv-jwt-cp') + "</div>" +
          "<p class='tool-note'>" + esc(en ? 'Client-side decode only — cryptographic signature is NOT verified.' : 'فك محلي للقراءة فقط — لا يتم التحقق من صحة التوقيع المشفّر.') + "</p></div>" +
          /* UUID & Case Tool */
          "<div class='cl-card'><h3>" + (en ? esc('UUID v4 & Text Case Helper') : 'مولّد ' + bdi('UUID v4') + ' وتحويل النصوص') + "</h3>" +
          "<input class='cl-input' id='dv-txt' dir='auto' value='Cyberlid Security Platform 3.0'/>" +
          "<div class='tool-actions'>" +
            "<button class='btn sm primary' id='dv-uuid' type='button'>" + (en ? 'New UUID' : bdi('UUID') + ' جديد') + "</button>" +
            "<button class='btn sm' id='dv-uuid5' type='button'>" + esc(en ? '5 UUIDs' : '5 معرفات') + "</button>" +
            "<button class='btn sm' id='dv-slug' type='button'>slug-case</button>" +
            "<button class='btn sm' id='dv-snake' type='button'>snake_case</button>" +
            "<button class='btn sm' id='dv-camel' type='button'>camelCase</button>" +
            "<button class='btn sm' id='dv-upper' type='button'>UPPER</button>" +
            "<button class='btn sm' id='dv-lower' type='button'>lower</button>" +
          "</div><div class='tool-out-wrap'><div class='tool-out' id='dv-txt-out'></div>" + cpBtn('dv-txt-cp') + "</div></div>" +
        "</div>";

      var uEl = panel.querySelector('#dv-url'), uQp = panel.querySelector('#dv-uqp');
      function parseParams(){
        try{
          var u = new URL(uEl.value.trim());
          var entries = []; u.searchParams.forEach(function(v, k){ entries.push([k, v]); });
          uQp.innerHTML = entries.length ? entries.map(function(p){ return "<div><b>" + esc(p[0]) + "</b> = " + esc(p[1]) + "</div>"; }).join('') : '';
        }catch(e){ uQp.innerHTML = ''; }
      }
      uEl.addEventListener('input', parseParams); parseParams();
      panel.querySelector('#dv-ue').addEventListener('click', function(){ uEl.value = encodeURIComponent(uEl.value); parseParams(); });
      panel.querySelector('#dv-ud').addEventListener('click', function(){ try{ uEl.value = decodeURIComponent(uEl.value); parseParams(); }catch(e){ toast(en ? 'Invalid URI' : 'رابط غير صالح'); } });
      panel.querySelector('#dv-ucp').addEventListener('click', function(){ flashCopy(uEl.value, this); });
      panel.querySelector('#dv-uclr').addEventListener('click', function(){ uEl.value = ''; uQp.innerHTML = ''; });

      var tsEl = panel.querySelector('#dv-ts'), tsOut = panel.querySelector('#dv-ts-out');
      function relTime(ms){
        var diff = Math.round((ms - Date.now()) / 1000), abs = Math.abs(diff);
        var val, unit;
        if(abs < 60){ val = abs; unit = en ? 's' : 'ثانية'; }
        else if(abs < 3600){ val = Math.round(abs / 60); unit = en ? 'min' : 'دقيقة'; }
        else if(abs < 86400){ val = Math.round(abs / 3600); unit = en ? 'hr' : 'ساعة'; }
        else { val = Math.round(abs / 86400); unit = en ? 'days' : 'يوم'; }
        return diff < 0 ? (en ? val + ' ' + unit + ' ago' : 'منذ ' + val + ' ' + unit) : (en ? 'in ' + val + ' ' + unit : 'بعد ' + val + ' ' + unit);
      }
      function convertTs(){
        var v = tsEl.value.trim();
        var num = /^-?\d+$/.test(v) ? (+v * (v.replace('-','').length <= 10 ? 1000 : 1)) : Date.parse(v);
        if(isNaN(num)){ tsOut.textContent = en ? 'Invalid timestamp or ISO date' : 'طابع زمني أو تاريخ غير صالح'; return; }
        var dt = new Date(num);
        tsOut.innerHTML = '<b>Epoch (s):</b> ' + Math.floor(num / 1000) + '\n<b>Epoch (ms):</b> ' + num + '\n<b>ISO UTC:</b> ' + esc(dt.toISOString()) + '\n<b>Local:</b> ' + esc(dt.toLocaleString()) + '\n<b>Relative:</b> ' + esc(relTime(num));
      }
      tsEl.value = String(Math.floor(Date.now() / 1000)); convertTs();
      panel.querySelector('#dv-ts-now').addEventListener('click', function(){ tsEl.value = String(Math.floor(Date.now() / 1000)); convertTs(); });
      panel.querySelector('#dv-ts-ms').addEventListener('click', function(){ tsEl.value = String(Date.now()); convertTs(); });
      panel.querySelector('#dv-ts-go').addEventListener('click', convertTs);
      panel.querySelector('#dv-ts-cp').addEventListener('click', function(){ flashCopy(tsOut.textContent, this); });

      var jwtEl = panel.querySelector('#dv-jwt'), jwtOut = panel.querySelector('#dv-jwt-out'), jwtBadge = panel.querySelector('#dv-jwt-badge');
      function decodeJwt(){
        var parts = jwtEl.value.trim().split('.');
        jwtBadge.innerHTML = '';
        if(parts.length < 2){ jwtOut.textContent = en ? 'Enter a 3-part JWT token' : 'أدخل رمز JWT مكوّناً من 3 أجزاء'; return; }
        try{
          var dec = function(s){
            s = s.replace(/-/g, '+').replace(/_/g, '/');
            while(s.length % 4) s += '=';
            return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s), function(c){ return c.charCodeAt(0); })));
          };
          var hd = dec(parts[0]), pl = dec(parts[1]);
          if(pl && typeof pl.exp === 'number'){
            var expMs = pl.exp * 1000, expired = Date.now() > expMs;
            jwtBadge.innerHTML = "<div class='tool-alert " + (expired ? 'err' : 'ok') + "' style='margin-top:0'>" +
              esc(expired ? (en ? 'Expired: ' : 'منتهي الصلاحية: ') : (en ? 'Valid until: ' : 'صالح زمنياً حتى: ')) + bdi(new Date(expMs).toISOString()) + "</div>";
          }
          jwtOut.textContent = JSON.stringify({ header: hd, payload: pl }, null, 2);
        }catch(e){ jwtOut.textContent = en ? 'Malformed JWT payload' : 'بنية JWT غير صالحة'; }
      }
      jwtEl.addEventListener('input', decodeJwt); decodeJwt();
      panel.querySelector('#dv-jwt-cp').addEventListener('click', function(){ flashCopy(jwtOut.textContent, this); });

      var txtEl = panel.querySelector('#dv-txt'), txtOut = panel.querySelector('#dv-txt-out');
      function makeUuid(){
        return crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){
          var r = crypto.getRandomValues(new Uint8Array(1))[0] % 16; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
        });
      }
      panel.querySelector('#dv-uuid').addEventListener('click', function(){ txtOut.textContent = makeUuid(); });
      panel.querySelector('#dv-uuid5').addEventListener('click', function(){ txtOut.textContent = [1,2,3,4,5].map(makeUuid).join('\n'); });
      panel.querySelector('#dv-slug').addEventListener('click', function(){
        txtOut.textContent = txtEl.value.toLowerCase().trim().replace(/(\d)\.(\d)/g, '$1-$2').replace(/[^\u0600-\u06FFa-z0-9\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
      });
      panel.querySelector('#dv-snake').addEventListener('click', function(){
        txtOut.textContent = txtEl.value.toLowerCase().trim().replace(/(\d)\.(\d)/g, '$1_$2').replace(/[^\u0600-\u06FFa-z0-9\s]/g, '').replace(/\s+/g, '_');
      });
      panel.querySelector('#dv-camel').addEventListener('click', function(){
        var words = txtEl.value.trim().toLowerCase().replace(/[^a-z0-9\s]+/g, ' ').split(/\s+/).filter(Boolean);
        txtOut.textContent = words.map(function(w, i){ return i === 0 ? w : (w[0].toUpperCase() + w.slice(1)); }).join('');
      });
      panel.querySelector('#dv-upper').addEventListener('click', function(){ txtOut.textContent = txtEl.value.toUpperCase(); });
      panel.querySelector('#dv-lower').addEventListener('click', function(){ txtOut.textContent = txtEl.value.toLowerCase(); });
      panel.querySelector('#dv-txt-cp').addEventListener('click', function(){ flashCopy(txtOut.textContent, this); });
      txtOut.textContent = makeUuid();
    }

    mount.querySelector('#it-tabs').addEventListener('click', function(e){
      var b = e.target.closest('button[data-tool]');
      if(b) drawTool(b.getAttribute('data-tool'));
    });
    drawTool(active);
  }

  /* ---------- Mount Router for Static Pages & 404 Smart Fallback ---------- */
  function detectModule(){
    var modEl = d.querySelector('[data-cl-module]');
    if(modEl) return { name: modEl.getAttribute('data-cl-module'), el: modEl };
    var p = location.pathname.toLowerCase();
    var fb = d.getElementById('cl-app-fallback');
    if(!fb) return null;
    var map = [
      ['/p/cyber-tools', 'cyber-tools'],
      ['/p/ai-tools', 'ai-tools'],
      ['/p/learning-hub', 'learning-hub'],
      ['/p/tech-radar', 'tech-radar'],
      ['/p/tools', 'tools'],
      ['/p/interactive-tools', 'tools'],
      ['/p/terminal-lab', 'terminal-lab']
    ];
    for(var i = 0; i < map.length; i++){
      if(p.indexOf(map[i][0]) === 0){
        var emp = d.getElementById('empty-state');
        if(emp) emp.hidden = true;
        fb.hidden = false;
        return { name: map[i][1], el: fb };
      }
    }
    return null;
  }

  var target = detectModule();
  if(target && target.el){
    target.el.classList.add('cl-app-root');
    var pageArticle = target.el.closest('.cl-page-article');
    if(pageArticle){
      pageArticle.style.maxWidth = '1160px';
      var oh1 = pageArticle.querySelector(':scope > h1'), omb = pageArticle.querySelector(':scope > .meta-bar');
      if(oh1 && oh1.parentNode) oh1.parentNode.removeChild(oh1);
      if(omb && omb.parentNode) omb.parentNode.removeChild(omb);
    }
    if(target.name === 'cyber-tools') renderCyberTools(target.el);
    else if(target.name === 'ai-tools') renderAiTools(target.el);
    else if(target.name === 'learning-hub') renderLearningHub(target.el);
    else if(target.name === 'tech-radar') renderTechRadar(target.el);
    else if(target.name === 'tools') renderInteractiveTools(target.el);
    else if(target.name === 'terminal-lab' && window.CLTerminalLab) window.CLTerminalLab.render(target.el);
  }
})();
